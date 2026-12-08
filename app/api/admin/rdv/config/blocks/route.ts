import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminAsync } from '@/lib/auth';
import { isSuperAdminUser } from '@/lib/rdv-config';
import { validateBlock } from '@/lib/rdv';

// POST : crée un blocage (super administrateur uniquement)
// body : { weekday?: 0-6|null, dateFrom?: "AAAA-MM-JJ"|null, dateTo?: …|null,
//          startTime?: "HH:MM"|null, endTime?: "HH:MM"|null, reason?: string }
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdminAsync(request);
    if (admin instanceof NextResponse) return admin;
    if (!(await isSuperAdminUser(admin))) {
      return NextResponse.json({ error: 'Réservé aux super administrateurs' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    const result = validateBlock(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const block = await prisma.appointmentBlock.create({ data: result.value });
    return NextResponse.json({ block }, { status: 201 });
  } catch (error) {
    console.error('Erreur lors de la création du blocage:', error);
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
}