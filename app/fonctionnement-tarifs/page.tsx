import Link from "next/link";

const container = "mx-auto w-full max-w-6xl px-6";

const btnPrimaryOnDark =
  "inline-flex items-center justify-center rounded-md bg-[#FCFBF8] px-8 py-4 text-lg font-semibold text-[#071A31] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";

function Check({ light = false }: { light?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={`mt-1 h-5 w-5 shrink-0 ${light ? "text-[#FCFBF8]" : "text-[#071A31]"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}

const tempsPartage = [
  "À partir d'une journée par semaine",
  "Volume d'intervention défini contractuellement",
  "Missions de 3 à 6 mois, renouvelables",
  "Facturation hebdomadaire",
];

const facteursForfait = [
  "Du nombre de chantiers",
  "De leur localisation",
  "De leur durée",
  "De leur complexité",
  "De la fréquence des interventions",
  "Du périmètre des missions confiées",
];

const methodologie = [
  {
    title: "Les objectifs de la mission",
    text: "Ce que vous attendez concrètement de l'intervention : mieux suivre vos chantiers, fiabiliser vos devis, soulager le dirigeant ou remplacer temporairement un collaborateur.",
  },
  {
    title: "Les responsabilités respectives",
    text: "Qui fait quoi, et jusqu'où va l'intervention d'ELVARRA. Les décisions techniques, commerciales et contractuelles restent celles de l'entreprise.",
  },
  {
    title: "Les prestations et livrables attendus",
    text: "La liste précise des actions réalisées et des documents remis : comptes rendus, plannings, tableaux de bord, suivi budgétaire, reporting.",
  },
  {
    title: "Les modalités de communication",
    text: "Un interlocuteur identifié, la fréquence des points d'étape et le format des échanges, pour que vous disposiez d'une information claire sans être sollicité en permanence.",
  },
  {
    title: "Le calendrier d'intervention",
    text: "Les jours et la fréquence de présence, la durée de la mission et ses points de rendez-vous, adaptés à votre charge de travail.",
  },
  {
    title: "Le budget",
    text: "Les honoraires et les modalités de facturation sont arrêtés avant le démarrage, pour une vision claire de l'investissement.",
  },
];

const engagements = [
  "Une mission clairement définie",
  "Une organisation transparente",
  "Un interlocuteur identifié",
  "Un reporting adapté à votre activité",
];

const formules = [
  { href: "#temps-partage", label: "Renfort à temps partagé" },
  { href: "#forfait", label: "Pilotage au forfait" },
  { href: "#ponctuel", label: "Missions ponctuelles" },
];

export default function FonctionnementTarifsPage() {
  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── HERO (fond sombre, titre à gauche, accès rapide aux formules) ───────── */}
      <section className="darkbg text-[#FCFBF8] lg:mx-8 lg:rounded-b-2xl">
        <div className={`${container} py-16 sm:py-24`}>
          <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Des prestations externalisées adaptées à votre activité.
          </h1>

          <nav aria-label="Nos formules" className="mt-12 flex flex-wrap gap-3 border-t border-[#FCFBF8]/20 pt-8">
            {formules.map((f) => (
              <a
                key={f.href}
                href={f.href}
                className="rounded-full border border-[#FCFBF8]/40 px-5 py-2.5 text-base font-semibold transition hover:border-[#FCFBF8] hover:bg-[#FCFBF8]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]"
              >
                {f.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* ───────── FORMULES ───────── */}
      <section className="py-20 sm:py-28">
        <div className={`${container} grid items-stretch gap-6 lg:grid-cols-3`}>
          {/* Temps partagé : formule mise en avant */}
          <article id="temps-partage" className="darkbg flex scroll-mt-8 flex-col rounded-xl p-8 text-[#FCFBF8] sm:p-10">
            <h2 className="text-2xl font-bold leading-tight">Le renfort à temps partagé</h2>
            <p className="mt-4 text-[#FCFBF8]/85">
              ELVARRA propose des interventions régulières auprès des entreprises du bâtiment,
              permettant de mutualiser des compétences selon leurs besoins.
            </p>
            <ul className="mt-6 space-y-3">
              {tempsPartage.map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <Check light />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto border-t border-[#FCFBF8]/20 pt-8">
              <p className="text-sm text-[#FCFBF8]/80">À partir de</p>
              <p className="text-4xl font-extrabold sm:text-5xl">
                550 € <span className="text-xl font-semibold text-[#FCFBF8]/80">HT par semaine</span>
              </p>
            </div>
          </article>

          {/* Forfait par chantier */}
          <article id="forfait" className="flex scroll-mt-8 flex-col rounded-xl border border-[#071A31]/20 bg-white p-8 sm:p-10">
            <h2 className="text-2xl font-bold leading-tight">Le pilotage au forfait par chantier</h2>
            <p className="mt-4 text-[#071A31]/85">
              Cette formule s&apos;adresse aux entreprises souhaitant externaliser un périmètre de suivi
              défini sur une ou plusieurs opérations.
            </p>
            <p className="mt-6 font-semibold">Le montant de la prestation dépend notamment :</p>
            <ul className="mt-3 space-y-3">
              {facteursForfait.map((f) => (
                <li key={f} className="flex items-start gap-3 text-[#071A31]/85">
                  <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-sm bg-[#071A31]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <p className="mt-auto border-t border-[#071A31]/15 pt-8 text-2xl font-extrabold">
              Tarification sur devis
            </p>
          </article>

          {/* Missions ponctuelles */}
          <article id="ponctuel" className="flex scroll-mt-8 flex-col rounded-xl border border-[#071A31]/20 bg-white p-8 sm:p-10">
            <h2 className="text-2xl font-bold leading-tight">Les missions ponctuelles</h2>
            <p className="mt-4 text-[#071A31]/85">
              ELVARRA peut intervenir dans le cadre de besoins spécifiques : préparation d&apos;une
              opération, étude de prix, chiffrage, diagnostic organisationnel ou assistance
              technique.
            </p>
            <p className="mt-auto border-t border-[#071A31]/15 pt-8 text-2xl font-extrabold">
              Tarification sur devis
            </p>
          </article>
        </div>
      </section>

      {/* ───────── MÉTHODOLOGIE ───────── */}
      <section className="border-y border-[#071A31]/10 bg-white py-20 sm:py-28">
        <div className={`${container} grid gap-12 lg:grid-cols-[minmax(0,380px)_1fr] lg:items-start lg:gap-16`}>
          <div className="lg:sticky lg:top-28">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#071A31]/60">
              Avant de commencer
            </p>
            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Notre méthodologie
            </h2>
            <p className="mt-6 text-lg text-[#071A31]/85 sm:text-xl">
              Chaque intervention fait l&apos;objet d&apos;un <strong>cadrage préalable</strong> permettant de
              préciser six points essentiels.
            </p>
            <p className="mt-4 text-lg text-[#071A31]/85">
              Ce cadrage est formalisé dans une <strong>proposition écrite</strong> : vous savez
              exactement ce que vous achetez, avant de vous engager.
            </p>
            <Link
              href="/contact"
              className="mt-8 inline-flex items-center justify-center rounded-md bg-[#071A31] px-6 py-3 text-base font-semibold text-[#FCFBF8] transition hover:bg-[#0d2a4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]"
            >
              Demander un cadrage
            </Link>
          </div>

          <ol className="border-b border-[#071A31]/15">
            {methodologie.map((m, i) => (
              <li
                key={m.title}
                className="grid grid-cols-[3rem_1fr] gap-4 border-t border-[#071A31]/15 py-7 sm:grid-cols-[4rem_1fr] sm:gap-6"
              >
                <span
                  aria-hidden="true"
                  className="text-4xl font-black leading-none text-[#071A31]/20 sm:text-5xl"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h3 className="text-xl font-bold leading-snug sm:text-2xl">{m.title}</h3>
                  <p className="mt-2 text-lg text-[#071A31]/85">{m.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── ENGAGEMENTS + CTA ───────── */}
      <section className="darkbg py-20 text-[#FCFBF8] sm:py-24">
        <div className={container}>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Nos engagements</h2>

          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {engagements.map((e) => (
              <li key={e} className="flex items-start gap-3 border-t border-[#FCFBF8]/30 pt-5 text-xl font-semibold">
                <Check light />
                <span>{e}</span>
              </li>
            ))}
          </ul>

          <div className="mt-14">
            <Link href="/contact" className={btnPrimaryOnDark}>
              Obtenir une proposition personnalisée
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}