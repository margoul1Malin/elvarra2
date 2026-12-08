import Link from "next/link";

const container = "mx-auto w-full max-w-6xl px-6";

const btnOnLight =
  "inline-flex items-center justify-center rounded-md bg-[#071A31] px-8 py-4 text-lg font-semibold text-[#FCFBF8] transition hover:bg-[#0d2a4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]";

const domaines = [
  {
    id: "etudes",
    title: "Études et économie de la construction",
    items: [
      "Analyse des besoins",
      "Estimations budgétaires",
      "Études de prix",
      "Analyse des prestations",
      "Assistance à la préparation des dossiers de consultation",
    ],
  },
  {
    id: "conseil",
    title: "Conseil et assistance technique",
    items: [
      "Analyse des contraintes opérationnelles",
      "Organisation et préparation des opérations",
      "Analyse technique et économique des offres",
      "Assistance au suivi des projets",
    ],
  },
  {
    id: "amo",
    title: "Assistance à maîtrise d'ouvrage",
    items: [
      "Assistance à la définition des besoins du maître d'ouvrage",
      "Assistance à la consultation des intervenants",
      "Suivi des objectifs et jalons de l'opération",
      "Assistance au suivi administratif et économique",
      "Reporting et aide à la décision",
      "Assistance à la réception",
    ],
  },
];

function Items({ items, light = false }: { items: string[]; light?: boolean }) {
  return (
    <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <li
          key={item}
          className={`flex items-start gap-3 border-b pb-4 text-lg ${
            light ? "border-[#FCFBF8]/20 text-[#FCFBF8]/90" : "border-[#071A31]/10 text-[#071A31]/85"
          }`}
        >
          <span
            aria-hidden="true"
            className={`mt-2.5 h-2 w-2 shrink-0 rounded-sm ${light ? "bg-[#FCFBF8]" : "bg-[#071A31]"}`}
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function EtudesConseilAmoPage() {
  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── HERO : titre + index des trois domaines ───────── */}
      <section className="darkbg text-[#FCFBF8] lg:mx-8 lg:rounded-b-2xl">
        <div className={`${container} pb-4 pt-16 sm:pt-24`}>
          <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Études, conseil et assistance à maîtrise d&apos;ouvrage dans le bâtiment.
          </h1>

          <nav aria-label="Domaines d'intervention" className="mt-14 border-t border-[#FCFBF8]/30">
            <ul className="grid md:grid-cols-3 md:divide-x md:divide-[#FCFBF8]/20">
              {domaines.map((d) => (
                <li key={d.id} className="border-b border-[#FCFBF8]/20 md:border-b-0 px-6">
                  <a
                    href={`#${d.id}`}
                    className="flex items-center justify-between gap-4 py-6 text-lg font-semibold transition hover:bg-[#FCFBF8]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FCFBF8] md:px-6 md:first:pl-0"
                  >
                    <span>{d.title}</span>
                    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10 4v12M5 11l5 5 5-5" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {/* ───────── PRÉSENTATION ───────── */}
      <section className="py-20 sm:py-28">
        <div className={`${container} grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-16`}>
          <p className="text-2xl font-semibold leading-snug sm:text-3xl">
            ELVARRA accompagne les maîtres d&apos;ouvrage professionnels, les entreprises et les donneurs
            d&apos;ordre publics ou privés dans la préparation, l&apos;organisation et le suivi de leurs
            projets de travaux.
          </p>
          <p className="border-[#071A31]/30 text-lg text-[#071A31]/85 lg:border-l-4 lg:pl-8">
            Notre approche associe une connaissance opérationnelle du bâtiment à une méthodologie
            adaptée aux enjeux techniques, administratifs et économiques de chaque opération.
          </p>
        </div>
      </section>

      {/* ───────── ÉTUDES ───────── */}
      <section id="etudes" className="scroll-mt-8 border-t border-[#071A31]/10 py-16 sm:py-24">
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-16`}>
          <h2 className="self-start text-3xl font-bold leading-tight tracking-tight lg:sticky lg:top-8">
            {domaines[0].title}
          </h2>
          <Items items={domaines[0].items} />
        </div>
      </section>

      {/* ───────── CONSEIL ───────── */}
      <section id="conseil" className="scroll-mt-8 border-y border-[#071A31]/10 bg-white py-16 sm:py-24">
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-16`}>
          <h2 className="self-start text-3xl font-bold leading-tight tracking-tight lg:sticky lg:top-8">
            {domaines[1].title}
          </h2>
          <Items items={domaines[1].items} />
        </div>
      </section>

      {/* ───────── AMO ───────── */}
      <section id="amo" className="darkbg scroll-mt-8 py-16 text-[#FCFBF8] sm:py-24">
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-16`}>
          <h2 className="self-start text-3xl font-bold leading-tight tracking-tight lg:sticky lg:top-8">
            {domaines[2].title}
          </h2>

          <div>
            <Items items={domaines[2].items} light />

            <div className="mt-10 space-y-3 rounded-lg border border-[#FCFBF8]/20 bg-[#FCFBF8]/5 p-6 text-[#FCFBF8]/90">
              <p>
                Les missions d&apos;AMO sont réalisées pour le compte du maître d&apos;ouvrage, dans le
                respect de l&apos;indépendance nécessaire à cette fonction.
              </p>
              <p>
                Chaque intervention est étudiée au regard des compétences requises, des
                responsabilités contractuelles et des assurances applicables.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── APPEL À L'ACTION ───────── */}
      <section className="px-6 py-20 text-center sm:py-24">
        <Link href="/contact" className={btnOnLight}>
          Présenter mon projet
        </Link>
      </section>
    </div>
  );
}