"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "loading" | "success" | "error";

const field =
  "mt-2 w-full rounded-md border border-[#071A31]/25 bg-white px-4 py-3 text-base text-[#071A31] placeholder:text-[#071A31]/40 focus:border-[#071A31] focus:outline-none focus:ring-2 focus:ring-[#071A31]/25";
const label = "block text-sm font-semibold text-[#071A31]";

export default function RenfortForm({ source }: { source: string }) {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());

    // Champ piège anti-spam : un humain ne le remplit jamais
    if (data.website) return;

    setStatus("loading");
    try {
      // À adapter : route API / server action / webhook de votre choix
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source }),
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-xl border border-[#071A31]/20 bg-white p-8 text-lg">
        <p className="font-bold">Merci, votre demande a bien été envoyée.</p>
        <p className="mt-2 text-[#071A31]/80">Nous reviendrons vers vous rapidement pour échanger sur votre besoin.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-xl border border-[#071A31]/20 bg-white p-6 sm:p-8">
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div>
        <label htmlFor="nom" className={label}>Nom et prénom</label>
        <input id="nom" name="nom" type="text" required autoComplete="name" className={field} />
      </div>

      <div>
        <label htmlFor="entreprise" className={label}>Entreprise</label>
        <input id="entreprise" name="entreprise" type="text" required autoComplete="organization" className={field} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className={label}>E-mail professionnel</label>
          <input id="email" name="email" type="email" required autoComplete="email" className={field} />
        </div>
        <div>
          <label htmlFor="telephone" className={label}>Téléphone</label>
          <input id="telephone" name="telephone" type="tel" required autoComplete="tel" className={field} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fonction" className={label}>Fonction recherchée</label>
          <select id="fonction" name="fonction" required defaultValue="" className={field}>
            <option value="" disabled>Choisir…</option>
            <option>Conducteur de travaux</option>
            <option>Chef de chantier</option>
            <option>Chargé d&apos;affaires</option>
            <option>Autre</option>
          </select>
        </div>
        <div>
          <label htmlFor="demarrage" className={label}>Date de démarrage souhaitée</label>
          <input id="demarrage" name="demarrage" type="date" className={field} />
        </div>
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex w-full items-center justify-center rounded-md bg-[#071A31] px-6 py-3.5 text-base font-semibold text-[#FCFBF8] transition hover:bg-[#0d2a4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] disabled:opacity-60"
      >
        {status === "loading" ? "Envoi en cours…" : "Être recontacté"}
      </button>

      {status === "error" && (
        <p role="alert" className="text-sm font-semibold text-red-700">
          L&apos;envoi a échoué. Réessayez ou appelez-nous au 01 85 09 97 48.
        </p>
      )}
    </form>
  );
}