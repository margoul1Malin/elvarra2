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

const questions = [
  "Vous gérez plusieurs chantiers simultanément et ne pouvez pas être présent partout ?",
  "Vos équipes nécessitent un accompagnement complémentaire pour assurer le bon déroulement des travaux ?",
];

const missions = [
  {
    title: "Organisation et coordination",
    icon: "M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 11a4 4 0 100-8 4 4 0 000 8zM21 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
    items: [
      "Préparation des interventions",
      "Coordination des équipes et des corps d'état",
      "Suivi des besoins opérationnels",
      "Identification des points de blocage",
    ],
  },
  {
    title: "Suivi de chantier",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 3h6v4H9zM9 14l2 2 4-4",
    items: [
      "Visites planifiées",
      "Suivi de l'avancement des travaux",
      "Contrôles visuels et remontées des anomalies constatées",
      "Suivi des besoins en approvisionnement",
      "Participation aux réunions de chantier",
    ],
  },
  {
    title: "Reporting",
    icon: "M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h6",
    items: [
      "Comptes rendus de visite",
      "Reporting photographique",
      "Suivi des actions correctives",
      "Remontée des informations au dirigeant",
    ],
  },
];

const situations = [
  "Plusieurs chantiers nécessitent un suivi simultané",
  "Le dirigeant souhaite réduire ses déplacements",
  "Un collaborateur doit être temporairement remplacé",
  "L'entreprise traverse une période de forte activité",
  "Les équipes disposent d'une autonomie suffisante mais nécessitent un suivi complémentaire",
];

export default function ChefDeChantierExternalisePage() {
  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── HERO ───────── */}
      <section className="darkbg relative overflow-hidden rounded-b-2xl text-[#FCFBF8] shadow-2xl lg:mx-8 lg:rounded-t-2xl">

        <div className="relative z-10 mx-auto flex min-h-[460px] max-w-4xl flex-col items-center justify-center gap-6 px-6 py-20 text-center">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight drop-shadow-[0_0_20px_rgba(0,0,0,0.6)] sm:text-5xl lg:text-6xl">
            Chef de chantier externalisé en Île-de-France
          </h1>
          <p className="max-w-3xl text-lg text-[#FCFBF8]/90 sm:text-xl">
            Renforcez le suivi opérationnel de vos chantiers sans nécessairement recruter un
            collaborateur supplémentaire.
          </p>
          <Link href="/contact" className={`${btnPrimaryOnDark} mt-4`}>
            Évaluer mon besoin de suivi de chantier
          </Link>
        </div>
      </section>

      {/* ───────── LE CONSTAT ───────── */}
      <section className="py-20 sm:py-28">
        <div className={container}>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-start lg:gap-16">
            <div className="lg:sticky lg:top-28">
              <p className="text-sm font-semibold uppercase tracking-widest text-[#071A31]/60">
                Le constat
              </p>
              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Un chantier bien suivi reste dans ses délais et dans son budget.
              </h2>
              <p className="mt-6 text-lg text-[#071A31]/85">
                Lorsque plusieurs chantiers avancent en parallèle, le dirigeant ne peut pas être
                présent partout. Les visites s'espacent, les petits écarts s'accumulent et les
                difficultés ne sont découvertes que lorsqu'elles coûtent déjà du temps et de
                l'argent.
              </p>
              <p className="mt-4 text-lg text-[#071A31]/85">
                Un <strong>chef de chantier externalisé</strong> apporte une{" "}
                <strong>présence régulière et structurée</strong> sur vos opérations : il contrôle
                l'avancement, coordonne les intervenants et vous remonte l'information utile, sans
                que vous ayez à <strong>recruter un collaborateur supplémentaire</strong>.
              </p>
            </div>

            <ol className="space-y-4">
              {[
                "Vous gérez plusieurs chantiers simultanément et ne pouvez pas être présent partout ?",
                "Vos équipes nécessitent un accompagnement complémentaire pour assurer le bon déroulement des travaux ?",
                "Les anomalies sont-elles découvertes trop tard, à la réception plutôt qu'en cours de travaux ?",
                "Manquez-vous de comptes rendus et de photos de chantier pour arbitrer rapidement ?",
              ].map((q, i) => (
                <li
                  key={q}
                  className="flex gap-5 rounded-xl border border-[#071A31]/15 bg-white p-6 sm:p-7"
                >
                  <span
                    aria-hidden="true"
                    className="text-3xl font-black leading-none text-[#071A31]/25"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="min-w-0 text-lg font-semibold leading-snug sm:text-xl">{q}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ───────── CE QUE VOUS OBTENEZ ───────── */}
      <section className="darkbg py-20 text-[#FCFBF8] sm:py-24">
        <div className={container}>
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Un suivi de terrain organisé, documenté et orienté résultats.
            </h2>
            <p className="mt-6 text-lg text-[#FCFBF8]/85">
              <strong className="font-bold">ELVARRA</strong> intervient auprès des entreprises du
              bâtiment pour organiser le <strong>suivi opérationnel de leurs chantiers</strong> et
              faciliter la <strong>coordination des intervenants</strong>.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Une présence planifiée",
                text: (
                  <>
                    Des <strong>visites de chantier planifiées</strong> à la fréquence que vous
                    choisissez, à partir d'une journée par semaine, selon la complexité de vos
                    opérations.
                  </>
                ),
              },
              {
                title: "Une visibilité immédiate",
                text: (
                  <>
                    <strong>Comptes rendus de visite</strong> et{" "}
                    <strong>reporting photographique</strong> : vous savez où en sont vos chantiers
                    sans avoir à vous déplacer.
                  </>
                ),
              },
              {
                title: "Une réactivité accrue",
                text: (
                  <>
                    Les <strong>points de blocage</strong> et les <strong>anomalies</strong> sont
                    identifiés tôt, suivis jusqu'à leur correction et remontés au dirigeant.
                  </>
                ),
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-xl border border-[#FCFBF8]/20 bg-[#FCFBF8]/5 p-7"
              >
                <h3 className="text-xl font-bold">{card.title}</h3>
                <p className="mt-3 text-[#FCFBF8]/85">{card.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── NOS MISSIONS ───────── */}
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

      {/* ───────── SITUATIONS ───────── */}
      <section className="darkbg py-20 text-[#FCFBF8] sm:py-24">
        <div className={`${container} grid gap-12 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Dans quelles situations intervenir ?
            </h2>
            <div className="mt-8 space-y-4 border-t border-[#FCFBF8]/20 pt-8 text-lg text-[#FCFBF8]/85">
              <p>
                Les missions sont définies selon la complexité des chantiers, la fréquence des
                visites et les responsabilités confiées.
              </p>
              <p>
                Les besoins nécessitant une présence permanente font l'objet d'une étude spécifique.
              </p>
            </div>
          </div>

          <ul className="space-y-4">
            {situations.map((s) => (
              <li
                key={s}
                className="flex items-start gap-3 rounded-lg border border-[#FCFBF8]/20 bg-[#FCFBF8]/5 p-5 text-lg"
              >
                <Check light />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── CYCLE DE SUIVI ───────── */}
      <section className="py-20 sm:py-28">
        <div className={container}>
          <h2 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
            Un suivi de chantier en quatre temps.
          </h2>
          <p className="mt-6 max-w-3xl text-lg text-[#071A31]/85">
            Chaque mission suit la même méthode, adaptée à la taille de vos chantiers et à la
            fréquence de visite retenue.
          </p>

          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Préparer",
                text: (
                  <>
                    Cadrage du chantier, identification des <strong>intervenants</strong> et des{" "}
                    <strong>points de vigilance</strong> avant la première visite.
                  </>
                ),
              },
              {
                title: "Visiter",
                text: (
                  <>
                    Visites planifiées, <strong>contrôle de l'avancement</strong> et des
                    réalisations constatées sur place.
                  </>
                ),
              },
              {
                title: "Rendre compte",
                text: (
                  <>
                    <strong>Compte rendu</strong> et photographies, puis remontée des informations
                    au dirigeant.
                  </>
                ),
              },
              {
                title: "Corriger",
                text: (
                  <>
                    Suivi des <strong>actions correctives</strong> jusqu'à la levée des anomalies
                    constatées.
                  </>
                ),
              },
            ].map((step, i) => (
              <li
                key={step.title}
                className="relative rounded-xl border border-[#071A31]/15 bg-white p-6"
              >
                <span className="darkbg flex h-10 w-10 items-center justify-center rounded-full text-base font-bold text-[#FCFBF8]">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                <p className="mt-2 text-[#071A31]/85">{step.text}</p>
              </li>
            ))}
          </ol>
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
                  question:
                    "Quelle différence entre un chef de chantier externalisé et un salarié ?",
                  answer: (
                    <p>
                      Un salarié est présent en continu et engage l'entreprise dans la durée. Un{" "}
                      <strong>chef de chantier externalisé</strong> intervient à{" "}
                      <strong>temps partagé</strong>, selon un calendrier défini : vous ne payez que
                      le temps de mission, ce qui convient lorsque votre charge varie.
                    </p>
                  ),
                },
                {
                  question: "À quelle fréquence intervenez-vous ?",
                  answer: (
                    <p>
                      À partir d'<strong>une journée par semaine</strong>, pour des missions de{" "}
                      <strong>3 à 6 mois</strong>, renouvelables. La fréquence des visites et les
                      livrables sont fixés avant le démarrage.
                    </p>
                  ),
                },
                {
                  question: "Où intervenez-vous ?",
                  answer: (
                    <p>
                      Nous intervenons à <strong>Paris et en Île-de-France</strong>. Le périmètre
                      géographique est précisé lors de la définition de la mission.
                    </p>
                  ),
                },
                {
                  question: "Qui garde la main sur les décisions ?",
                  answer: (
                    <p>
                      Vous. Le chef de chantier externalisé observe, coordonne et rend compte ; les{" "}
                      <strong>décisions techniques, commerciales et contractuelles</strong> restent
                      celles du dirigeant.
                    </p>
                  ),
                },
                {
                  question: "Et si mon chantier nécessite une présence permanente ?",
                  answer: (
                    <p>
                      Les besoins nécessitant une <strong>présence permanente</strong> font l'objet
                      d'une étude spécifique.{" "}
                      <Link href="/contact" className="font-semibold underline underline-offset-4">
                        Parlons-en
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
            Évaluer mon besoin de suivi de chantier
          </Link>
        </div>
      </section>
    </div>
  );
}