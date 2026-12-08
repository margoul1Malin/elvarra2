import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminAsync } from '@/lib/auth';
import { isSuperAdminUser } from '@/lib/rdv-config';

// DELETE : supprime (débloque) un blocage — super administrateur uniquement
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdminAsync(request);
    if (admin instanceof NextResponse) return admin;
    if (!(await isSuperAdminUser(admin))) {
      return NextResponse.json({ error: 'Réservé aux super administrateurs' }, { status: 403 });
    }

    const { id } = await params;
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return NextResponse.json({ error: 'Identifiant invalide' }, { status: 400 });
    }

    await prisma.appointmentBlock.delete({ where: { id } }).catch(() => undefined);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Erreur lors de la suppression du blocage:', error);
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 });
  }
}