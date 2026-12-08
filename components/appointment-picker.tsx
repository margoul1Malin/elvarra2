"use client";

import { useEffect, useRef, useState } from "react";
import { Building2, ChevronLeft, ChevronRight, Phone } from "lucide-react";
import {
  MAX_DAYS_AHEAD,
  OFFICE_ADDRESS,
  addDays,
  daysInMonth,
  formatDateStr,
  formatTime,
  pad,
  todayParis,
  weekdayOf,
  type AppointmentMode,
} from "@/lib/rdv";

export interface AppointmentSelection {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  mode: AppointmentMode | "";
}

interface Props {
  value: AppointmentSelection;
  onChange: (next: AppointmentSelection) => void;
  /** Incrémenter pour recharger les créneaux (ex. après un créneau refusé) */
  refreshKey?: number;
}

const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

const parseMonth = (dateStr: string) => {
  const [y, m] = dateStr.split("-").map(Number);
  return { y, m };
};

// Pastille d'étape, visible uniquement sur téléphone
function Step({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#071A31] text-xs font-bold text-[#FCFBF8] sm:hidden"
    >
      {n}
    </span>
  );
}

export default function AppointmentPicker({ value, onChange, refreshKey = 0 }: Props) {
  const today = todayParis();
  const start = parseMonth(today);

  const [maxAhead, setMaxAhead] = useState(MAX_DAYS_AHEAD);
  const max = parseMonth(addDays(today, maxAhead));

  const [view, setView] = useState(start);
  const [cache, setCache] = useState<Record<string, Record<string, string[]>>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const autoAdvanced = useRef(false);
  const timesRef = useRef<HTMLDivElement>(null);

  const monthKey = `${view.y}-${pad(view.m)}`;
  const canPrev = view.y > start.y || (view.y === start.y && view.m > start.m);
  const canNext = view.y < max.y || (view.y === max.y && view.m < max.m);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetch(`/api/rdv/slots?month=${monthKey}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("slots"))))
      .then((d: { days: Record<string, string[]>; maxDaysAhead?: number }) => {
        if (cancelled) return;
        setCache((c) => ({ ...c, [monthKey]: d.days }));
        if (typeof d.maxDaysAhead === "number") setMaxAhead(d.maxDaysAhead);
        // Fin de mois sans créneau : on affiche directement le mois suivant (une seule fois)
        if (!autoAdvanced.current) {
          autoAdvanced.current = true;
          const lastAllowed = parseMonth(addDays(today, d.maxDaysAhead ?? MAX_DAYS_AHEAD));
          const hasNext = view.y < lastAllowed.y || (view.y === lastAllowed.y && view.m < lastAllowed.m);
          if (Object.keys(d.days).length === 0 && hasNext) {
            setView((v) => (v.m === 12 ? { y: v.y + 1, m: 1 } : { y: v.y, m: v.m + 1 }));
          }
        }
      })
      .catch(() => {
        if (!cancelled) setError("Impossible de charger les disponibilités. Réessayez dans un instant.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthKey, refreshKey]);

  // Sur téléphone : après le choix d'un jour, on amène les horaires à l'écran
  useEffect(() => {
    if (!value.date || !timesRef.current) return;
    if (window.matchMedia("(max-width: 639px)").matches) {
      timesRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [value.date]);

  const days = cache[monthKey] ?? {};
  const offset = (weekdayOf(`${monthKey}-01`) + 6) % 7; // lundi = 0
  const count = daysInMonth(view.y, view.m);

  const selectedTimes = value.date ? cache[value.date.slice(0, 7)]?.[value.date] ?? [] : [];

  const go = (delta: number) =>
    setView((v) => {
      const idx = v.y * 12 + (v.m - 1) + delta;
      return { y: Math.floor(idx / 12), m: (idx % 12) + 1 };
    });

  const modes: Array<{ id: AppointmentMode; label: string; hint: string; Icon: typeof Phone }> = [
    { id: "PHONE", label: "Par téléphone", hint: "Nous vous appelons", Icon: Phone },
    { id: "IN_PERSON", label: "En présentiel", hint: "Boulogne-Billancourt", Icon: Building2 },
  ];

  return (
    <div className="space-y-7 sm:space-y-6">
      {/* Modalité */}
      <fieldset>
        <legend className="flex items-center text-base font-semibold text-[#071A31] sm:text-sm">
          <Step n={1} />
          Modalité du rendez-vous <span aria-hidden="true">&nbsp;*</span>
        </legend>
        <div role="radiogroup" className="mt-3 grid gap-3 sm:mt-2 sm:grid-cols-2">
          {modes.map(({ id, label, hint, Icon }) => {
            const active = value.mode === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange({ ...value, mode: id })}
                className={`flex min-h-[4.5rem] items-center gap-4 rounded-lg border-2 px-4 py-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] sm:min-h-0 sm:gap-3 sm:rounded-md sm:border sm:py-3 ${
                  active
                    ? "border-[#071A31] bg-[#071A31] text-[#FCFBF8]"
                    : "border-[#071A31]/25 bg-white text-[#071A31] active:bg-[#071A31]/5 sm:hover:border-[#071A31]"
                }`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full sm:h-auto sm:w-auto sm:bg-transparent ${
                    active ? "bg-[#FCFBF8]/15" : "bg-[#071A31]/8"
                  }`}
                >
                  <Icon aria-hidden="true" className="h-6 w-6 sm:h-5 sm:w-5" />
                </span>
                <span>
                  <span className="block text-lg font-semibold sm:text-base">{label}</span>
                  <span className={`block text-sm ${active ? "opacity-80" : "text-[#071A31]/60"}`}>{hint}</span>
                </span>
              </button>
            );
          })}
        </div>
        {value.mode === "IN_PERSON" && (
          <p className="mt-2 text-sm text-[#071A31]/70">Lieu : {OFFICE_ADDRESS}</p>
        )}
      </fieldset>

      {/* Calendrier */}
      <div>
        <p className="flex items-center text-base font-semibold text-[#071A31] sm:text-sm">
          <Step n={2} />
          Choisissez un jour <span aria-hidden="true">&nbsp;*</span>
        </p>

        <div className="mt-3 rounded-lg border border-[#071A31]/25 bg-white p-3 sm:mt-2 sm:rounded-md sm:p-4">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => go(-1)}
              disabled={!canPrev}
              aria-label="Mois précédent"
              className="flex h-11 w-11 items-center justify-center rounded-full text-[#071A31] active:bg-[#071A31]/10 disabled:opacity-30 sm:h-9 sm:w-9 sm:hover:bg-[#071A31]/10 sm:disabled:hover:bg-transparent"
            >
              <ChevronLeft className="h-6 w-6 sm:h-5 sm:w-5" />
            </button>
            <p className="text-lg font-bold capitalize text-[#071A31] sm:text-base" aria-live="polite">
              {MONTHS[view.m - 1]} {view.y}
            </p>
            <button
              type="button"
              onClick={() => go(1)}
              disabled={!canNext}
              aria-label="Mois suivant"
              className="flex h-11 w-11 items-center justify-center rounded-full text-[#071A31] active:bg-[#071A31]/10 disabled:opacity-30 sm:h-9 sm:w-9 sm:hover:bg-[#071A31]/10 sm:disabled:hover:bg-transparent"
            >
              <ChevronRight className="h-6 w-6 sm:h-5 sm:w-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-[#071A31]/60 sm:gap-1">
            {WEEKDAYS.map((w) => (
              <span key={w} className="py-1">{w}</span>
            ))}
          </div>

          <div className={`mt-1 grid grid-cols-7 gap-1.5 sm:gap-1 ${loading ? "opacity-50" : ""}`} aria-busy={loading}>
            {Array.from({ length: offset }).map((_, i) => (
              <span key={`b${i}`} />
            ))}
            {Array.from({ length: count }).map((_, i) => {
              const d = i + 1;
              const dateStr = `${monthKey}-${pad(d)}`;
              const available = !!days[dateStr];
              const selected = value.date === dateStr;
              const isToday = dateStr === today;
              return (
                <button
                  key={dateStr}
                  type="button"
                  disabled={!available}
                  aria-pressed={selected}
                  aria-label={available ? formatDateStr(dateStr) : `${formatDateStr(dateStr)} (indisponible)`}
                  onClick={() => onChange({ ...value, date: dateStr, time: "" })}
                  className={`h-11 rounded-lg text-base transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] sm:h-auto sm:aspect-square sm:rounded-md sm:text-sm ${
                    isToday && !selected ? "ring-1 ring-[#071A31]/40" : ""
                  } ${
                    selected
                      ? "bg-[#071A31] font-bold text-[#FCFBF8]"
                      : available
                        ? "bg-[#071A31]/10 font-semibold text-[#071A31] active:bg-[#071A31]/20 sm:bg-[#071A31]/5 sm:hover:bg-[#071A31]/15"
                        : "cursor-not-allowed text-[#071A31]/25"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-xs text-[#071A31]/60 sm:hidden">
            Les jours grisés ne sont pas disponibles.
          </p>
          {!loading && !error && Object.keys(days).length === 0 && (
            <p className="mt-3 text-sm text-[#071A31]/70">
              Aucune disponibilité ce mois-ci. Essayez le mois suivant.
            </p>
          )}
          {error && (
            <p role="alert" className="mt-3 text-sm font-semibold text-red-800">{error}</p>
          )}
        </div>
      </div>

      {/* Horaires */}
      <div ref={timesRef} className="scroll-mt-24">
        {value.date ? (
          <>
            <p className="flex items-center text-base font-semibold text-[#071A31] sm:text-sm">
              <Step n={3} />
              <span>
                Choisissez une heure
                <span className="block text-sm font-normal text-[#071A31]/70 sm:inline sm:before:content-['_·_']">
                  {formatDateStr(value.date)}
                </span>
              </span>
            </p>
            {selectedTimes.length === 0 ? (
              <p className="mt-2 text-sm text-[#071A31]/70">Plus aucun horaire disponible ce jour-là.</p>
            ) : (
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:mt-2 sm:grid-cols-4 sm:gap-2 md:grid-cols-5">
                {selectedTimes.map((t) => {
                  const active = value.time === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChange({ ...value, time: t })}
                      className={`min-h-12 rounded-lg border-2 px-2 text-base font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] sm:min-h-0 sm:rounded-md sm:border sm:py-2.5 sm:text-sm ${
                        active
                          ? "border-[#071A31] bg-[#071A31] text-[#FCFBF8]"
                          : "border-[#071A31]/25 bg-white text-[#071A31] active:bg-[#071A31]/10 sm:hover:border-[#071A31]"
                      }`}
                    >
                      {formatTime(t)}
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <p className="flex items-center text-base font-semibold text-[#071A31]/40 sm:hidden">
            <span
              aria-hidden="true"
              className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#071A31]/30 text-xs font-bold text-white"
            >
              3
            </span>
            Choisissez une heure
          </p>
        )}
      </div>
    </div>
  );
}