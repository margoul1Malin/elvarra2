import Link from "next/link";

import JsonLd from "@/components/json-ld";
import { SITE_URL, graph, breadcrumb, page } from "@/lib/seo";

const container = "mx-auto w-full max-w-6xl px-6";

const btnOnDark =
  "inline-flex items-center justify-center rounded-md bg-[#FCFBF8] px-8 py-4 text-lg font-semibold text-[#071A31] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";
const btnOutlineOnLight =
  "inline-flex items-center justify-center rounded-md border border-[#071A31]/30 px-6 py-3 text-base font-semibold text-[#071A31] transition hover:border-[#071A31] hover:bg-[#071A31]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]";

const TITLE = "Prestations de pilotage et conduite de travaux externalisés";
const DESCRIPTION =
  "Chef de chantier, conducteur de travaux et chargé d'affaires externalisés : un renfort opérationnel à temps partagé pour les entreprises du bâtiment.";

const prestations = [
  {
    title: "Chef de chantier externalisé",
    text: "Renforcez le suivi de vos chantiers, la coordination de vos équipes et le contrôle de l'avancement des travaux.",
    href: "/prestations/chef-de-chantier-externalise",
  },
  {
    title: "Conducteur de travaux externalisé",
    text: "Bénéficiez d'un accompagnement dans la préparation, l'organisation, la coordination et le suivi technique, administratif et économique de vos opérations.",
    href: "/prestations/conducteur-de-travaux-externalise",
  },
  {
    title: "Chargé d'affaires externalisé",
    text: "Développez votre activité, améliorez le traitement de vos demandes clients et structurez le suivi commercial et financier de vos affaires.",
    href: "/prestations/charge-d-affaires-externalise",
  },
];

export default function PrestationsPage() {
  return (
    <div className="clearbg text-[#071A31]">
      <JsonLd
        data={graph(
          page("CollectionPage", { name: TITLE, description: DESCRIPTION, path: "/prestations" }),
          {
            "@type": "ItemList",
            itemListElement: prestations.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.title,
              url: `${SITE_URL}${p.href}`,
            })),
          },
          breadcrumb({ name: "Prestations", path: "/prestations" })
        )}
      />

      {/* ───────── HERO ───────── */}
      <section className="darkbg text-[#FCFBF8] lg:mx-8 lg:rounded-b-2xl">
        <div className={`${container} py-16 sm:py-24`}>
          <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Les compétences dont votre entreprise a besoin.
          </h1>
          <p className="mt-6 max-w-3xl text-lg text-[#FCFBF8]/85 sm:text-xl">
            Un renfort opérationnel expérimenté, à temps partagé, pour répondre à vos besoins
            immédiats sans nécessairement recruter à temps plein.
          </p>
        </div>
      </section>

      {/* ───────── PRESTATIONS ───────── */}
      <section className="py-20 sm:py-28">
        <div className={container}>
          <h2 className="sr-only">Nos prestations</h2>
          <ul className="grid gap-6 md:grid-cols-3">
            {prestations.map((p) => (
              <li key={p.href}>
                <article className="flex h-full flex-col rounded-xl border border-[#071A31]/15 border-t-8 border-l-8  border-l-[#071A31] border-t-[#071A31] bg-white p-8">
                  <h3 className="text-xl font-bold leading-snug">{p.title}</h3>
                  <p className="mt-4 flex-1 text-[#071A31]/80">{p.text}</p>
                  <Link href={p.href} className={`${btnOutlineOnLight} mt-8 self-start`}>
                    Découvrir la prestation
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── TARIFS ───────── */}
      <section className="border-y border-[#071A31]/10 bg-white py-16 sm:py-20">
        <div className={`${container} flex flex-col items-start justify-between gap-6 md:flex-row md:items-center`}>
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold sm:text-3xl">À partir de 550 € HT par semaine</h2>
            <p className="mt-3 text-lg text-[#071A31]/80">
              Tarif correspondant à une journée d&apos;intervention hebdomadaire dans le cadre d&apos;une
              mission récurrente. Proposition définitive établie selon le périmètre de la
              prestation.
            </p>
          </div>
          <Link href="/fonctionnement-tarifs" className={`${btnOutlineOnLight} shrink-0`}>
            Découvrir nos modalités d&apos;intervention
          </Link>
        </div>
      </section>

      {/* ───────── APPEL À L'ACTION ───────── */}
      <section className="darkbg px-6 py-20 text-center text-[#FCFBF8] sm:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="text-2xl font-bold leading-snug sm:text-3xl">
            Échangeons sur vos besoins et identifions ensemble la solution d&apos;intervention adaptée à
            votre entreprise.
          </p>
          <Link href="/contact" className={`${btnOnDark} mt-8`}>
            Planifier un premier échange
          </Link>
        </div>
      </section>
    </div>
  );
}