import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendContactConfirmationEmail, sendContactNotificationEmail } from '@/lib/email';
import { sendAppointmentEmails } from '@/lib/rdv-email';
import { getRdvConfig } from '@/lib/rdv-config';
import {
  MODE_LABEL,
  formatRdvDateTime,
  isBookable,
  isDateStr,
  isMode,
  isTimeStr,
  parisToUtc,
} from '@/lib/rdv';

// Nettoie une valeur du body : string tronquée, sinon chaîne vide
const clean = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isUniqueViolation = (e: unknown) => (e as { code?: string } | null)?.code === 'P2002';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const name = clean(body.name, 200);
    const email = clean(body.email, 320);
    const company = clean(body.company, 200);
    const phone = clean(body.phone, 40);
    const requestType = clean(body.requestType, 120);
    const location = clean(body.location, 200);
    const frequency = clean(body.frequency, 120);
    const startDateRaw = clean(body.startDate, 10); // format YYYY-MM-DD (input type="date")
    const source = clean(body.source, 120);
    const rawMessage = clean(body.message, 5000);

    // ───────────── Demande de rendez-vous (optionnelle) ─────────────
    const rawRdv =
      body.appointment && typeof body.appointment === 'object' ? body.appointment : null;

    let rdv: { startsAt: Date; mode: 'IN_PERSON' | 'PHONE' } | null = null;
    let rdvDurationMin = 30;
    if (rawRdv) {
      const date = clean(rawRdv.date, 10);
      const time = clean(rawRdv.time, 5);
      const mode = rawRdv.mode;
      if (!isDateStr(date) || !isTimeStr(time) || !isMode(mode)) {
        return NextResponse.json({ error: 'Créneau de rendez-vous invalide' }, { status: 400 });
      }
      const startsAt = parisToUtc(date, time);
      const cfg = await getRdvConfig();
      rdvDurationMin = cfg.slotMinutes;
      const overlapping = await prisma.appointment.findFirst({
        where: {
          status: 'CONFIRMED',
          startsAt: { lt: new Date(startsAt.getTime() + cfg.slotMinutes * 60_000) },
          endsAt: { gt: startsAt },
        },
        select: { id: true },
      });
      if (overlapping || !isBookable(startsAt, new Date(), cfg)) {
        return NextResponse.json(
          { error: "Ce créneau n'est plus disponible. Choisissez-en un autre." },
          { status: 409 }
        );
      }
      if (mode === 'PHONE' && !phone) {
        return NextResponse.json(
          { error: 'Le téléphone est requis pour un rendez-vous téléphonique' },
          { status: 400 }
        );
      }
      rdv = { startsAt, mode };
    }

    // Sujet : fourni par l'ancien formulaire, sinon dérivé du type de demande
    const baseSubject =
      clean(body.subject, 250) ||
      (requestType ? (company ? `${requestType} – ${company}` : requestType) : '');
    const subject = rdv && baseSubject ? `Rendez-vous – ${baseSubject}` : baseSubject;

    // Validation : uniquement les informations indispensables
    if (!name || !email || !subject) {
      return NextResponse.json(
        { error: 'Le nom, l\'e-mail et le type de demande sont requis' },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: 'Email invalide' },
        { status: 400 }
      );
    }

    // Date de démarrage souhaitée (optionnelle)
    let startDate: Date | null = null;
    if (startDateRaw) {
      const parsed = new Date(`${startDateRaw}T00:00:00.000Z`);
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json(
          { error: 'Date de démarrage invalide' },
          { status: 400 }
        );
      }
      startDate = parsed;
    }

    // La description est facultative (formulaire court et prise de rendez-vous)
    const message = rdv
      ? `Rendez-vous demandé le ${formatRdvDateTime(rdv.startsAt)} (${MODE_LABEL[rdv.mode].toLowerCase()}).`
      : rawMessage || 'Demande de rappel : aucune description fournie.';

    // Créer le contact en base
    const contact = await prisma.contact.create({
      data: {
        name,
        email,
        subject,
        message,
        company: company || null,
        phone: phone || null,
        requestType: requestType || null,
        location: location || null,
        frequency: frequency || null,
        startDate,
        source: source || (rdv ? 'rdv' : null),
        status: 'PENDING',
      },
    });

    // ───────────── Rendez-vous : réservation du créneau ─────────────
    if (rdv) {
      try {
        await prisma.appointment.create({
          data: {
            startsAt: rdv.startsAt,
            endsAt: new Date(rdv.startsAt.getTime() + rdvDurationMin * 60_000),
            mode: rdv.mode,
            // Index unique : un seul RDV actif par créneau, même en cas de réservations simultanées
            slotKey: rdv.startsAt.toISOString(),
            contactId: contact.id,
          },
        });
      } catch (error) {
        // Créneau pris entre-temps (ou autre erreur) : on retire le contact créé
        await prisma.contact.delete({ where: { id: contact.id } }).catch(() => undefined);
        if (isUniqueViolation(error)) {
          return NextResponse.json(
            { error: 'Ce créneau vient d\'être réservé. Choisissez-en un autre.' },
            { status: 409 }
          );
        }
        throw error;
      }

      await sendAppointmentEmails('created', {
        name,
        email,
        phone,
        company,
        requestType,
        location,
        startsAt: rdv.startsAt,
        mode: rdv.mode,
      });

      return NextResponse.json(
        { message: 'Rendez-vous confirmé', id: contact.id, appointment: true },
        { status: 201 }
      );
    }

    // Données transmises aux e-mails (le template met en forme le récapitulatif)
    const emailData = {
      name,
      email,
      subject,
      message,
      company,
      phone,
      requestType,
      location,
      frequency,
      startDate: startDate ? startDate.toLocaleDateString('fr-FR', { timeZone: 'UTC' }) : '',
    };

    // Confirmation au visiteur + notification interne, sans bloquer la réponse en cas d'échec
    const results = await Promise.allSettled([
      sendContactConfirmationEmail(emailData),
      sendContactNotificationEmail(emailData),
    ]);

    results.forEach((result, i) => {
      const label = i === 0 ? 'de confirmation' : 'de notification interne';
      if (result.status === 'rejected') {
        console.error(`Erreur lors de l'envoi de l'email ${label}:`, result.reason);
      } else if (!result.value.success) {
        console.error(`Erreur lors de l'envoi de l'email ${label}:`, result.value.error);
      }
    });

    return NextResponse.json(
      { message: 'Message envoyé avec succès', id: contact.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erreur lors de la création du contact:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}