import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminAsync } from '@/lib/auth';
import { getRdvConfig, isSuperAdminUser } from '@/lib/rdv-config';
import { parseWeekly } from '@/lib/rdv';

export const dynamic = 'force-dynamic';

const SLOT_CHOICES = [15, 30, 45, 60, 90, 120];

// GET : configuration actuelle (jours/horaires, réglages, blocages)
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdminAsync(request);
    if (admin instanceof NextResponse) return admin;

    const config = await getRdvConfig();
    return NextResponse.json({ config, canEdit: await isSuperAdminUser(admin) });
  } catch (error) {
    console.error('Erreur lors de la lecture de la configuration des rendez-vous:', error);
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
}

// PUT : enregistre jours/horaires + réglages (super administrateur uniquement)
// body : { weekly: { "1": [{start,end}], … }, slotMinutes, minNoticeHours, maxDaysAhead }
export async function PUT(request: NextRequest) {
  try {
    const admin = await requireAdminAsync(request);
    if (admin instanceof NextResponse) return admin;
    if (!(await isSuperAdminUser(admin))) {
      return NextResponse.json({ error: 'Réservé aux super administrateurs' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
    }

    const weekly = parseWeekly(body.weekly);
    if (!weekly) {
      return NextResponse.json(
        { error: 'Horaires invalides (début avant fin, plages sans chevauchement)' },
        { status: 400 }
      );
    }

    const slotMinutes = Number(body.slotMinutes);
    const minNoticeHours = Number(body.minNoticeHours);
    const maxDaysAhead = Number(body.maxDaysAhead);
    if (!SLOT_CHOICES.includes(slotMinutes)) {
      return NextResponse.json({ error: 'Durée de rendez-vous invalide' }, { status: 400 });
    }
    if (!Number.isInteger(minNoticeHours) || minNoticeHours < 0 || minNoticeHours > 720) {
      return NextResponse.json({ error: 'Préavis invalide (0 à 720 heures)' }, { status: 400 });
    }
    if (!Number.isInteger(maxDaysAhead) || maxDaysAhead < 1 || maxDaysAhead > 365) {
      return NextResponse.json({ error: 'Horizon invalide (1 à 365 jours)' }, { status: 400 });
    }

    // Prisma attend une valeur JSON pure pour un champ Json (pas un Record typé)
    const weeklyJson = JSON.parse(JSON.stringify(weekly));

    await prisma.appointmentSettings.upsert({
      where: { key: 'default' },
      create: { key: 'default', weekly: weeklyJson, slotMinutes, minNoticeHours, maxDaysAhead },
      update: { weekly: weeklyJson, slotMinutes, minNoticeHours, maxDaysAhead },
    });

    return NextResponse.json({ config: await getRdvConfig() });
  } catch (error) {
    console.error('Erreur lors de l\'enregistrement de la configuration:', error);
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
}