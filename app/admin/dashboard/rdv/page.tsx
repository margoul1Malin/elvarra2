"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/lib/hooks/useAuth";
import { Building2, CalendarDays, ChevronLeft, ChevronRight, Mail, Phone, User } from "lucide-react";
import {
  MODE_LABEL,
  addDays,
  daysInMonth,
  formatDateStr,
  pad,
  parisDateStr,
  parisTimeStr,
  parisToUtc,
  todayParis,
  weekdayOf,
  type AppointmentMode,
} from "@/lib/rdv";

interface Appointment {
  id: string;
  startsAt: string;
  endsAt: string;
  mode: AppointmentMode;
  status: "CONFIRMED" | "CANCELLED";
  contact: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    company: string | null;
    requestType: string | null;
    location: string | null;
  };
}

const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];
const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

// Heures proposées lors d'un décalage (pas de 30 min)
const TIME_OPTIONS = Array.from({ length: 24 }, (_, i) => `${pad(8 + Math.floor(i / 2))}:${i % 2 ? "30" : "00"}`);

const ModeIcon = ({ mode, className }: { mode: AppointmentMode; className?: string }) =>
  mode === "PHONE" ? (
    <Phone aria-label="Téléphone" className={className} />
  ) : (
    <User aria-label="Présentiel" className={className} />
  );

export default function RdvPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const today = todayParis();
  const [view, setView] = useState(() => {
    const [y, m] = today.split("-").map(Number);
    return { y, m };
  });
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCancelled, setShowCancelled] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("09:00");
  const [notify, setNotify] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || (!user.isAdmin && !user.isSuperAdmin))) {
      router.push("/admin/login");
    }
  }, [user, authLoading, router]);

  const monthKey = `${view.y}-${pad(view.m)}`;
  const offset = (weekdayOf(`${monthKey}-01`) + 6) % 7; // lundi = 0
  const monthDays = daysInMonth(view.y, view.m);
  const weeks = Math.ceil((offset + monthDays) / 7);
  const gridStart = addDays(`${monthKey}-01`, -offset);
  const cells = useMemo(
    () => Array.from({ length: weeks * 7 }, (_, i) => addDays(gridStart, i)),
    [gridStart, weeks]
  );

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const from = parisToUtc(gridStart, "00:00").toISOString();
      const to = parisToUtc(addDays(gridStart, weeks * 7), "00:00").toISOString();
      const res = await fetch(`/api/admin/rdv?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des rendez-vous:", error);
    } finally {
      setLoading(false);
    }
  }, [gridStart, weeks]);

  useEffect(() => {
    if (user && (user.isAdmin || user.isSuperAdmin)) load();
  }, [user, load]);

  const visible = useMemo(
    () => appointments.filter((a) => showCancelled || a.status === "CONFIRMED"),
    [appointments, showCancelled]
  );

  const byDay = useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    for (const a of visible) {
      const key = parisDateStr(new Date(a.startsAt));
      (map[key] ??= []).push(a);
    }
    return map;
  }, [visible]);

  const monthCount = visible.filter(
    (a) => a.status === "CONFIRMED" && parisDateStr(new Date(a.startsAt)).startsWith(monthKey)
  ).length;

  const selected = appointments.find((a) => a.id === selectedId) ?? null;

  const go = (delta: number) =>
    setView((v) => {
      const idx = v.y * 12 + (v.m - 1) + delta;
      return { y: Math.floor(idx / 12), m: (idx % 12) + 1 };
    });

  const openAppointment = (a: Appointment) => {
    const d = new Date(a.startsAt);
    setSelectedId(a.id);
    setNewDate(parisDateStr(d));
    setNewTime(parisTimeStr(d));
    setNotify(true);
    setFeedback(null);
  };

  const patch = async (body: Record<string, unknown>, successText: string) => {
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/rdv/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, notify }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.appointment) {
        const updated: Appointment = data.appointment;
        setAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
        const d = new Date(updated.startsAt);
        setNewDate(parisDateStr(d));
        setNewTime(parisTimeStr(d));
        setFeedback({ type: "ok", text: successText });
        // Si le RDV a changé de mois, on recharge la période affichée
        load();
      } else {
        setFeedback({ type: "error", text: data.error || "Erreur lors de la mise à jour" });
      }
    } catch (error) {
      console.error("Erreur:", error);
      setFeedback({ type: "error", text: "Erreur réseau, réessayez" });
    } finally {
      setSaving(false);
    }
  };

  const handleReschedule = () => {
    if (!newDate || !newTime) return;
    const startsAt = parisToUtc(newDate, newTime).toISOString();
    // Contrôle local rapide avant l'appel (le serveur reste l'autorité)
    const clash = appointments.find(
      (a) => a.id !== selected?.id && a.status === "CONFIRMED" && new Date(a.startsAt).toISOString() === startsAt
    );
    if (clash) {
      setFeedback({ type: "error", text: `Ce créneau est déjà pris par ${clash.contact.name}` });
      return;
    }
    patch({ startsAt }, "Rendez-vous déplacé");
  };

  const handleCancel = () => {
    if (!selected) return;
    if (!confirm(`Annuler le rendez-vous de ${selected.contact.name} ? Le créneau redeviendra disponible.`)) return;
    patch({ status: "CANCELLED" }, "Rendez-vous annulé");
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
          <p className="mt-2 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user || (!user.isAdmin && !user.isSuperAdmin)) return null;

  const chip = (a: Appointment) => {
    const cancelled = a.status === "CANCELLED";
    return (
      <button
        key={a.id}
        type="button"
        onClick={() => openAppointment(a)}
        className={`flex w-full items-center gap-1.5 rounded border px-1.5 py-1 text-left text-xs transition hover:bg-accent ${
          cancelled ? "border-dashed bg-muted/50 text-muted-foreground line-through" : "bg-card"
        }`}
      >
        <ModeIcon mode={a.mode} className="h-3.5 w-3.5 shrink-0" />
        <span className="shrink-0 font-semibold">{parisTimeStr(new Date(a.startsAt))}</span>
        <span className="truncate">{a.contact.name}</span>
      </button>
    );
  };

  const agendaDays = Object.keys(byDay)
    .filter((d) => d.startsWith(monthKey))
    .sort();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 sm:p-6">
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold sm:text-3xl">Rendez-vous</h1>
            <p className="text-muted-foreground">
              Calendrier des rendez-vous réservés depuis le formulaire de contact
            </p>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={showCancelled}
              onChange={(e) => setShowCancelled(e.target.checked)}
              className="h-4 w-4"
            />
            Afficher les rendez-vous annulés
          </label>
        </div>

        {/* Navigation du calendrier */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => go(-1)} aria-label="Mois précédent">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="min-w-[10rem] text-center text-lg font-semibold capitalize sm:text-xl" aria-live="polite">
              {MONTHS[view.m - 1]} {view.y}
            </h2>
            <Button variant="outline" size="icon" onClick={() => go(1)} aria-label="Mois suivant">
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const [y, m] = today.split("-").map(Number);
                setView({ y, m });
              }}
            >
              Aujourd&apos;hui
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Phone className="h-4 w-4" /> Téléphone</span>
            <span className="flex items-center gap-1"><User className="h-4 w-4" /> Présentiel</span>
            <Badge variant="outline">{monthCount} rendez-vous ce mois-ci</Badge>
          </div>
        </div>

        <div className={loading ? "opacity-60 transition-opacity" : "transition-opacity"} aria-busy={loading}>
          {/* Desktop / tablette : grille mensuelle */}
          <div className="hidden overflow-hidden rounded-lg border md:block">
            <div className="grid grid-cols-7 border-b bg-muted/50 text-center text-sm font-medium">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-2">{w}</div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {cells.map((dateStr, i) => {
                const inMonth = dateStr.startsWith(monthKey);
                const isToday = dateStr === today;
                const items = byDay[dateStr] ?? [];
                return (
                  <div
                    key={dateStr}
                    className={`min-h-[7.5rem] min-w-0 border-b border-r p-1.5 ${
                      i % 7 === 6 ? "border-r-0" : ""
                    } ${inMonth ? "bg-background" : "bg-muted/30 text-muted-foreground"}`}
                  >
                    <div className="mb-1 flex justify-end">
                      <span
                        className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-medium ${
                          isToday ? "bg-primary text-primary-foreground" : ""
                        }`}
                      >
                        {Number(dateStr.slice(8))}
                      </span>
                    </div>
                    <div className="space-y-1">{items.map(chip)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile : agenda du mois */}
          <div className="space-y-4 md:hidden">
            {agendaDays.length === 0 && !loading && (
              <div className="rounded-lg border py-10 text-center">
                <CalendarDays className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
                <p className="text-muted-foreground">Aucun rendez-vous ce mois-ci</p>
              </div>
            )}
            {agendaDays.map((dateStr) => (
              <section key={dateStr}>
                <h3 className={`mb-2 text-sm font-semibold capitalize ${dateStr === today ? "text-primary" : ""}`}>
                  {formatDateStr(dateStr)}
                  {dateStr === today && " · aujourd'hui"}
                </h3>
                <div className="space-y-2">
                  {byDay[dateStr].map((a) => {
                    const cancelled = a.status === "CANCELLED";
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => openAppointment(a)}
                        className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left ${
                          cancelled ? "border-dashed bg-muted/50 text-muted-foreground" : "bg-card"
                        }`}
                      >
                        <ModeIcon mode={a.mode} className="h-5 w-5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className={`truncate font-medium ${cancelled ? "line-through" : ""}`}>{a.contact.name}</p>
                          <p className="truncate text-sm text-muted-foreground">
                            {a.contact.requestType || a.contact.company || a.contact.email}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold">{parisTimeStr(new Date(a.startsAt))}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>

      {/* Détail et actions */}
      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent className="w-full overflow-y-auto p-4 sm:max-w-lg sm:p-6">
          {selected && (
            <>
              <SheetHeader className="mb-4">
                <SheetTitle className="flex flex-wrap items-center gap-2">
                  Rendez-vous
                  {selected.status === "CANCELLED" ? (
                    <Badge variant="outline" className="border-red-300 text-red-700">Annulé</Badge>
                  ) : (
                    <Badge variant="outline">Confirmé</Badge>
                  )}
                </SheetTitle>
              </SheetHeader>

              <div className="space-y-4">
                <div className="rounded-lg border bg-card p-4">
                  <p className="text-lg font-semibold">{selected.contact.name}</p>
                  <p className="mt-1 text-sm capitalize text-muted-foreground">
                    {formatDateStr(parisDateStr(new Date(selected.startsAt)))} à{" "}
                    {parisTimeStr(new Date(selected.startsAt))}
                  </p>
                  <div className="mt-3 grid gap-2 text-sm">
                    <a href={`mailto:${selected.contact.email}`} className="flex items-center gap-2 break-all hover:underline">
                      <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                      {selected.contact.email}
                    </a>
                    {selected.contact.phone && (
                      <a href={`tel:${selected.contact.phone}`} className="flex items-center gap-2 hover:underline">
                        <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                        {selected.contact.phone}
                      </a>
                    )}
                    {selected.contact.company && (
                      <p className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                        {selected.contact.company}
                      </p>
                    )}
                  </div>
                  {(selected.contact.requestType || selected.contact.location) && (
                    <div className="mt-3 space-y-1 border-t pt-3 text-sm">
                      {selected.contact.requestType && (
                        <p><span className="text-muted-foreground">Demande : </span>{selected.contact.requestType}</p>
                      )}
                      {selected.contact.location && (
                        <p><span className="text-muted-foreground">Localisation : </span>{selected.contact.location}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Modalité */}
                <div className="rounded-lg border bg-card p-4">
                  <h3 className="mb-3 font-semibold">Modalité</h3>
                  <Select
                    value={selected.mode}
                    disabled={saving}
                    onValueChange={(mode) => {
                      if (mode !== selected.mode) patch({ mode }, "Modalité mise à jour");
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PHONE">{MODE_LABEL.PHONE}</SelectItem>
                      <SelectItem value="IN_PERSON">{MODE_LABEL.IN_PERSON}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Décaler */}
                {selected.status === "CONFIRMED" && (
                  <div className="rounded-lg border bg-card p-4">
                    <h3 className="mb-3 font-semibold">Décaler le rendez-vous</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-sm font-medium" htmlFor="rdv-new-date">Date</label>
                        <Input
                          id="rdv-new-date"
                          type="date"
                          min={today}
                          value={newDate}
                          onChange={(e) => setNewDate(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-sm font-medium">Heure</label>
                        <Select value={newTime} onValueChange={setNewTime}>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {TIME_OPTIONS.map((t) => (
                              <SelectItem key={t} value={t}>{t.replace(":", "h")}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Button className="mt-3 w-full" disabled={saving || !newDate} onClick={handleReschedule}>
                      Décaler à ce créneau
                    </Button>
                  </div>
                )}

                {/* Notification + annulation */}
                <div className="rounded-lg border bg-card p-4">
                  <label className="flex cursor-pointer items-start gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={notify}
                      onChange={(e) => setNotify(e.target.checked)}
                      className="mt-0.5 h-4 w-4"
                    />
                    Prévenir le client par e-mail pour chaque modification
                  </label>

                  {selected.status === "CONFIRMED" ? (
                    <Button
                      variant="outline"
                      className="mt-4 w-full border-red-600 text-red-600 hover:bg-red-50"
                      disabled={saving}
                      onClick={handleCancel}
                    >
                      Annuler le rendez-vous
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      className="mt-4 w-full"
                      disabled={saving}
                      onClick={() => patch({ status: "CONFIRMED" }, "Rendez-vous réactivé")}
                    >
                      Réactiver le rendez-vous
                    </Button>
                  )}
                </div>

                {feedback && (
                  <p
                    role={feedback.type === "error" ? "alert" : "status"}
                    className={`rounded-md border p-3 text-sm font-medium ${
                      feedback.type === "error"
                        ? "border-red-300 bg-red-50 text-red-800"
                        : "border-green-300 bg-green-50 text-green-800"
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}