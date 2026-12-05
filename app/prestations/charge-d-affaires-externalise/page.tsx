import Link from "next/link";
import FaqList from "@/components/faq-list";

const btnPrimaryOnDark =
  "inline-flex items-center justify-center rounded-md bg-[#FCFBF8] px-6 py-3 text-base font-semibold text-[#071A31] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";

const container = "mx-auto w-full max-w-6xl px-6";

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

const missions = [
  {
    title: "Gestion commerciale",
    icon: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z",
    items: [
      "Qualification des demandes clients",
      "Rendez-vous et relevés techniques",
      "Chiffrage et préparation des devis",
      "Préparation des offres commerciales",
      "Relance des propositions",
      "Assistance à la négociation",
    ],
  },
  {
    title: "Préparation des affaires",
    icon: "M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z",
    items: [
      "Analyse des prestations vendues",
      "Consultation des fournisseurs et sous-traitants",
      "Préparation des budgets",
      "Organisation prévisionnelle des opérations",
      "Transmission des dossiers aux équipes",
    ],
  },
  {
    title: "Suivi des affaires",
    icon: "M3 3v18h18M7 15l4-4 3 3 5-6",
    items: [
      "Suivi de la relation client",
      "Suivi des travaux supplémentaires",
      "Préparation des éléments de facturation",
      "Suivi des budgets et de la rentabilité",
      "Reporting commercial et opérationnel",
    ],
  },
];

export default function ChargeAffairesBtpExternalisePage() {
  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── HERO ───────── */}
      <section className="darkbg relative overflow-hidden rounded-b-2xl text-[#FCFBF8] shadow-2xl lg:mx-8 lg:rounded-t-2xl">
        <div className="relative z-10 mx-auto flex min-h-[460px] max-w-4xl flex-col items-center justify-center gap-6 px-6 py-20 text-center">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight drop-shadow-[0_0_20px_rgba(0,0,0,0.6)] sm:text-5xl lg:text-6xl">
            Chargé d&apos;affaires BTP externalisé en Île-de-France
          </h1>
          <p className="max-w-3xl text-lg text-[#FCFBF8]/90 sm:text-xl">
            Développez votre activité et améliorez la gestion de vos affaires sans nécessairement recruter à temps plein.
          </p>
          <Link href="/contact" className={`${btnPrimaryOnDark} mt-4`}>
            Externaliser ma gestion d&apos;affaires
          </Link>
        </div>
      </section>

      {/* ───────── DE LA DEMANDE AU SUIVI ───────── */}
      <section className="py-20 sm:py-28">
        <div className={container}>
          <div className="relative overflow-hidden rounded-xl border border-[#071A31]/15 bg-white p-8 sm:p-12">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-2 -top-6 select-none text-[9rem] font-black leading-none text-[#071A31]/[0.06]"
            >
              ?
            </span>
            <p className="relative text-sm font-semibold uppercase tracking-widest text-[#071A31]/60">
              De la demande au suivi économique
            </p>
            <h2 className="relative mt-4 max-w-4xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Chaque demande client mérite une réponse rapide, chaque affaire un suivi rigoureux.
            </h2>
            <p className="relative mt-6 max-w-4xl text-lg text-[#071A31]/85">
              Entre les <strong>demandes clients</strong>, les rendez-vous, les{" "}
              <strong>devis</strong>, la préparation des travaux et le suivi des opérations, les
              dirigeants du bâtiment doivent gérer de nombreuses fonctions simultanément. Faute de
              temps, des demandes restent sans réponse, des devis partent tard et la rentabilité
              réelle des affaires n&apos;est connue qu&apos;une fois les travaux terminés.
            </p>
          </div>

          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["Demande", "Qualification du besoin et des attentes du client."],
              ["Relevé", "Rendez-vous et relevés techniques sur place."],
              ["Offre", "Chiffrage, devis et préparation de l'offre commerciale."],
              ["Préparation", "Budgets, consultations et transmission aux équipes."],
              ["Suivi", "Relation client, travaux supplémentaires et facturation."],
            ].map(([title, text], i) => (
              <li key={title} className="relative rounded-xl border border-[#071A31]/15 bg-white p-5">
                <span className="darkbg flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-[#FCFBF8]">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-[#071A31]/80">{text}</p>
              </li>
            ))}
          </ol>

          {/* Trait de liaison */}
          <div aria-hidden="true" className="mx-auto h-12 w-px bg-[#071A31]/30" />

          <div className="darkbg mx-auto max-w-4xl rounded-xl px-8 py-10 text-[#FCFBF8] sm:px-14 sm:py-12">
            <p className="text-xl leading-relaxed sm:text-2xl">
              <strong className="font-bold">ELVARRA</strong> intervient pour renforcer votre{" "}
              <strong className="font-bold">organisation commerciale et opérationnelle</strong>, de
              la qualification des demandes jusqu&apos;au suivi économique des affaires.
            </p>
          </div>
        </div>
      </section>

      {/* ───────── MISSIONS ───────── */}
      <section className="border-y border-[#071A31]/10 bg-white py-20 sm:py-28">
        <div className={container}>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Nos missions</h2>

          <div className="mt-12 border-b border-[#071A31]/15">
            {missions.map((m) => (
              <article
                key={m.title}
                className="grid gap-6 border-t border-[#071A31]/15 py-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-16"
              >
                <div className="flex items-center gap-4 lg:items-start">
                  <span className="darkbg flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-[#FCFBF8]">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-6 w-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={m.icon} />
                    </svg>
                  </span>
                  <h3 className="text-2xl font-bold leading-tight">{m.title}</h3>
                </div>

                <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
                  {m.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 border-b border-[#071A31]/10 pb-4 text-lg text-[#071A31]/85"
                    >
                      <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-sm bg-[#071A31]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── CONCENTREZ-VOUS SUR VOTRE DÉVELOPPEMENT ───────── */}
      <section className="darkbg py-20 text-[#FCFBF8] sm:py-24">
        <div className={`${container} grid gap-12 lg:grid-cols-2 lg:gap-16`}>
          <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Concentrez-vous sur votre développement
          </h2>

          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-[#FCFBF8]/20 bg-[#FCFBF8]/5 p-5 text-lg">
              <Check light />
              <p>
                ELVARRA vous permet de renforcer votre gestion d&apos;affaires en bénéficiant d&apos;une
                intervention adaptée à votre volume d&apos;activité.
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-[#FCFBF8]/20 bg-[#FCFBF8]/5 p-5 text-lg">
              <Check light />
              <p>Vous conservez la maîtrise de vos décisions commerciales et contractuelles.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── RÉPARTITION DES RÔLES ───────── */}
      <section className="py-20 sm:py-28">
        <div className={container}>
          <h2 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
            Ce que vous gardez, ce que nous prenons en charge.
          </h2>
          <p className="mt-6 max-w-3xl text-lg text-[#071A31]/85">
            L&apos;externalisation de la gestion d&apos;affaires ne vous dessaisit pas de votre entreprise :
            elle décharge votre quotidien des tâches répétitives et chronophages.
          </p>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#071A31]/15 bg-white p-8">
              <h3 className="text-2xl font-bold">Vous conservez</h3>
              <ul className="mt-6 space-y-3 text-lg text-[#071A31]/85">
                {[
                  <>La <strong>maîtrise de vos décisions</strong> commerciales et contractuelles</>,
                  <>La <strong>relation stratégique</strong> avec vos clients</>,
                  <>La <strong>validation finale</strong> des offres et des budgets</>,
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="darkbg rounded-xl p-8 text-[#FCFBF8]">
              <h3 className="text-2xl font-bold">ELVARRA prend en charge</h3>
              <ul className="mt-6 space-y-3 text-lg text-[#FCFBF8]/90">
                {[
                  <>La <strong>qualification des demandes</strong> et les relevés techniques</>,
                  <>Le <strong>chiffrage</strong> et la préparation des <strong>devis</strong></>,
                  <>La préparation des affaires et le <strong>suivi de la rentabilité</strong></>,
                  <>Le <strong>reporting</strong> commercial et opérationnel</>,
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Check light />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── QUESTIONS FRÉQUENTES ───────── */}
      <section className="border-t border-[#071A31]/10 bg-white py-20 sm:py-28">
        <div className={container}>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Questions fréquentes</h2>
          <div className="mt-10">
            <FaqList
              items={[
                {
                  question: "Qu'est-ce qu'un chargé d'affaires BTP externalisé ?",
                  answer: (
                    <p>
                      C&apos;est un professionnel qui assure, <strong>à temps partagé</strong>, la
                      gestion commerciale et le suivi de vos affaires : demandes clients, devis,
                      préparation des travaux et suivi économique. Vous bénéficiez de cette
                      compétence sans <strong>recruter à temps plein</strong>.
                    </p>
                  ),
                },
                {
                  question: "Pouvez-vous chiffrer et préparer mes devis ?",
                  answer: (
                    <p>
                      Oui : relevés techniques, <strong>chiffrage</strong> et préparation des offres
                      commerciales font partie de nos missions. Les offres restent soumises à votre
                      validation avant envoi.
                    </p>
                  ),
                },
                {
                  question: "Assurez-vous le suivi de la rentabilité de mes affaires ?",
                  answer: (
                    <p>
                      Oui. Nous suivons les <strong>budgets</strong>, les{" "}
                      <strong>travaux supplémentaires</strong> et la{" "}
                      <strong>rentabilité</strong>, et nous préparons les éléments de facturation.
                      Un reporting commercial et opérationnel vous est remis.
                    </p>
                  ),
                },
                {
                  question: "Quel est le tarif d'une mission ?",
                  answer: (
                    <p>
                      Les missions démarrent <strong>à partir de 550 € HT par semaine</strong>, pour
                      une journée d&apos;intervention hebdomadaire dans le cadre d&apos;une mission récurrente.
                      La proposition définitive est établie selon le périmètre. Détails sur la page{" "}
                      <Link
                        href="/fonctionnement-tarifs"
                        className="font-semibold underline underline-offset-4"
                      >
                        fonctionnement et tarifs
                      </Link>
                      .
                    </p>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* ───────── APPEL À L'ACTION ───────── */}
      <section className="px-6 py-20 text-center sm:py-24 darkbg">
      <div className="mx-auto max-w-3xl">
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-md clearbg px-8 py-4 text-lg font-semibold darktxt transition hover:bg-[#0d2a4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]"
          >
            Externaliser ma gestion d&apos;affaires
          </Link>
        </div>
      </section>
    </div>
  );
}