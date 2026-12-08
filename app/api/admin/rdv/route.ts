import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminAsync } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET /api/admin/rdv?from=<ISO>&to=<ISO> : rendez-vous (confirmés et annulés) de la période
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdminAsync(request);
    if (admin instanceof NextResponse) return admin;

    const from = new Date(request.nextUrl.searchParams.get('from') ?? '');
    const to = new Date(request.nextUrl.searchParams.get('to') ?? '');
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to <= from) {
      return NextResponse.json({ error: 'Période invalide' }, { status: 400 });
    }
    // Garde-fou : 100 jours maximum par requête
    if (to.getTime() - from.getTime() > 100 * 86_400_000) {
      return NextResponse.json({ error: 'Période trop longue' }, { status: 400 });
    }

    const appointments = await prisma.appointment.findMany({
      where: { startsAt: { gte: from, lt: to } },
      orderBy: { startsAt: 'asc' },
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

    return NextResponse.json({ appointments });
  } catch (error) {
    console.error('Erreur lors de la récupération des rendez-vous:', error);
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
}