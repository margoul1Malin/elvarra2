import { prisma } from '@/lib/prisma';
import { DEFAULT_CONFIG, parseWeekly, type RdvBlock, type RdvConfig } from '@/lib/rdv';

// Lecture de la configuration des rendez-vous (réglages + blocages).
// Si rien n'est enregistré, on retombe sur DEFAULT_CONFIG (lundi-vendredi, 9h-12h / 14h-18h).
export async function getRdvConfig(): Promise<RdvConfig> {
  const [settings, blocks] = await Promise.all([
    prisma.appointmentSettings.findUnique({ where: { key: 'default' } }),
    prisma.appointmentBlock.findMany({ orderBy: { createdAt: 'asc' } }),
  ]);

  const weekly = (settings && parseWeekly(settings.weekly)) || DEFAULT_CONFIG.weekly;

  return {
    weekly,
    slotMinutes: settings?.slotMinutes ?? DEFAULT_CONFIG.slotMinutes,
    minNoticeHours: settings?.minNoticeHours ?? DEFAULT_CONFIG.minNoticeHours,
    maxDaysAhead: settings?.maxDaysAhead ?? DEFAULT_CONFIG.maxDaysAhead,
    blocks: blocks.map(
      (b: {
        id: string;
        weekday: number | null;
        dateFrom: string | null;
        dateTo: string | null;
        startTime: string | null;
        endTime: string | null;
        reason: string | null;
      }): RdvBlock => ({
        id: b.id,
        weekday: b.weekday,
        dateFrom: b.dateFrom,
        dateTo: b.dateTo,
        startTime: b.startTime,
        endTime: b.endTime,
        reason: b.reason,
      })
    ),
  };
}

// Détermine si l'utilisateur renvoyé par requireAdminAsync est super administrateur.
// (Si vous avez déjà un helper du type requireSuperAdminAsync, vous pouvez l'utiliser à la place.)
export async function isSuperAdminUser(admin: unknown): Promise<boolean> {
  const a = admin as Record<string, unknown> | null;
  if (!a) return false;
  const user = (a.user && typeof a.user === 'object' ? a.user : a) as Record<string, unknown>;
  if (typeof user.isSuperAdmin === 'boolean') return user.isSuperAdmin;
  const id = (user.id ?? user.userId ?? user.sub) as unknown;
  if (typeof id === 'string' && /^[a-f\d]{24}$/i.test(id)) {
    const u = await prisma.user.findUnique({ where: { id }, select: { isSuperAdmin: true } });
    return !!u?.isSuperAdmin;
  }
  return false;
}