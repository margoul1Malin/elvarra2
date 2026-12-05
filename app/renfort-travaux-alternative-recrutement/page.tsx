import Link from "next/link";

import ContactForm from "@/components/contact-form";

const container = "mx-auto w-full max-w-6xl px-6";

const btnPrimaryOnDark =
  "inline-flex items-center justify-center rounded-md bg-[#FCFBF8] px-6 py-3 text-base font-semibold text-[#071A31] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";
const btnPrimaryOnLight =
  "inline-flex items-center justify-center rounded-md bg-[#071A31] px-6 py-3 text-base font-semibold text-[#FCFBF8] transition hover:bg-[#0d2a4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]";
const btnSecondaryOnLight =
  "inline-flex items-center justify-center rounded-md border border-[#071A31]/30 px-6 py-3 text-base font-semibold text-[#071A31] transition hover:border-[#071A31] hover:bg-[#071A31]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]";

const comparatif = [
  {
    critere: "Disponibilité",
    recrutement: "Selon le processus de recrutement",
    elvarra: "Selon les disponibilités d'intervention",
  },
  {
    critere: "Temps de travail",
    recrutement: "Selon le contrat de travail",
    elvarra: "Volume défini selon le besoin",
  },
  {
    critere: "Durée",
    recrutement: "Selon le contrat",
    elvarra: "Missions définies de 3 à 6 mois, renouvelables",
  },
  {
    critere: "Budget",
    recrutement: "Rémunération et charges employeur",
    elvarra: "Honoraires de prestation",
  },
  {
    critere: "Organisation",
    recrutement: "Management d'un collaborateur",
    elvarra: "Mission externalisée avec périmètre défini",
  },
];

const situations = [
  {
    title: "Vous êtes en cours de recrutement",
    text: "Disposez d'un renfort opérationnel pendant votre recherche.",
    reponse:
      "Un intervenant expérimenté prend en charge le suivi de vos affaires dès maintenant, pour que vos chantiers n'attendent pas l'arrivée du futur collaborateur.",
    href: "/prestations/conducteur-de-travaux-externalise",
    cta: "Conducteur de travaux externalisé",
  },
  {
    title: "Votre carnet de commandes augmente",
    text: "Adaptez votre capacité de pilotage à votre charge de travail.",
    reponse:
      "Renforcez le suivi de vos chantiers en période de forte activité, avec une présence planifiée et un volume d'intervention ajustable.",
    href: "/prestations/chef-de-chantier-externalise",
    cta: "Chef de chantier externalisé",
  },
  {
    title: "Vous ne souhaitez pas recruter à temps plein",
    text: "Bénéficiez de compétences à temps partagé.",
    reponse:
      "Une intervention à partir d'une journée par semaine, sur des missions de 3 à 6 mois renouvelables, avec un budget connu à l'avance.",
    href: "/fonctionnement-tarifs",
    cta: "Fonctionnement et tarifs",
  },
  {
    title: "Vous souhaitez réduire votre charge opérationnelle",
    text: "Externalisez certaines missions pour vous concentrer sur le développement de votre entreprise.",
    reponse:
      "Déléguez le traitement des demandes clients, le chiffrage et le suivi de vos affaires, tout en gardant la main sur vos décisions.",
    href: "/prestations/charge-d-affaires-externalise",
    cta: "Chargé d'affaires externalisé",
  },
];

export default function RenfortAlternativeRecrutementPage() {
  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── HERO (fond clair, titre à gauche) ───────── */}
      <section className="mx-auto w-full max-w-6xl px-6 pb-20 pt-16 sm:pb-28 sm:pt-24">
        <h1 className="max-w-5xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
          Vous recherchez un conducteur de travaux ou un chargé d&apos;affaires ?
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <p className="border-l-4 border-[#071A31] pl-6 text-xl text-[#071A31]/85 sm:text-2xl">
            Découvrez une alternative flexible au recrutement traditionnel.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row lg:justify-end">
            <a href="#formulaire" className={btnPrimaryOnLight}>
              Échanger sur mon recrutement
            </a>
            <a href="#comparatif" className={btnSecondaryOnLight}>
              Comparer les deux options
            </a>
          </div>
        </div>
      </section>

      {/* ───────── SECTION 1 : BESOIN OPÉRATIONNEL ───────── */}
      <section className="darkbg py-20 text-[#FCFBF8] sm:py-24">
        <div className={`${container} grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20`}>
          <div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Répondez à votre besoin opérationnel sans attendre
            </h2>
            <a href="#formulaire" className={`${btnPrimaryOnDark} mt-8`}>
              Échanger sur mon recrutement
            </a>
          </div>

          <div className="divide-y divide-[#FCFBF8]/20 text-lg text-[#FCFBF8]/90 sm:text-xl">
            <p className="pb-6">
              Vos chantiers avancent et votre entreprise ne peut pas toujours attendre plusieurs
              semaines ou plusieurs mois pour trouver le bon collaborateur.
            </p>
            <p className="py-6">
              ELVARRA propose des prestations externalisées en conduite de travaux, suivi de
              chantier et gestion d&apos;affaires pour renforcer votre organisation selon vos besoins.
            </p>
            <p className="pt-6">
              Vous pouvez faire appel à ELVARRA pendant votre recrutement ou choisir d&apos;externaliser
              durablement une partie de vos fonctions opérationnelles.
            </p>
          </div>
        </div>
      </section>

      {/* ───────── SECTION 2 : COMPARATIF ───────── */}
      <section id="comparatif" className="scroll-mt-8 py-20 sm:py-28">
        <div className={container}>
          <h2 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
            Recrutement ou externalisation ?
          </h2>

          <div className="mt-12 overflow-x-auto rounded-xl border border-[#071A31]/20 bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left text-base sm:text-lg">
              <caption className="sr-only">
                Comparatif entre le recrutement d&apos;un salarié et une prestation ELVARRA
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="w-1/5 border-b border-[#071A31]/20 p-5 font-semibold text-[#071A31]/70">
                    Critère
                  </th>
                  <th scope="col" className="border-b border-[#071A31]/20 p-5 font-bold">
                    Recrutement salarié
                  </th>
                  <th scope="col" className="darkbg p-5 font-bold text-[#FCFBF8]">
                    Prestation ELVARRA
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparatif.map((row, i) => {
                  const last = i === comparatif.length - 1;
                  return (
                    <tr key={row.critere}>
                      <th
                        scope="row"
                        className={`p-5 font-bold ${last ? "" : "border-b border-[#071A31]/10"}`}
                      >
                        {row.critere}
                      </th>
                      <td className={`p-5 text-[#071A31]/85 ${last ? "" : "border-b border-[#071A31]/10"}`}>
                        {row.recrutement}
                      </td>
                      <td
                        className={`bg-[#071A31]/[0.05] p-5 font-medium ${
                          last ? "" : "border-b border-[#071A31]/10"
                        }`}
                      >
                        {row.elvarra}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="mt-8 max-w-3xl text-lg text-[#071A31]/85 sm:text-xl">
            L&apos;externalisation est particulièrement pertinente lorsque le besoin est temporaire,
            évolutif ou ne justifie pas un poste à temps plein.
          </p>
        </div>
      </section>

      {/* ───────── SECTION 3 : SITUATIONS ───────── */}
      <section className="border-y border-[#071A31]/10 bg-white py-20 sm:py-28">
        <div className={container}>
          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-end lg:gap-16">
            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Une solution pour chaque situation
            </h2>
            <p className="text-lg text-[#071A31]/85 sm:text-xl">
              Que votre besoin soit <strong>temporaire</strong>, <strong>évolutif</strong> ou
              durable, ELVARRA adapte son <strong>intervention</strong> à la réalité de votre
              entreprise.
            </p>
          </div>

          <ul className="mt-12 grid gap-6 md:grid-cols-2">
            {situations.map((s, i) => (
              <li
                key={s.title}
                className="darkbg flex min-w-0 flex-col rounded-xl border border-[#FCFBF8]/15 p-8 shadow-xl text-[#FCFBF8]"
              >
                <span className="text-4xl font-black leading-none text-[#FCFBF8]/20">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 text-xl font-bold leading-snug sm:text-2xl">{s.title}</h3>
                <p className="mt-3 text-lg font-medium text-[#FCFBF8]/85">{s.text}</p>

                <div className="mt-6 flex-1 border-l-4 border-[#FCFBF8] pl-5">
                  <p className="text-sm font-semibold uppercase tracking-wide text-[#FCFBF8]/60">
                    Notre réponse
                  </p>
                  <p className="mt-2 text-[#FCFBF8]/85">{s.reponse}</p>
                </div>

                <Link
                  href={s.href}
                  className="mt-6 self-start font-semibold underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]"
                >
                  {s.cta} →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── SECTION 4 : OFFRE ───────── */}
      <section className="darkbg py-20 text-[#FCFBF8] sm:py-24">
        <div className={container}>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Une offre accessible</h2>

          <div className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-0 lg:divide-x lg:divide-[#FCFBF8]/20">
            <div className="lg:pr-12">
              <p className="text-5xl font-extrabold sm:text-6xl">
                550 €{" "}
                <span className="text-2xl font-semibold text-[#FCFBF8]/80">HT par semaine</span>
              </p>
              <p className="mt-4 text-lg text-[#FCFBF8]/85">
                À partir de 550 € HT par semaine pour une journée d&apos;intervention hebdomadaire.
              </p>
            </div>
            <p className="text-xl font-semibold lg:px-12">Missions de 3 à 6 mois, renouvelables.</p>
            <p className="text-xl font-semibold lg:pl-12">Facturation hebdomadaire.</p>
          </div>
        </div>
      </section>

      {/* ───────── SECTION 5 : FORMULAIRE ───────── */}
      <section id="formulaire" className="scroll-mt-8 py-20 sm:py-28">
        <div className={`${container} grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20`}>
          <div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Parlons de votre besoin de renfort.
            </h2>
            <p className="mt-6 text-lg text-[#071A31]/80">
              Vous préférez nous appeler ?{" "}
              <a href="tel:+33185099748" className="font-semibold underline underline-offset-4 hover:no-underline">
                01 85 09 97 48
              </a>
            </p>
          </div>
          <ContactForm variant="short" source="renfort-travaux-alternative-recrutement" submitLabel="Être recontacté" />
        </div>
      </section>
    </div>
  );
}