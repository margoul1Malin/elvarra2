"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import AppointmentPicker, { type AppointmentSelection } from "@/components/appointment-picker";
import { MODE_LABEL, formatDateStr, formatTime } from "@/lib/rdv";

/**
 * Formulaire de contact ELVARRA.
 *
 * Envoie les champs structurés à /api/contact (stockés dans le modèle Prisma Contact).
 * Le sujet est dérivé côté API à partir du type de demande.
 *
 * variant="full"  : page /contact (tous les champs)
 * variant="short" : landing page (champs essentiels, pas de description)
 *
 * Un interrupteur permet de passer en mode « rendez-vous » : mêmes champs d'identité,
 * mais choix d'un créneau (date + heure) et de la modalité (téléphone / présentiel)
 * à la place des champs de description.
 */

type Variant = "full" | "short";
type Status = "idle" | "loading" | "success";

interface ContactFormProps {
  variant?: Variant;
  /** Identifie la page d'origine (ajouté au message) */
  source?: string;
  submitLabel?: string;
}

const TYPES_FULL = [
  "Chef de chantier externalisé",
  "Conducteur de travaux externalisé",
  "Chargé d'affaires externalisé",
  "Renfort pendant un recrutement",
  "Études, conseil et AMO",
  "Consultation ou appel d'offres",
  "Autre demande",
];

const TYPES_SHORT = [
  "Conducteur de travaux externalisé",
  "Chef de chantier externalisé",
  "Chargé d'affaires externalisé",
  "Autre demande",
];

const FREQUENCES = [
  "Une journée par semaine",
  "Plusieurs jours par semaine",
  "Au forfait par chantier",
  "Mission ponctuelle",
  "À définir ensemble",
];

const field =
  "mt-2 w-full rounded-md border border-[#071A31]/25 bg-white px-4 py-3 text-base text-[#071A31] placeholder:text-[#071A31]/40 focus:border-[#071A31] focus:outline-none focus:ring-2 focus:ring-[#071A31]/25";
const label = "block text-sm font-semibold text-[#071A31]";

const EMPTY_RDV: AppointmentSelection = { date: "", time: "", mode: "" };

function Label({ htmlFor, required, children }: { htmlFor: string; required?: boolean; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className={label}>
      {children}
      {required && <span aria-hidden="true"> *</span>}
    </label>
  );
}

export default function ContactForm({
  variant = "full",
  source,
  submitLabel = "Envoyer ma demande",
}: ContactFormProps) {
  const short = variant === "short";
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  // Mode rendez-vous
  const [rdvMode, setRdvMode] = useState(false);
  const [rdv, setRdv] = useState<AppointmentSelection>(EMPTY_RDV);
  const [refreshKey, setRefreshKey] = useState(0);
  const [confirmedRdv, setConfirmedRdv] = useState<AppointmentSelection | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const v = (k: string) => (d[k] ?? "").trim();

    // Champ piège anti-spam : on simule un succès sans rien envoyer
    if (v("website")) {
      setStatus("success");
      return;
    }

    if (rdvMode && (!rdv.mode || !rdv.date || !rdv.time)) {
      setError("Choisissez la modalité, la date et l'heure de votre rendez-vous.");
      return;
    }

    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: v("name"),
          email: v("email"),
          company: v("entreprise"),
          phone: v("telephone"),
          requestType: v("type"),
          location: v("localisation"),
          ...(rdvMode
            ? { appointment: { date: rdv.date, time: rdv.time, mode: rdv.mode } }
            : {
                frequency: v("frequence"),
                startDate: v("demarrage"),
                message: v("description"),
              }),
          source: source ?? "",
        }),
      });

      if (res.ok) {
        form.reset();
        if (rdvMode) setConfirmedRdv(rdv);
        setRdv(EMPTY_RDV);
        setStatus("success");
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Une erreur est survenue. Réessayez ou appelez-nous au 01 85 09 97 48.");
        if (res.status === 409) {
          // Créneau pris entre-temps : on recharge les disponibilités
          setRdv((r) => ({ ...r, time: "" }));
          setRefreshKey((k) => k + 1);
        }
        setStatus("idle");
      }
    } catch {
      setError("Connexion impossible. Réessayez ou appelez-nous au 01 85 09 97 48.");
      setStatus("idle");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-xl border border-[#071A31]/20 bg-white p-8 sm:p-10">
        <span className="darkbg flex h-12 w-12 items-center justify-center rounded-full text-[#FCFBF8]">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 10.5l4 4 8-9" />
          </svg>
        </span>
        {confirmedRdv && confirmedRdv.mode ? (
          <>
            <h3 className="mt-5 text-2xl font-bold">Merci, votre rendez-vous est confirmé.</h3>
            <p className="mt-3 text-lg text-[#071A31]/80">
              <strong>{formatDateStr(confirmedRdv.date)}</strong> à <strong>{formatTime(confirmedRdv.time)}</strong>
              {" "}({MODE_LABEL[confirmedRdv.mode].toLowerCase()}). Un e-mail de confirmation vient de vous être envoyé.
            </p>
          </>
        ) : (
          <>
            <h3 className="mt-5 text-2xl font-bold">Merci, votre demande a bien été envoyée.</h3>
            <p className="mt-3 text-lg text-[#071A31]/80">
              Nous reviendrons vers vous rapidement pour échanger sur votre besoin.
            </p>
          </>
        )}
        <button
          type="button"
          onClick={() => {
            setConfirmedRdv(null);
            setStatus("idle");
          }}
          className="mt-6 text-base font-semibold underline underline-offset-4 hover:no-underline"
        >
          {confirmedRdv ? "Prendre un autre rendez-vous" : "Envoyer une autre demande"}
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="space-y-5 rounded-xl border border-[#071A31]/20 bg-white p-4 sm:p-8"
    >
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {/* Interrupteur : message ou rendez-vous (toute la ligne est cliquable) */}
      <button
        type="button"
        role="switch"
        aria-checked={rdvMode}
        aria-labelledby="rdv-switch-label"
        onClick={() => {
          setRdvMode((on) => !on);
          setError("");
        }}
        className={`md:flex min-h-[4.5rem] w-full items-center justify-between gap-4 rounded-lg border-2 p-4 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] ${
          rdvMode ? "border-[#071A31] bg-[#071A31]/5" : "border-[#071A31]/15 bg-[#FCFBF8]"
        }`}
      >
        <span>
          <span id="rdv-switch-label" className="block text-base font-semibold text-[#071A31]">
            Prendre rendez-vous
          </span>
          <span className="mt-0.5 block text-sm text-[#071A31]/70">
            {rdvMode
              ? "Choisissez un créneau : nous vous appelons ou vous recevons."
              : "Préférez-vous échanger de vive voix ? Réservez un créneau."}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors ${
            rdvMode ? "bg-[#071A31]" : "bg-[#071A31]/30"
          }`}
        >
          <span
            className={`inline-block h-6 w-6 rounded-full bg-white shadow transition-transform ${
              rdvMode ? "translate-x-7" : "translate-x-1"
            }`}
          />
        </span>
      </button>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="name" required>Nom et prénom</Label>
          <input id="name" name="name" type="text" required autoComplete="name" className={field} />
        </div>
        <div>
          <Label htmlFor="entreprise">{short ? "Entreprise" : "Entreprise ou organisation"}</Label>
          <input id="entreprise" name="entreprise" type="text" autoComplete="organization" className={field} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="email" required>E-mail professionnel</Label>
          <input id="email" name="email" type="email" required autoComplete="email" className={field} />
        </div>
        <div>
          <Label htmlFor="telephone" required={short || rdv.mode === "PHONE"}>Téléphone</Label>
          <input
            id="telephone"
            name="telephone"
            type="tel"
            required={short || (rdvMode && rdv.mode === "PHONE")}
            autoComplete="tel"
            className={field}
          />
        </div>
      </div>

      <div className={short || rdvMode ? "grid gap-5 sm:grid-cols-2" : ""}>
        <div>
          <Label htmlFor="type" required>{short ? "Fonction recherchée" : "Type de demande"}</Label>
          <select id="type" name="type" required defaultValue="" className={field}>
            <option value="" disabled>Choisir…</option>
            {(short ? TYPES_SHORT : TYPES_FULL).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {short && !rdvMode && (
          <div>
            <Label htmlFor="demarrage">Date de démarrage souhaitée</Label>
            <input id="demarrage" name="demarrage" type="date" className={field} />
          </div>
        )}

        {rdvMode && (
          <div>
            <Label htmlFor="localisation">Localisation des opérations</Label>
            <input id="localisation" name="localisation" type="text" placeholder="Ville ou département" className={field} />
          </div>
        )}
      </div>

      {rdvMode ? (
        <AppointmentPicker value={rdv} onChange={setRdv} refreshKey={refreshKey} />
      ) : (
        !short && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="localisation">Localisation des opérations</Label>
                <input id="localisation" name="localisation" type="text" placeholder="Ville ou département" className={field} />
              </div>
              <div>
                <Label htmlFor="frequence">Fréquence d&apos;intervention envisagée</Label>
                <select id="frequence" name="frequence" defaultValue="" className={field}>
                  <option value="">À préciser</option>
                  {FREQUENCES.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:max-w-[calc(50%-0.625rem)]">
              <Label htmlFor="demarrage">Date de démarrage souhaitée</Label>
              <input id="demarrage" name="demarrage" type="date" className={field} />
            </div>

            <div>
              <Label htmlFor="description" required>Description du besoin</Label>
              <textarea
                id="description"
                name="description"
                required
                rows={6}
                placeholder="Nature des chantiers, taille de l'équipe, contraintes, objectifs…"
                className={field}
              />
            </div>
          </>
        )
      )}

      {error && (
        <p role="alert" className="rounded-md border border-red-700/30 bg-red-50 p-4 text-sm font-semibold text-red-800">
          {error}
        </p>
      )}

      {rdvMode && <p className="text-sm text-[#071A31]/60">* Champs obligatoires</p>}

      {/* En mode rendez-vous, la barre de validation reste visible en bas de l'écran sur téléphone */}
      <div
        className={
          rdvMode
            ? "sticky bottom-0 z-10 -mx-4 -mb-4 space-y-2 border-t border-[#071A31]/15 bg-white/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:static sm:mx-0 sm:mb-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none"
            : ""
        }
      >
        {rdvMode && rdv.date && rdv.time && rdv.mode && (
          <p className="text-sm text-[#071A31] sm:rounded-md sm:border sm:border-[#071A31]/20 sm:bg-[#FCFBF8] sm:p-4">
            <span className="hidden sm:inline">Rendez-vous souhaité : </span>
            <strong>{formatDateStr(rdv.date)} à {formatTime(rdv.time)}</strong>{" "}
            ({MODE_LABEL[rdv.mode].toLowerCase()}){" "}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-[#071A31] px-6 py-3.5 text-base font-semibold text-[#FCFBF8] transition hover:bg-[#0d2a4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] disabled:opacity-60"
        >
          {status === "loading" ? "Envoi en cours…" : rdvMode ? "Confirmer le rendez-vous" : submitLabel}
        </button>
      </div>

      {!rdvMode && <p className="text-sm text-[#071A31]/60">* Champs obligatoires</p>}
    </form>
  );
}