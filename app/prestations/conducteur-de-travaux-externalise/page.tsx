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
    title: "Préparation des opérations",
    icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z",
    items: [
      "Analyse des dossiers techniques et commerciaux",
      "Identification des contraintes du chantier",
      "Organisation des interventions",
      "Préparation et actualisation des plannings",
      "Anticipation des besoins humains et matériels",
    ],
  },
  {
    title: "Pilotage et coordination",
    icon: "M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 11a4 4 0 100-8 4 4 0 000 8zM21 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
    items: [
      "Coordination des différents corps d'état",
      "Suivi des plannings et de l'avancement",
      "Participation aux réunions de chantier",
      "Identification des écarts et difficultés",
      "Suivi des approvisionnements",
      "Coordination avec les interlocuteurs désignés",
    ],
  },
  {
    title: "Suivi administratif et économique",
    icon: "M3 3v18h18M7 15l4-4 3 3 5-6",
    items: [
      "Suivi des budgets d'affaires",
      "Suivi des modifications et avenants",
      "Suivi des jalons d'avancement",
      "Préparation des éléments nécessaires à la facturation",
      "Tableaux de bord et reporting",
    ],
  },
  {
    title: "Achèvement des opérations",
    icon: "M12 22a10 10 0 100-20 10 10 0 000 20zM8 12l3 3 5-6",
    items: [
      "Assistance à la préparation des réceptions",
      "Suivi des réserves",
      "Centralisation des documents de fin de chantier",
    ],
  },
];

const benefices = [
  "Mieux anticiper les difficultés",
  "Améliorer la circulation des informations",
  "Disposer d'une vision structurée de l'avancement de vos opérations",
];

export default function ConducteurDeTravauxExternalisePage() {
  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── HERO ───────── */}
      <section className="darkbg relative overflow-hidden rounded-b-2xl text-[#FCFBF8] shadow-2xl lg:mx-8 lg:rounded-t-2xl">
        <div className="relative z-10 mx-auto flex min-h-[460px] max-w-4xl flex-col items-center justify-center gap-6 px-6 py-20 text-center">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight drop-shadow-[0_0_20px_rgba(0,0,0,0.6)] sm:text-5xl lg:text-6xl">
            Conducteur de travaux externalisé en Île-de-France
          </h1>
          <p className="max-w-3xl text-lg text-[#FCFBF8]/90 sm:text-xl">
            Pilotez vos opérations avec davantage de visibilité, de méthode et d&apos;organisation.
          </p>
          <Link href="/contact" className={`${btnPrimaryOnDark} mt-4`}>
            Externaliser ma conduite de travaux
          </Link>
        </div>
      </section>

      {/* ───────── LE RÔLE CENTRAL ───────── */}
      <section className="py-20 sm:py-28">
        <div className={container}>
          <div className="relative overflow-hidden rounded-xl border border-[#071A31]/15 bg-white p-8 sm:p-12">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-2 -top-6 select-none text-[9rem] font-black leading-none text-[#071A31]/[0.06]"
            >
              ”
            </span>
            <p className="relative text-sm font-semibold uppercase tracking-widest text-[#071A31]/60">
              Un rôle central
            </p>
            <h2 className="relative mt-4 max-w-4xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Le conducteur de travaux fait la différence entre une opération subie et une
              opération maîtrisée.
            </h2>
            <p className="relative mt-6 max-w-4xl text-lg text-[#071A31]/85">
              Le <strong>conducteur de travaux</strong> joue un rôle central dans la réussite d&apos;une
              opération : préparation, planification, coordination, suivi économique et anticipation
              des difficultés. Lorsque cette fonction est insuffisamment tenue, les retards, les
              dépassements de budget et les tensions entre intervenants apparaissent rapidement.
            </p>
          </div>

          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["Préparer", "Analyse des dossiers, contraintes du chantier et organisation des interventions."],
              ["Planifier", "Plannings construits, actualisés et partagés avec les intervenants."],
              ["Coordonner", "Mise en cohérence des corps d'état et des interlocuteurs désignés."],
              ["Suivre l'économie", "Budgets d'affaires, avenants, jalons d'avancement et facturation."],
              ["Anticiper", "Identification des écarts avant qu'ils ne deviennent des blocages."],
            ].map(([title, text], i) => (
              <li key={title} className="rounded-xl border border-[#071A31]/15 bg-white p-5">
                <span className="text-2xl font-black leading-none text-[#071A31]/25">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-[#071A31]/80">{text}</p>
              </li>
            ))}
          </ol>

          {/* Trait de liaison */}
          <div aria-hidden="true" className="mx-auto h-12 w-px bg-[#071A31]/30" />

          <div className="darkbg mx-auto max-w-4xl rounded-xl px-8 py-10 text-[#FCFBF8] sm:px-14 sm:py-12">
            <p className="text-xl leading-relaxed sm:text-2xl">
              <strong className="font-bold">ELVARRA</strong> permet aux entreprises du bâtiment
              d&apos;<strong className="font-bold">externaliser tout ou partie de cette fonction</strong>,
              selon leur organisation et leur charge de travail.
            </p>
            <p className="mt-6 border-t border-[#FCFBF8]/20 pt-6 text-lg text-[#FCFBF8]/85">
              Notre intervention constitue une <strong>alternative</strong> ou un{" "}
              <strong>complément au recrutement</strong> d&apos;un conducteur de travaux salarié.
            </p>
          </div>
        </div>
      </section>

      {/* ───────── MISSIONS ───────── */}
      <section className="border-y border-[#071A31]/10 bg-white py-20 sm:py-28">
        <div className={container}>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Nos domaines d&apos;intervention</h2>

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

      {/* ───────── BÉNÉFICES ───────── */}
      <section className="darkbg py-20 text-[#FCFBF8] sm:py-24">
        <div className={`${container} grid gap-12 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Les bénéfices pour votre entreprise
            </h2>
            <p className="mt-8 border-t border-[#FCFBF8]/20 pt-8 text-lg text-[#FCFBF8]/85">
              La fréquence des interventions et les livrables sont définis contractuellement.
            </p>
          </div>

          <ul className="space-y-4">
            {benefices.map((b) => (
              <li
                key={b}
                className="flex items-start gap-3 rounded-lg border border-[#FCFBF8]/20 bg-[#FCFBF8]/5 p-5 text-lg"
              >
                <Check light />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── COMPARATIF ───────── */}
      <section className="py-20 sm:py-28">
        <div className={container}>
          <h2 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
            Recruter ou externaliser votre conduite de travaux ?
          </h2>
          <p className="mt-6 max-w-3xl text-lg text-[#071A31]/85">
            Les deux approches répondent à des situations différentes. Le bon choix dépend de la
            régularité de votre charge de travail et de votre capacité à attendre un recrutement.
          </p>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#071A31]/15 bg-white p-8">
              <h3 className="text-2xl font-bold">Conducteur de travaux salarié</h3>
              <ul className="mt-6 space-y-3 text-lg text-[#071A31]/85">
                {[
                  "Présence à temps plein dans l'entreprise",
                  "Engagement financier durable",
                  "Délai de recrutement à prévoir",
                  "Adapté à une charge de travail stable et soutenue",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-sm bg-[#071A31]/40" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="darkbg rounded-xl p-8 text-[#FCFBF8]">
              <h3 className="text-2xl font-bold">Conducteur de travaux externalisé</h3>
              <ul className="mt-6 space-y-3 text-lg text-[#FCFBF8]/90">
                {[
                  <>Intervention à <strong>temps partagé</strong>, à partir d&apos;une journée par semaine</>,
                  <><strong>Mobilisation rapide</strong> selon disponibilité</>,
                  <><strong>Budget défini à l&apos;avance</strong> et durée adaptée à votre besoin</>,
                  <>Adapté à un <strong>pic d&apos;activité</strong>, à un remplacement ou à un besoin ponctuel</>,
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
                  question: "Un conducteur de travaux externalisé peut-il remplacer un salarié ?",
                  answer: (
                    <p>
                      Il peut <strong>remplacer temporairement</strong> un collaborateur, compléter
                      votre équipe en période de forte activité ou répondre à un besoin qui ne
                      justifie pas un poste à temps plein. Il ne se substitue pas à une{" "}
                      <strong>présence permanente</strong> lorsque celle-ci est nécessaire.
                    </p>
                  ),
                },
                {
                  question: "Quels livrables recevrai-je ?",
                  answer: (
                    <p>
                      <strong>Plannings actualisés</strong>, <strong>tableaux de bord</strong> et{" "}
                      <strong>reporting</strong> sur l&apos;avancement et les budgets. La fréquence des
                      interventions et les livrables sont définis contractuellement.
                    </p>
                  ),
                },
                {
                  question: "Intervenez-vous sur tout type d'opération ?",
                  answer: (
                    <p>
                      Nous accompagnons les <strong>entreprises du bâtiment</strong> à Paris et en
                      Île-de-France. Le périmètre de la mission est précisé lors de l&apos;échange
                      initial.
                    </p>
                  ),
                },
                {
                  question: "Comment démarre une mission ?",
                  answer: (
                    <p>
                      Par un <strong>échange initial</strong> sur votre organisation et vos
                      opérations, suivi d&apos;une proposition précisant les prestations, la durée et les
                      honoraires. Vous pouvez{" "}
                      <Link href="/contact" className="font-semibold underline underline-offset-4">
                        nous contacter
                      </Link>{" "}
                      pour en discuter.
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
            Externaliser ma conduite de travaux
          </Link>
        </div>
      </section>
    </div>
  );
}