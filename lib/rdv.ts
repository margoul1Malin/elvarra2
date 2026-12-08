// Règles et utilitaires des rendez-vous ELVARRA.
// Aucun import serveur : ce fichier est utilisé côté client ET côté serveur.
// Toutes les heures affichées/saisies sont en heure de Paris ; la base stocke de l'UTC.

export const RDV_TZ = "Europe/Paris";

// ───────────── Valeurs par défaut ─────────────
// Les jours, horaires, durée, préavis et blocages sont désormais configurables
// depuis /admin/dashboard/rdv/configuration. Ces valeurs ne servent que tant
// que rien n'est enregistré en base.
export const SLOT_MINUTES = 30;
export const MIN_NOTICE_HOURS = 24;
export const MAX_DAYS_AHEAD = 60;
export const OFFICE_ADDRESS = "47 rue Marcel Dassault, 92100 Boulogne-Billancourt";

// ───────────── Types ─────────────
export type AppointmentMode = "IN_PERSON" | "PHONE";

export const MODE_LABEL: Record<AppointmentMode, string> = {
  PHONE: "Par téléphone",
  IN_PERSON: "En présentiel",
};

export const isMode = (v: unknown): v is AppointmentMode => v === "PHONE" || v === "IN_PERSON";

export interface TimeRange {
  start: string; // HH:MM
  end: string; // HH:MM
}

export interface RdvBlock {
  id: string;
  weekday: number | null; // 0 = dimanche … 6 = samedi
  dateFrom: string | null; // AAAA-MM-JJ
  dateTo: string | null;
  startTime: string | null; // null = journée entière
  endTime: string | null;
  reason: string | null;
}

export interface RdvConfig {
  weekly: Record<number, TimeRange[]>; // jours ouverts et leurs plages
  slotMinutes: number;
  minNoticeHours: number;
  maxDaysAhead: number;
  blocks: RdvBlock[];
}

const DEFAULT_RANGES: TimeRange[] = [
  { start: "09:00", end: "12:00" },
  { start: "14:00", end: "18:00" },
];

export const DEFAULT_CONFIG: RdvConfig = {
  weekly: { 1: DEFAULT_RANGES, 2: DEFAULT_RANGES, 3: DEFAULT_RANGES, 4: DEFAULT_RANGES, 5: DEFAULT_RANGES },
  slotMinutes: SLOT_MINUTES,
  minNoticeHours: MIN_NOTICE_HOURS,
  maxDaysAhead: MAX_DAYS_AHEAD,
  blocks: [],
};

export const WEEKDAY_NAMES = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

// ───────────── Validation ─────────────
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export const isDateStr = (v: unknown): v is string => {
  if (typeof v !== "string" || !DATE_RE.test(v)) return false;
  const [y, m, d] = v.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
};
export const isTimeStr = (v: unknown): v is string => typeof v === "string" && TIME_RE.test(v);

// ───────────── Dates (chaînes "YYYY-MM-DD") ─────────────
export const pad = (n: number) => String(n).padStart(2, "0");

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const fromMin = (n: number) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;

/** 0 = dimanche … 6 = samedi */
export function weekdayOf(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function addDays(dateStr: string, n: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

// ───────────── Fuseau Europe/Paris ─────────────
const dtf = new Intl.DateTimeFormat("en-US", {
  timeZone: RDV_TZ,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function tzOffsetMs(utcMs: number): number {
  const p: Record<string, string> = {};
  for (const part of dtf.formatToParts(new Date(utcMs))) p[part.type] = part.value;
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/** "2026-12-14" + "10:30" (heure de Paris) → Date UTC */
export function parisToUtc(dateStr: string, timeStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [h, mi] = timeStr.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const first = guess - tzOffsetMs(guess);
  return new Date(guess - tzOffsetMs(first));
}

export const parisDateStr = (d: Date): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: RDV_TZ }).format(d); // YYYY-MM-DD

export const parisTimeStr = (d: Date): string =>
  new Intl.DateTimeFormat("fr-FR", {
    timeZone: RDV_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(d); // HH:MM

export const todayParis = (): string => parisDateStr(new Date());

// ───────────── Validation de la configuration ─────────────
/** Nettoie/valide un objet { "1": [{start,end}], … }. Renvoie null s'il est invalide. */
export function parseWeekly(input: unknown): Record<number, TimeRange[]> | null {
  if (!input || typeof input !== "object") return null;
  const out: Record<number, TimeRange[]> = {};
  for (let d = 0; d < 7; d++) {
    const raw = (input as Record<string, unknown>)[String(d)];
    if (raw === undefined || raw === null) continue;
    if (!Array.isArray(raw) || raw.length > 8) return null;
    const ranges: TimeRange[] = [];
    for (const r of raw) {
      if (!r || typeof r !== "object") return null;
      const { start, end } = r as { start?: unknown; end?: unknown };
      if (!isTimeStr(start) || !isTimeStr(end) || toMin(start) >= toMin(end)) return null;
      ranges.push({ start, end });
    }
    ranges.sort((x, y) => toMin(x.start) - toMin(y.start));
    for (let i = 1; i < ranges.length; i++) {
      if (toMin(ranges[i].start) < toMin(ranges[i - 1].end)) return null; // chevauchement
    }
    if (ranges.length) out[d] = ranges;
  }
  return out;
}

export type BlockInput = Omit<RdvBlock, "id">;

/** Valide un blocage envoyé par l'admin */
export function validateBlock(
  input: unknown
): { ok: true; value: BlockInput } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "Blocage invalide" };
  const b = input as Record<string, unknown>;

  const weekday = b.weekday === null || b.weekday === undefined || b.weekday === "" ? null : Number(b.weekday);
  if (weekday !== null && (!Number.isInteger(weekday) || weekday < 0 || weekday > 6)) {
    return { ok: false, error: "Jour de la semaine invalide" };
  }

  const dateOrNull = (v: unknown) => (v === null || v === undefined || v === "" ? null : v);
  const dateFrom = dateOrNull(b.dateFrom);
  const dateTo = dateOrNull(b.dateTo);
  if ((dateFrom !== null && !isDateStr(dateFrom)) || (dateTo !== null && !isDateStr(dateTo))) {
    return { ok: false, error: "Date invalide" };
  }
  if (dateFrom && dateTo && dateTo < dateFrom) {
    return { ok: false, error: "La date de fin précède la date de début" };
  }
  if (weekday === null && !dateFrom && !dateTo) {
    return { ok: false, error: "Indiquez un jour de la semaine ou une date" };
  }

  const startTime = dateOrNull(b.startTime);
  const endTime = dateOrNull(b.endTime);
  if (startTime === null && endTime === null) {
    // journée entière
  } else if (!isTimeStr(startTime) || !isTimeStr(endTime) || toMin(startTime) >= toMin(endTime)) {
    return { ok: false, error: "Horaires invalides (le début doit précéder la fin)" };
  }

  const reason = typeof b.reason === "string" && b.reason.trim() ? b.reason.trim().slice(0, 200) : null;

  return {
    ok: true,
    value: {
      weekday,
      dateFrom: (dateFrom as string | null) ?? null,
      dateTo: (dateTo as string | null) ?? null,
      startTime: (startTime as string | null) ?? null,
      endTime: (endTime as string | null) ?? null,
      reason,
    },
  };
}

// ───────────── Créneaux ─────────────
export function blockApplies(b: BlockInput, dateStr: string): boolean {
  if (b.weekday !== null && b.weekday !== weekdayOf(dateStr)) return false;
  if (b.dateFrom && dateStr < b.dateFrom) return false;
  if (b.dateTo && dateStr > b.dateTo) return false;
  return true;
}

/** Tous les créneaux d'un jour (heure de Paris), blocages déduits, réservations non comptées */
export function daySlots(dateStr: string, cfg: RdvConfig = DEFAULT_CONFIG): string[] {
  if (!isDateStr(dateStr)) return [];
  const ranges = cfg.weekly[weekdayOf(dateStr)] ?? [];
  if (ranges.length === 0) return [];

  const blocks = cfg.blocks.filter((b) => blockApplies(b, dateStr));
  if (blocks.some((b) => !b.startTime || !b.endTime)) return []; // journée entière bloquée

  const dur = cfg.slotMinutes;
  const slots: string[] = [];
  for (const { start, end } of ranges) {
    for (let t = toMin(start); t + dur <= toMin(end); t += dur) {
      const blocked = blocks.some((b) => t < toMin(b.endTime as string) && t + dur > toMin(b.startTime as string));
      if (!blocked) slots.push(fromMin(t));
    }
  }
  return slots;
}

/** Créneau valide pour un visiteur : ouvert, non bloqué, avec préavis, dans l'horizon */
export function isBookable(
  startsAt: Date,
  now: Date = new Date(),
  cfg: RdvConfig = DEFAULT_CONFIG
): boolean {
  if (Number.isNaN(startsAt.getTime())) return false;
  if (!daySlots(parisDateStr(startsAt), cfg).includes(parisTimeStr(startsAt))) return false;
  const ms = startsAt.getTime();
  if (ms < now.getTime() + cfg.minNoticeHours * 3_600_000) return false;
  if (ms > now.getTime() + cfg.maxDaysAhead * 86_400_000) return false;
  return true;
}

// ───────────── Affichage ─────────────
export function formatDateStr(dateStr: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: RDV_TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parisToUtc(dateStr, "12:00"));
}

export const formatTime = (t: string) => t.replace(":", "h");

/** "lundi 14 décembre 2026 à 10h30" */
export function formatRdvDateTime(d: Date): string {
  return `${formatDateStr(parisDateStr(d))} à ${formatTime(parisTimeStr(d))}`;
}

export function formatShortDate(dateStr: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: RDV_TZ,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parisToUtc(dateStr, "12:00"));
}

/** Description lisible d'un blocage : "Tous les mardis · 15h00–16h00" */
export function describeBlock(b: BlockInput): string {
  const day = b.weekday !== null ? WEEKDAY_NAMES[b.weekday] : null;
  let when: string;
  if (b.weekday !== null && !b.dateFrom && !b.dateTo) {
    when = `Tous les ${day}s`;
  } else if (b.weekday === null && b.dateFrom && b.dateFrom === b.dateTo) {
    when = `Le ${formatDateStr(b.dateFrom)}`;
  } else {
    const period =
      b.dateFrom && b.dateTo
        ? `Du ${formatShortDate(b.dateFrom)} au ${formatShortDate(b.dateTo)}`
        : b.dateFrom
          ? `À partir du ${formatShortDate(b.dateFrom)}`
          : `Jusqu'au ${formatShortDate(b.dateTo as string)}`;
    when = day ? `${period}, uniquement les ${day}s` : period;
  }
  const hours = b.startTime && b.endTime ? `${formatTime(b.startTime)}–${formatTime(b.endTime)}` : "journée entière";
  return `${when} · ${hours}`;
}