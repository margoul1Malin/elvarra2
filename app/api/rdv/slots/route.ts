import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getRdvConfig } from '@/lib/rdv-config';
import { addDays, daySlots, daysInMonth, isBookable, pad, parisToUtc } from '@/lib/rdv';

export const dynamic = 'force-dynamic';

// GET /api/rdv/slots?month=2026-12
// Renvoie, jour par jour, les créneaux encore libres (publics : aucune donnée personnelle).
export async function GET(request: NextRequest) {
  try {
    const month = request.nextUrl.searchParams.get('month') ?? '';
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return NextResponse.json({ error: 'Mois invalide (AAAA-MM attendu)' }, { status: 400 });
    }

    const [y, m] = month.split('-').map(Number);
    const count = daysInMonth(y, m);
    const first = `${month}-01`;
    const last = `${month}-${pad(count)}`;

    const cfg = await getRdvConfig();
    const durMs = cfg.slotMinutes * 60_000;

    const rangeStart = parisToUtc(first, '00:00');
    const booked: Array<{ startsAt: Date; endsAt: Date }> = await prisma.appointment.findMany({
      where: {
        status: 'CONFIRMED',
        // marge d'un jour avant : un RDV long peut chevaucher le début du mois
        startsAt: { gte: new Date(rangeStart.getTime() - 86_400_000), lt: parisToUtc(addDays(last, 1), '00:00') },
      },
      select: { startsAt: true, endsAt: true },
    });
    // Un créneau est pris s'il chevauche un rendez-vous confirmé
    const isTaken = (start: Date) =>
      booked.some((b) => start.getTime() < b.endsAt.getTime() && start.getTime() + durMs > b.startsAt.getTime());

    const now = new Date();
    const days: Record<string, string[]> = {};
    for (let d = 1; d <= count; d++) {
      const dateStr = `${month}-${pad(d)}`;
      const free = daySlots(dateStr, cfg).filter((t) => {
        const start = parisToUtc(dateStr, t);
        return !isTaken(start) && isBookable(start, now, cfg);
      });
      if (free.length > 0) days[dateStr] = free;
    }

    return NextResponse.json({ days, maxDaysAhead: cfg.maxDaysAhead }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Erreur lors du calcul des créneaux:', error);
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
}