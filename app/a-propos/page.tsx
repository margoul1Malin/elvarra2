import Link from "next/link";

const container = "mx-auto w-full max-w-6xl px-6";

const btnOnDark =
  "inline-flex items-center justify-center rounded-md bg-[#FCFBF8] px-8 py-4 text-lg font-semibold text-[#071A31] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";
const btnOnLight =
  "inline-flex items-center justify-center rounded-md bg-[#071A31] px-6 py-3 text-base font-semibold text-[#FCFBF8] transition hover:bg-[#0d2a4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]";

/**
 * Bloc fondateur : à renseigner quand les éléments sont disponibles.
 * - photo : chemin d'une image dans /public (ex. "/images/fondateur.jpg")
 * - linkedin : URL complète du profil
 * - name : prénom et nom (laisser null pour n'afficher que « Fondateur d'ELVARRA »)
 */
const founder: { name: string | null; photo: string | null; linkedin: string | null } = {
  name: null,
  photo: "/PhotoLinkedin.jpeg",
  linkedin: null,
};

const valeurs = [
  {
    title: "Expertise",
    text: "15 années de terrain : rénovation tous corps d'état, chiffrage, direction d'entreprise et gestion d'affaires.",
  },
  {
    title: "Rigueur",
    text: "Un périmètre défini, des livrables convenus à l'avance et un suivi régulier de chaque mission.",
  },
  {
    title: "Transparence",
    text: "Honoraires, durée et responsabilités précisés avant le démarrage, pour que vous sachiez toujours ce qui est fait.",
  },
  {
    title: "Engagement",
    text: "Nous intervenons comme un membre de votre organisation, avec le souci constant de vos résultats.",
  },
  {
    title: "Pragmatisme",
    text: "Des solutions adaptées à la réalité économique et opérationnelle de votre entreprise, sans complexité inutile.",
  },
];

const objectifs = [
  {
    title: "Structurer l'activité",
    text: "Clarifier les rôles, les process et le suivi des affaires pour que la croissance ne se fasse pas au détriment de la qualité.",
  },
  {
    title: "Maîtriser l'organisation",
    text: "Retrouver de la visibilité sur les chantiers, les budgets et la charge de travail, à tout moment.",
  },
  {
    title: "Conserver la flexibilité",
    text: "Mobiliser des compétences quand elles sont nécessaires, sans alourdir durablement la structure de l'entreprise.",
  },
];

const demarche = [
  {
    title: "Comprendre",
    text: "Un échange approfondi sur votre organisation, vos chantiers en cours et vos contraintes réelles.",
  },
  {
    title: "Cadrer",
    text: "Un périmètre clairement défini : prestations, volume d'intervention, responsabilités, durée et honoraires.",
  },
  {
    title: "Intervenir",
    text: "Une action concrète sur le terrain et dans la gestion de vos affaires, selon le calendrier convenu.",
  },
  {
    title: "Rendre compte",
    text: "Une communication régulière avec les interlocuteurs désignés, pour une visibilité constante sur l'avancement.",
  },
];

export default function AProposPage() {
  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── HERO : titre + chiffre clé ───────── */}
      <section className="darkbg text-[#FCFBF8] lg:mx-8 lg:rounded-b-2xl">
        <div className={`${container} grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.5fr_1fr] lg:gap-16`}>
          <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Une expertise du bâtiment au service de votre organisation.
          </h1>

          <div className="border-t border-[#FCFBF8]/30 pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
            <p className="text-7xl font-extrabold leading-none sm:text-8xl">15</p>
            <p className="mt-4 text-lg text-[#FCFBF8]/85">
              années d&apos;expérience dans la rénovation tous corps d&apos;état, la direction d&apos;entreprise
              et la gestion d&apos;affaires.
            </p>
          </div>
        </div>
      </section>

      {/* ───────── NOTRE HISTOIRE ───────── */}
      <section className="py-20 sm:py-28">
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-16`}>
          <h2 className="text-3xl font-bold leading-tight tracking-tight">Notre histoire</h2>
          <div className="max-w-3xl space-y-6 text-lg leading-relaxed text-[#071A31]/90 sm:text-xl">
            <p>
              ELVARRA est née d&apos;un constat simple : les entreprises du bâtiment ont besoin de
              compétences opérationnelles expérimentées, mais leur charge de travail ne justifie
              pas toujours le recrutement d&apos;un collaborateur supplémentaire à temps plein.
            </p>
            <p>
              Après 15 années d&apos;expérience dans la rénovation tous corps d&apos;état, la direction
              d&apos;entreprise et la gestion d&apos;affaires, son fondateur a développé une approche
              pragmatique de l&apos;externalisation.
            </p>
          </div>
        </div>
      </section>

      {/* ───────── PHRASE D'ENGAGEMENT ───────── */}
      <section className="darkbg px-6 py-16 text-center text-[#FCFBF8] sm:py-24">
        <blockquote className="mx-auto max-w-4xl text-2xl font-bold leading-snug sm:text-4xl">
          Apporter aux entreprises les compétences dont elles ont besoin, au moment où elles en ont
          besoin.
        </blockquote>
      </section>

      {/* ───────── NOTRE VISION ───────── */}
      <section className="py-20 sm:py-28">
        <div className={container}>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-16">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#071A31]/60">
                Notre vision
              </p>
              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight">
                Des entreprises du bâtiment mieux organisées, sans perdre leur agilité.
              </h2>
            </div>
            <div className="max-w-3xl space-y-6 text-lg leading-relaxed text-[#071A31]/90 sm:text-xl">
              <p>
                Notre ambition est de permettre aux <strong>entreprises du bâtiment</strong> de{" "}
                <strong>mieux structurer leur activité</strong>, de{" "}
                <strong>maîtriser leur organisation</strong> et de se développer tout en conservant
                leur <strong>flexibilité</strong>.
              </p>
              <p>
                Trop souvent, le dirigeant d&apos;une entreprise du bâtiment cumule les rôles : il
                chiffre, planifie, suit les chantiers et gère la relation client. ELVARRA l&apos;aide à
                déléguer les fonctions qui l&apos;éloignent de l&apos;essentiel, sans le contraindre à un
                recrutement qui ne correspond pas à son besoin.
              </p>
            </div>
          </div>

          <ul className="mt-14 grid gap-6 md:grid-cols-3">
            {objectifs.map((o, i) => (
              <li key={o.title} className="rounded-xl border border-[#071A31]/15 bg-white p-8">
                <span className="text-4xl font-black leading-none text-[#071A31]/20">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 text-xl font-bold">{o.title}</h3>
                <p className="mt-3 text-[#071A31]/85">{o.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── NOTRE APPROCHE ───────── */}
      <section className="darkbg py-20 text-[#FCFBF8] sm:py-24">
        <div className={container}>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-16">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#FCFBF8]/60">
                Notre approche
              </p>
              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight">
                Des interventions concrètes, adaptées à votre réalité.
              </h2>
            </div>
            <div className="max-w-3xl space-y-6 text-lg leading-relaxed text-[#FCFBF8]/90 sm:text-xl">
              <p>
                Nous privilégions des <strong>interventions concrètes</strong>, adaptées à la{" "}
                <strong>réalité opérationnelle</strong> de chaque entreprise.
              </p>
              <p>
                Chaque mission repose sur une <strong>compréhension des besoins</strong>, un{" "}
                <strong>périmètre clairement défini</strong> et une{" "}
                <strong>communication régulière</strong> avec les interlocuteurs désignés.
              </p>
            </div>
          </div>

          <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {demarche.map((d, i) => (
              <li
                key={d.title}
                className="rounded-xl border border-[#FCFBF8]/20 bg-[#FCFBF8]/5 p-7"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCFBF8] text-base font-bold text-[#071A31]">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-xl font-bold">{d.title}</h3>
                <p className="mt-3 text-[#FCFBF8]/85">{d.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── NOS VALEURS ───────── */}
      <section className="border-b border-[#071A31]/10 bg-white py-20 sm:py-24">
        <div className={container}>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Nos valeurs</h2>
          <p className="mt-6 max-w-3xl text-lg text-[#071A31]/85">
            Cinq principes guident chacune de nos interventions, du premier échange jusqu&apos;au suivi
            de la mission.
          </p>

          <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {valeurs.map((v) => (
              <li key={v.title} className="min-w-0 border-t-4 border-[#071A31] pt-6">
                <h3 className="text-2xl font-bold">{v.title}</h3>
                <p className="mt-3 text-lg text-[#071A31]/85">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── FONDATEUR ───────── */}
      <section id="fondateur" className="scroll-mt-8 py-20 sm:py-28">
        <div className={`${container} grid items-center gap-10 lg:grid-cols-[320px_1fr] lg:gap-16`}>
          {founder.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={founder.photo}
              alt={founder.name ? `Portrait de ${founder.name}` : "Portrait du fondateur d'ELVARRA"}
              className="aspect-[4/5] w-full max-w-sm rounded-xl object-cover"
            />
          ) : (
            <div
              role="img"
              aria-label="Photographie du fondateur à venir"
              className="darkbg flex aspect-[4/5] w-full max-w-sm items-center justify-center rounded-xl text-[#FCFBF8]/40"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-24 w-24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21v-1a6 6 0 016-6h4a6 6 0 016 6v1" />
              </svg>
            </div>
          )}

          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {founder.name ?? "Le fondateur d'ELVARRA"}
            </h2>
            {founder.name && <p className="mt-2 text-lg font-semibold text-[#071A31]/70">Fondateur d&apos;ELVARRA</p>}
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#071A31]/90">
              15 années d&apos;expérience dans la rénovation tous corps d&apos;état, la direction
              d&apos;entreprise, le chiffrage, la gestion d&apos;affaires et le pilotage d&apos;opérations.
            </p>

            {founder.linkedin && (
              <a
                href={founder.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={`${btnOnLight} mt-8`}
              >
                Voir son profil LinkedIn
              </a>
            )}
          </div>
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