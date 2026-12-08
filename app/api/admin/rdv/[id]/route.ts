import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminAsync } from '@/lib/auth';
import { sendAppointmentEmails, type AppointmentEmailKind } from '@/lib/rdv-email';
import { getRdvConfig } from '@/lib/rdv-config';
import { isMode } from '@/lib/rdv';

const isUniqueViolation = (e: unknown) => (e as { code?: string } | null)?.code === 'P2002';

// PATCH /api/admin/rdv/:id
// body : { startsAt?: ISO, mode?: "PHONE"|"IN_PERSON", status?: "CONFIRMED"|"CANCELLED", notify?: boolean }
//  - décaler  : startsAt
//  - modalité : mode
//  - annuler  : status = "CANCELLED" (le créneau redevient libre)
//  - réactiver: status = "CONFIRMED" (si le créneau est toujours libre)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdminAsync(request);
    if (admin instanceof NextResponse) return admin;

    const { id } = await params;
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return NextResponse.json({ error: 'Identifiant invalide' }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
    }

    const appt = await prisma.appointment.findUnique({ where: { id }, include: { contact: true } });
    if (!appt) {
      return NextResponse.json({ error: 'Rendez-vous introuvable' }, { status: 404 });
    }

    const nextStatus = body.status === undefined ? appt.status : body.status;
    if (nextStatus !== 'CONFIRMED' && nextStatus !== 'CANCELLED') {
      return NextResponse.json({ error: 'Statut invalide' }, { status: 400 });
    }
    const nextMode = body.mode === undefined ? appt.mode : body.mode;
    if (!isMode(nextMode)) {
      return NextResponse.json({ error: 'Modalité invalide' }, { status: 400 });
    }

    let nextStart: Date = appt.startsAt;
    if (body.startsAt !== undefined) {
      const d = new Date(body.startsAt);
      if (Number.isNaN(d.getTime())) {
        return NextResponse.json({ error: 'Date invalide' }, { status: 400 });
      }
      nextStart = d;
    }

    const { slotMinutes } = await getRdvConfig();
    const startChanged = nextStart.getTime() !== appt.startsAt.getTime();
    const statusChanged = nextStatus !== appt.status;
    const modeChanged = nextMode !== appt.mode;

    if (!startChanged && !statusChanged && !modeChanged) {
      return NextResponse.json({ appointment: appt });
    }
    if (appt.status === 'CANCELLED' && nextStatus === 'CANCELLED' && startChanged) {
      return NextResponse.json(
        { error: 'Réactivez le rendez-vous avant de le déplacer' },
        { status: 400 }
      );
    }
    if (nextStatus === 'CONFIRMED' && (startChanged || statusChanged) && nextStart.getTime() < Date.now()) {
      return NextResponse.json({ error: 'Ce créneau est dans le passé' }, { status: 400 });
    }

    let updated;
    try {
      updated = await prisma.appointment.update({
        where: { id },
        data: {
          status: nextStatus,
          mode: nextMode,
          startsAt: nextStart,
          endsAt: new Date(nextStart.getTime() + slotMinutes * 60_000),
          slotKey: nextStatus === 'CANCELLED' ? `cancelled-${id}` : nextStart.toISOString(),
        },
        include: {
          contact: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              company: true,
              requestType: true,
              location: true,
            },
          },
        },
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        return NextResponse.json(
          { error: 'Ce créneau est déjà pris par un autre rendez-vous' },
          { status: 409 }
        );
      }
      throw error;
    }

    // E-mails : au client (sauf si notify === false) et en interne
    let kind: AppointmentEmailKind;
    if (statusChanged && nextStatus === 'CANCELLED') kind = 'cancelled';
    else if (statusChanged) kind = 'created'; // réactivation = nouvelle confirmation
    else if (startChanged) kind = 'rescheduled';
    else kind = 'mode_changed';

    await sendAppointmentEmails(
      kind,
      {
        name: appt.contact.name,
        email: appt.contact.email,
        phone: appt.contact.phone,
        company: appt.contact.company,
        requestType: appt.contact.requestType,
        location: appt.contact.location,
        startsAt: nextStart,
        mode: nextMode,
        previousStartsAt: appt.startsAt,
        previousMode: appt.mode,
      },
      body.notify !== false
    );

    return NextResponse.json({ appointment: updated });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du rendez-vous:', error);
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
}