"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/hooks/useAuth";
import { CalendarDays, CalendarOff, Plus, Trash2, X } from "lucide-react";
import {
  WEEKDAY_NAMES,
  describeBlock,
  parseWeekly,
  todayParis,
  type RdvBlock,
  type RdvConfig,
  type TimeRange,
} from "@/lib/rdv";

type Weekly = Record<number, TimeRange[]>;

// Lundi en premier
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const DEFAULT_RANGES: TimeRange[] = [
  { start: "09:00", end: "12:00" },
  { start: "14:00", end: "18:00" },
];

// De 06:00 à 22:00 par pas de 15 minutes
const TIME_OPTIONS = Array.from({ length: 65 }, (_, i) => {
  const mins = 6 * 60 + i * 15;
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
});

const selectClass =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";

function TimeSelect({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <select aria-label={label} className={selectClass} value={value} onChange={(e) => onChange(e.target.value)}>
      {TIME_OPTIONS.map((t) => (
        <option key={t} value={t}>{t.replace(":", "h")}</option>
      ))}
    </select>
  );
}

type BlockMode = "weekly" | "date" | "range";

export default function RdvConfigurationPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const today = todayParis();

  const [loading, setLoading] = useState(true);
  const [weekly, setWeekly] = useState<Weekly>({});
  const [slotMinutes, setSlotMinutes] = useState(30);
  const [minNoticeHours, setMinNoticeHours] = useState(24);
  const [maxDaysAhead, setMaxDaysAhead] = useState(60);
  const [blocks, setBlocks] = useState<RdvBlock[]>([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  // Formulaire de blocage
  const [mode, setMode] = useState<BlockMode>("weekly");
  const [bWeekday, setBWeekday] = useState("2");
  const [bDate, setBDate] = useState("");
  const [bFrom, setBFrom] = useState("");
  const [bTo, setBTo] = useState("");
  const [bRangeWeekday, setBRangeWeekday] = useState("all");
  const [allDay, setAllDay] = useState(false);
  const [bStart, setBStart] = useState("15:00");
  const [bEnd, setBEnd] = useState("16:00");
  const [bReason, setBReason] = useState("");
  const [blockFeedback, setBlockFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [addingBlock, setAddingBlock] = useState(false);

  const isSuper = !!(user && (user as any).isSuperAdmin); // eslint-disable-line @typescript-eslint/no-explicit-any

  useEffect(() => {
    if (authLoading) return;
    if (!user || (!user.isAdmin && !user.isSuperAdmin)) router.push("/admin/login");
    else if (!isSuper) router.push("/admin/dashboard/rdv");
  }, [user, authLoading, isSuper, router]);

  useEffect(() => {
    if (!isSuper) return;
    (async () => {
      try {
        const res = await fetch("/api/admin/rdv/config");
        if (res.ok) {
          const data: { config: RdvConfig } = await res.json();
          setWeekly(data.config.weekly);
          setSlotMinutes(data.config.slotMinutes);
          setMinNoticeHours(data.config.minNoticeHours);
          setMaxDaysAhead(data.config.maxDaysAhead);
          setBlocks(data.config.blocks);
        }
      } catch (error) {
        console.error("Erreur lors du chargement de la configuration:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, [isSuper]);

  // ───────── Jours et horaires ─────────
  const toggleDay = (d: number) =>
    setWeekly((w) => {
      const next = { ...w };
      if (next[d]?.length) delete next[d];
      else next[d] = DEFAULT_RANGES.map((r) => ({ ...r }));
      return next;
    });

  const updateRange = (d: number, i: number, patch: Partial<TimeRange>) =>
    setWeekly((w) => ({ ...w, [d]: w[d].map((r, idx) => (idx === i ? { ...r, ...patch } : r)) }));

  const addRange = (d: number) =>
    setWeekly((w) => {
      const last = w[d]?.[w[d].length - 1];
      const start = last ? last.end : "09:00";
      const startIdx = Math.max(0, TIME_OPTIONS.indexOf(start));
      const end = TIME_OPTIONS[Math.min(TIME_OPTIONS.length - 1, startIdx + 8)]; // +2 h
      return { ...w, [d]: [...(w[d] ?? []), { start, end }] };
    });

  const removeRange = (d: number, i: number) =>
    setWeekly((w) => {
      const next = { ...w };
      const ranges = w[d].filter((_, idx) => idx !== i);
      if (ranges.length) next[d] = ranges;
      else delete next[d];
      return next;
    });

  const copyToAll = (d: number) =>
    setWeekly((w) => {
      const src = w[d];
      const next: Weekly = {};
      for (const day of Object.keys(w).map(Number)) next[day] = src.map((r) => ({ ...r }));
      return next;
    });

  const preset = (days: number[]) =>
    setWeekly((w) => {
      const source = DAY_ORDER.map((d) => w[d]).find((r) => r?.length) ?? DEFAULT_RANGES;
      const next: Weekly = {};
      for (const d of days) next[d] = (w[d]?.length ? w[d] : source).map((r) => ({ ...r }));
      return next;
    });

  const openDays = useMemo(() => DAY_ORDER.filter((d) => weekly[d]?.length), [weekly]);

  const saveSettings = async () => {
    setFeedback(null);
    if (!parseWeekly(weekly)) {
      setFeedback({
        type: "error",
        text: "Plages horaires invalides : le début doit précéder la fin et les plages ne doivent pas se chevaucher.",
      });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/rdv/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weekly, slotMinutes, minNoticeHours, maxDaysAhead }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setFeedback({ type: "ok", text: "Configuration enregistrée. Elle s'applique immédiatement au formulaire." });
      } else {
        setFeedback({ type: "error", text: data.error || "Erreur lors de l'enregistrement" });
      }
    } catch (error) {
      console.error("Erreur:", error);
      setFeedback({ type: "error", text: "Erreur réseau, réessayez" });
    } finally {
      setSaving(false);
    }
  };

  // ───────── Blocages ─────────
  const addBlock = async () => {
    setBlockFeedback(null);

    let payload: Record<string, unknown>;
    if (mode === "weekly") {
      payload = { weekday: Number(bWeekday), dateFrom: null, dateTo: null };
    } else if (mode === "date") {
      if (!bDate) return setBlockFeedback({ type: "error", text: "Choisissez une date" });
      payload = { weekday: null, dateFrom: bDate, dateTo: bDate };
    } else {
      if (!bFrom || !bTo) return setBlockFeedback({ type: "error", text: "Choisissez les dates de début et de fin" });
      payload = {
        weekday: bRangeWeekday === "all" ? null : Number(bRangeWeekday),
        dateFrom: bFrom,
        dateTo: bTo,
      };
    }
    payload.startTime = allDay ? null : bStart;
    payload.endTime = allDay ? null : bEnd;
    payload.reason = bReason;

    setAddingBlock(true);
    try {
      const res = await fetch("/api/admin/rdv/config/blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.block) {
        setBlocks((b) => [...b, data.block]);
        setBlockFeedback({ type: "ok", text: "Blocage ajouté" });
        setBReason("");
      } else {
        setBlockFeedback({ type: "error", text: data.error || "Erreur lors de l'ajout" });
      }
    } catch (error) {
      console.error("Erreur:", error);
      setBlockFeedback({ type: "error", text: "Erreur réseau, réessayez" });
    } finally {
      setAddingBlock(false);
    }
  };

  const removeBlock = async (b: RdvBlock) => {
    if (!confirm(`Supprimer ce blocage ?\n\n${describeBlock(b)}\n\nLes créneaux concernés redeviendront réservables.`)) return;
    try {
      const res = await fetch(`/api/admin/rdv/config/blocks/${b.id}`, { method: "DELETE" });
      if (res.ok) setBlocks((list) => list.filter((x) => x.id !== b.id));
      else setBlockFeedback({ type: "error", text: "Erreur lors de la suppression" });
    } catch (error) {
      console.error("Erreur:", error);
      setBlockFeedback({ type: "error", text: "Erreur réseau, réessayez" });
    }
  };

  // Récurrents d'abord (par jour), puis datés par date de début
  const sortedBlocks = useMemo(
    () =>
      [...blocks].sort((a, b) => {
        const ra = a.dateFrom ? 1 : 0;
        const rb = b.dateFrom ? 1 : 0;
        if (ra !== rb) return ra - rb;
        if (!a.dateFrom && !b.dateFrom) return (DAY_ORDER.indexOf(a.weekday ?? 0)) - DAY_ORDER.indexOf(b.weekday ?? 0);
        return (a.dateFrom ?? "").localeCompare(b.dateFrom ?? "");
      }),
    [blocks]
  );

  if (authLoading || (isSuper && loading)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
          <p className="mt-2 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!isSuper) return null;

  const feedbackBox = (f: { type: "ok" | "error"; text: string } | null) =>
    f && (
      <p
        role={f.type === "error" ? "alert" : "status"}
        className={`rounded-md border p-3 text-sm font-medium ${
          f.type === "error"
            ? "border-red-300 bg-red-50 text-red-800"
            : "border-green-300 bg-green-50 text-green-800"
        }`}
      >
        {f.text}
      </p>
    );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold sm:text-3xl">Configuration des rendez-vous</h1>
            <p className="text-muted-foreground">
              Définissez quand les visiteurs peuvent réserver, et bloquez des jours ou des horaires.
            </p>
          </div>
          <Link
            href="/admin/dashboard/rdv"
            className="inline-flex h-10 w-full items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
          >
            <CalendarDays className="mr-2 h-4 w-4" />
            Voir le calendrier
          </Link>
        </div>

        {/* ───────── Jours et horaires ───────── */}
        <Card>
          <CardHeader>
            <CardTitle>Jours et horaires d&apos;ouverture</CardTitle>
            <CardDescription>
              Activez les jours où l&apos;on peut prendre rendez-vous (week-end compris) et réglez les plages horaires de chacun.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => preset([1, 2, 3, 4, 5])}>
                Lundi – vendredi
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => preset([1, 2, 3, 4, 5, 6, 0])}>
                Tous les jours
              </Button>
              {DAY_ORDER.slice(0, 5).map((d) => (
                <Button key={d} type="button" variant="outline" size="sm" onClick={() => preset([d])}>
                  Uniquement {WEEKDAY_NAMES[d]}
                </Button>
              ))}
            </div>

            <div className="divide-y rounded-lg border">
              {DAY_ORDER.map((d) => {
                const ranges = weekly[d] ?? [];
                const open = ranges.length > 0;
                return (
                  <div key={d} className="p-3 sm:p-4">
                    <div className="flex items-center justify-between gap-3">
                      <label className="flex min-h-10 cursor-pointer items-center gap-3">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={open}
                          aria-label={`${WEEKDAY_NAMES[d]} ouvert`}
                          onClick={() => toggleDay(d)}
                          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                            open ? "bg-primary" : "bg-muted-foreground/30"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                              open ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                        <span className="font-medium capitalize">{WEEKDAY_NAMES[d]}</span>
                      </label>
                      {open ? (
                        <div className="flex gap-1">
                          <Button type="button" variant="ghost" size="sm" onClick={() => addRange(d)}>
                            <Plus className="mr-1 h-4 w-4" /> Plage
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="hidden sm:inline-flex"
                            onClick={() => copyToAll(d)}
                          >
                            Copier sur les jours ouverts
                          </Button>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">Fermé</span>
                      )}
                    </div>

                    {open && (
                      <div className="mt-3 space-y-2 sm:pl-14">
                        {ranges.map((r, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <div className="grid flex-1 grid-cols-[1fr_auto_1fr] items-center gap-2 sm:max-w-sm">
                              <TimeSelect label="Début" value={r.start} onChange={(v) => updateRange(d, i, { start: v })} />
                              <span className="text-sm text-muted-foreground">à</span>
                              <TimeSelect label="Fin" value={r.end} onChange={(v) => updateRange(d, i, { end: v })} />
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label="Supprimer cette plage"
                              onClick={() => removeRange(d, i)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="sm:hidden"
                          onClick={() => copyToAll(d)}
                        >
                          Copier sur les jours ouverts
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {openDays.length === 0 && (
              <p className="text-sm font-medium text-amber-700">
                Aucun jour n&apos;est ouvert : plus aucun rendez-vous ne pourra être réservé.
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium" htmlFor="cfg-slot">Durée d&apos;un rendez-vous</label>
                <select
                  id="cfg-slot"
                  className={selectClass}
                  value={slotMinutes}
                  onChange={(e) => setSlotMinutes(Number(e.target.value))}
                >
                  {[15, 30, 45, 60, 90, 120].map((m) => (
                    <option key={m} value={m}>{m} minutes</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium" htmlFor="cfg-notice">Préavis minimum (heures)</label>
                <Input
                  id="cfg-notice"
                  type="number"
                  min={0}
                  max={720}
                  value={minNoticeHours}
                  onChange={(e) => setMinNoticeHours(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium" htmlFor="cfg-ahead">Réservable jusqu&apos;à (jours)</label>
                <Input
                  id="cfg-ahead"
                  type="number"
                  min={1}
                  max={365}
                  value={maxDaysAhead}
                  onChange={(e) => setMaxDaysAhead(Number(e.target.value))}
                />
              </div>
            </div>

            {feedbackBox(feedback)}

            <Button className="w-full sm:w-auto" disabled={saving} onClick={saveSettings}>
              {saving ? "Enregistrement..." : "Enregistrer les jours et horaires"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Les rendez-vous déjà réservés ne sont pas modifiés par ces réglages.
            </p>
          </CardContent>
        </Card>

        {/* ───────── Blocages ───────── */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarOff className="h-5 w-5" />
              Bloquer des jours ou des horaires
            </CardTitle>
            <CardDescription>
              Exemples : bloquer 15h–16h tous les mardis, ou 8h–12h uniquement le 15 décembre, ou fermer une semaine de vacances.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-4 rounded-lg border bg-muted/30 p-3 sm:p-4">
              <div>
                <p className="mb-2 text-sm font-medium">Quand ?</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {(
                    [
                      ["weekly", "Chaque semaine"],
                      ["date", "Une date précise"],
                      ["range", "Une période"],
                    ] as Array<[BlockMode, string]>
                  ).map(([id, label]) => (
                    <Button
                      key={id}
                      type="button"
                      variant={mode === id ? "default" : "outline"}
                      aria-pressed={mode === id}
                      onClick={() => setMode(id)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>

              {mode === "weekly" && (
                <div className="sm:max-w-xs">
                  <label className="mb-1 block text-sm font-medium" htmlFor="b-weekday">Tous les…</label>
                  <select id="b-weekday" className={`${selectClass} capitalize`} value={bWeekday} onChange={(e) => setBWeekday(e.target.value)}>
                    {DAY_ORDER.map((d) => (
                      <option key={d} value={d}>{WEEKDAY_NAMES[d]}s</option>
                    ))}
                  </select>
                </div>
              )}

              {mode === "date" && (
                <div className="sm:max-w-xs">
                  <label className="mb-1 block text-sm font-medium" htmlFor="b-date">Date</label>
                  <Input id="b-date" type="date" min={today} value={bDate} onChange={(e) => setBDate(e.target.value)} />
                </div>
              )}

              {mode === "range" && (
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-sm font-medium" htmlFor="b-from">Du</label>
                    <Input id="b-from" type="date" min={today} value={bFrom} onChange={(e) => setBFrom(e.target.value)} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium" htmlFor="b-to">Au (inclus)</label>
                    <Input id="b-to" type="date" min={bFrom || today} value={bTo} onChange={(e) => setBTo(e.target.value)} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium" htmlFor="b-rweekday">Jours concernés</label>
                    <select id="b-rweekday" className={`${selectClass} capitalize`} value={bRangeWeekday} onChange={(e) => setBRangeWeekday(e.target.value)}>
                      <option value="all">Tous les jours</option>
                      {DAY_ORDER.map((d) => (
                        <option key={d} value={d}>Uniquement les {WEEKDAY_NAMES[d]}s</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <p className="mb-2 text-sm font-medium">Quels horaires ?</p>
                <label className="mb-3 flex min-h-10 cursor-pointer items-center gap-2 text-sm">
                  <input type="checkbox" className="h-4 w-4" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
                  Journée entière
                </label>
                {!allDay && (
                  <div className="grid max-w-sm grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <TimeSelect label="Début du blocage" value={bStart} onChange={setBStart} />
                    <span className="text-sm text-muted-foreground">à</span>
                    <TimeSelect label="Fin du blocage" value={bEnd} onChange={setBEnd} />
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium" htmlFor="b-reason">Motif (facultatif, visible uniquement ici)</label>
                <Input id="b-reason" maxLength={200} placeholder="Ex. : réunion d'équipe, congés…" value={bReason} onChange={(e) => setBReason(e.target.value)} />
              </div>

              {feedbackBox(blockFeedback)}

              <Button className="w-full sm:w-auto" disabled={addingBlock} onClick={addBlock}>
                <Plus className="mr-2 h-4 w-4" />
                {addingBlock ? "Ajout..." : "Ajouter ce blocage"}
              </Button>
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 font-semibold">
                Blocages en cours <Badge variant="outline">{blocks.length}</Badge>
              </h3>
              {sortedBlocks.length === 0 ? (
                <p className="rounded-lg border py-8 text-center text-sm text-muted-foreground">
                  Aucun blocage pour le moment.
                </p>
              ) : (
                <ul className="space-y-2">
                  {sortedBlocks.map((b) => (
                    <li key={b.id} className="flex items-start justify-between gap-3 rounded-lg border p-3">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium">{describeBlock(b)}</p>
                        {b.reason && <p className="mt-0.5 break-words text-sm text-muted-foreground">{b.reason}</p>}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="shrink-0 text-red-600 hover:bg-red-50 hover:text-red-700"
                        aria-label="Supprimer ce blocage"
                        onClick={() => removeBlock(b)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}