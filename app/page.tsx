import Link from "next/link";

import { prisma } from "@/lib/prisma";
import ArticlesGrid from "@/components/articles-grid";
import Image from "next/image";

/**
 * Palette
 * - Crème : #FCFBF8 (fond des sections claires, texte sur fond bleu)
 * - Marine : #071A31 (hero, sections sombres, texte principal, boutons)
 * Les nuances (bordures, textes secondaires) sont obtenues avec l'opacité de ces deux couleurs.
 */

const HERO_IMAGE = "/elvarratest2.jpg";
const HERO_IMAGE_ALT = "Chef de chantier ELVARRA sur un chantier du bâtiment";

const btnPrimaryOnDark =
  "inline-flex items-center justify-center rounded-md bg-[#FCFBF8] px-6 py-3 text-base font-semibold text-[#071A31] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";
const btnSecondaryOnDark =
  "inline-flex items-center justify-center rounded-md border border-[#FCFBF8]/40 px-6 py-3 text-base font-semibold text-[#FCFBF8] transition hover:border-[#FCFBF8] hover:bg-[#FCFBF8]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";
const btnPrimaryOnLight =
  "inline-flex items-center justify-center rounded-md bg-[#071A31] px-6 py-3 text-base font-semibold text-[#FCFBF8] transition hover:bg-[#0d2a4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]";
const btnSecondaryOnLight =
  "inline-flex items-center justify-center rounded-md border border-[#071A31]/30 px-5 py-2.5 text-sm font-semibold text-[#071A31] transition hover:border-[#071A31] hover:bg-[#071A31]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]";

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

const reassurance = [
  "15 ans d'expérience métier",
  "À partir d'une journée par semaine",
  "Missions de 3 à 6 mois, renouvelables",
  "Paris et Île-de-France",
];

const questions = [
  "Votre carnet de commandes augmente, mais vous manquez de temps pour piloter vos opérations ?",
  "Vous recherchez un conducteur de travaux ou un chargé d'affaires sans parvenir à recruter rapidement ?",
  "Vous gérez personnellement vos devis, vos équipes, vos clients et vos chantiers ?",
  "Vous souhaitez accepter de nouveaux marchés, mais votre organisation actuelle ne vous le permet pas ?",
];

const metiers = [
  {
    title: "Chef de chantier externalisé",
    text: "Renforcez le suivi de vos chantiers, la coordination de vos équipes et le contrôle de l'avancement des travaux.",
    href: "/prestations/chef-de-chantier-externalise",
    img: "/chef2chantiertexterne.webp"
  },
  {
    title: "Conducteur de travaux externalisé",
    text: "Bénéficiez d'un accompagnement dans la préparation, l'organisation, la coordination et le suivi technique, administratif et économique de vos opérations.",
    href: "/prestations/conducteur-de-travaux-externalise",
    img: "/conducteur2travauxexterne.webp"
  },
  {
    title: "Chargé d'affaires externalisé",
    text: "Développez votre activité, améliorez le traitement de vos demandes clients et structurez le suivi commercial et financier de vos affaires.",
    href: "/prestations/charge-d-affaires-externalise",
    img: "/chargedaffaire.jpg"
  },
];

const avantages = [
  "Mobilisation rapide selon disponibilité",
  "Intervention à temps partagé",
  "Budget défini à l'avance",
  "Durée adaptée à votre besoin",
];

const benefices = [
  "Mieux organiser vos chantiers",
  "Anticiper les difficultés opérationnelles",
  "Fluidifier la coordination de vos intervenants",
  "Améliorer le suivi de vos affaires",
  "Disposer d'une meilleure visibilité sur votre activité",
  "Réduire la charge opérationnelle du dirigeant",
];

const etapes = [
  {
    title: "Échange initial",
    text: "Nous analysons votre organisation, vos chantiers en cours et vos besoins opérationnels.",
  },
  {
    title: "Définition de la mission",
    text: "Nous établissons une proposition précisant les prestations, le volume d'intervention, les responsabilités, la durée et les honoraires.",
  },
  {
    title: "Démarrage",
    text: "ELVARRA intervient selon les modalités et le calendrier convenus avec votre entreprise.",
  },
  {
    title: "Suivi et reporting",
    text: "Vous disposez d'une visibilité régulière sur les actions réalisées, les difficultés identifiées et les prochaines étapes.",
  },
];

const modalites = [
  "Intervention à partir d'une journée par semaine",
  "Missions de 3 à 6 mois, renouvelables",
  "Facturation hebdomadaire",
  "Prestations à temps partagé ou au forfait",
];

export default async function Home() {
  // Le blog reste disponible, mais en section secondaire
  const [recentArticles, categories] = await Promise.all([
    prisma.article.findMany({
      where: { isPublished: true },
      include: {
        user: { select: { username: true } },
        ratings: { select: { rating: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    prisma.category.findMany({ select: { id: true, name: true } }),
  ]);

  return (
    <div className="bg-[#FCFBF8] text-[#071A31] pt-24">
      {/* ───────── 1. HERO ───────── */}
      <section className="overflow-hidden rounded-b-2xl bg-[#071A31] text-[#FCFBF8] shadow-2xl lg:mx-8 lg:rounded-t-2xl">
        <div className="grid lg:min-h-[680px] lg:grid-cols-2">
          {/* Image : bandeau en haut sur mobile, moitié gauche sur grand écran */}
          <div className="relative h-64 sm:h-80 lg:h-auto">
            <Image
              src={HERO_IMAGE}
              alt={HERO_IMAGE_ALT}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-center gap-6 px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-20">
            <p className="text-base font-medium text-[#FCFBF8]/80 sm:text-lg">
              ELVARRA — Pilotage &amp; conduite de travaux externalisés
            </p>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl xl:text-5xl">
              Vous avez les chantiers. Nous vous apportons les compétences pour les piloter.
            </h1>

            <div className="space-y-3 text-base text-[#FCFBF8]/90 sm:text-lg">
              <p>
                ELVARRA accompagne les entreprises du bâtiment dans le pilotage de leurs chantiers,
                la coordination de leurs équipes et la gestion de leurs affaires.
              </p>
              <p>
                Un renfort opérationnel expérimenté, à temps partagé, pour répondre à vos besoins
                immédiats sans nécessairement recruter à temps plein.
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              <Link href="/contact" className={btnPrimaryOnDark}>
                Parlons de votre besoin
              </Link>
              <Link href="/prestations" className={btnSecondaryOnDark}>
                Découvrir nos prestations
              </Link>
            </div>

            <ul className="mt-2 grid gap-x-6 gap-y-3 border-t border-[#FCFBF8]/20 pt-6 text-sm text-[#FCFBF8]/85 sm:grid-cols-2">
              {reassurance.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check light />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───────── 2. RECONNAISSEZ-VOUS VOTRE ENTREPRISE ? ───────── */}
      <section className="py-20 sm:py-24">
        <div className={container}>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <div>
              <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Ne laissez pas un manque de ressources freiner votre développement.
              </h2>
              <p className="mt-6 max-w-xl text-lg text-[#071A31]/80">
                ELVARRA vous apporte une solution concrète : externaliser tout ou partie de vos
                fonctions opérationnelles pour vous permettre de mieux gérer votre activité.
              </p>
            </div>
            <ul className="space-y-5">
              {questions.map((q) => (
                <li key={q} className="border-l-4 border-[#071A31] bg-white/60 py-3 pl-5 pr-4 text-lg">
                  {q}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───────── 3. NOS MÉTIERS ───────── */}
      <section className="bg-white py-20 sm:py-24">
        <div className={container}>
          <h2 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
            Les compétences dont votre entreprise a besoin.
          </h2>

          
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {metiers.map((m) => (
            <article
              key={m.title}
              className="flex flex-col overflow-hidden rounded-lg bg-[#FCFBF8] shadow-xl transition delay-100 hover:-translate-y-2"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={m.img}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  alt={m.title}
                  className="object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-bold">{m.title}</h3>
                <p className="mt-3 flex-1 text-[#071A31]/80">{m.text}</p>
                <Link
                  href={m.href}
                  className={`${btnSecondaryOnLight} mt-6 self-start`}
                >
                  Découvrir la prestation
                </Link>
              </div>
            </article>
          ))}
        </div>

        </div>
      </section>

      {/* ───────── 4. ALTERNATIVE AU RECRUTEMENT ───────── */}
      <section className="bg-[#071A31] py-20 text-[#FCFBF8] sm:py-24">
        <div className={container}>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Et si vous externalisiez plutôt que de recruter ?
              </h2>
              <div className="mt-6 space-y-4 text-lg text-[#FCFBF8]/85">
                <p>
                  Recruter un collaborateur expérimenté peut prendre du temps et représenter un
                  engagement financier important.
                </p>
                <p>Votre besoin ne justifie pas toujours un poste permanent à temps plein.</p>
                <p>
                  ELVARRA vous permet de bénéficier de compétences opérationnelles adaptées à votre
                  activité, à partir d&apos;une journée par semaine.
                </p>
                <p>
                  Notre intervention peut constituer une solution temporaire pendant votre
                  recrutement ou un accompagnement durable de votre entreprise.
                </p>
              </div>
              <Link href="/renfort-travaux-alternative-recrutement" className={`${btnPrimaryOnDark} mt-8`}>
                Découvrir notre solution de renfort opérationnel
              </Link>
            </div>

            <ul className="grid content-center gap-4 sm:grid-cols-2">
              {avantages.map((a) => (
                <li
                  key={a}
                  className="flex items-start gap-3 rounded-lg border border-[#FCFBF8]/20 bg-[#FCFBF8]/5 p-5 text-lg font-medium"
                >
                  <Check light />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───────── 5. BÉNÉFICES ───────── */}
      <section className="py-20 sm:py-24">
        <div className={container}>
          <h2 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
            Retrouvez du temps pour développer votre activité.
          </h2>
          <p className="mt-6 text-lg text-[#071A31]/80">L&apos;intervention d&apos;ELVARRA vise à vous permettre de :</p>
          <ul className="mt-8 grid gap-x-12 gap-y-5 md:grid-cols-2">
            {benefices.map((b) => (
              <li key={b} className="flex items-start gap-3 border-b border-[#071A31]/10 pb-5 text-lg">
                <Check />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── 6. COMMENT ÇA FONCTIONNE ───────── */}
      <section className="border-y border-[#071A31]/10 bg-white py-20 sm:py-24">
        <div className={container}>
          <h2 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
            Une intervention simple, structurée et adaptée à vos besoins.
          </h2>

          <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {etapes.map((e, i) => (
              <li key={e.title} className="rounded-lg border border-[#071A31]/15 bg-[#FCFBF8] p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#071A31] text-base font-bold text-[#FCFBF8]">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-bold">{e.title}</h3>
                <p className="mt-2 text-[#071A31]/80">{e.text}</p>
              </li>
            ))}
          </ol>

          <Link href="/contact" className={`${btnPrimaryOnLight} mt-10`}>
            Échanger sur mon besoin
          </Link>
        </div>
      </section>

      {/* ───────── 7. FONCTIONNEMENT ET TARIFS ───────── */}
      <section className="py-20 sm:py-24">
        <div className={container}>
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Des ressources adaptées à votre charge de travail.
              </h2>
              <ul className="mt-8 space-y-4 text-lg">
                {modalites.map((m) => (
                  <li key={m} className="flex items-start gap-3">
                    <Check />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
              <Link href="/fonctionnement-tarifs" className={`${btnSecondaryOnLight} mt-8`}>
                Découvrir nos modalités d&apos;intervention
              </Link>
            </div>

            <div className="rounded-xl bg-[#071A31] p-8 text-[#FCFBF8] shadow-xl sm:p-10">
              <p className="text-lg text-[#FCFBF8]/80">À partir de</p>
              <p className="mt-1 text-5xl font-extrabold sm:text-6xl">
                550 € <span className="text-2xl font-semibold text-[#FCFBF8]/80">HT par semaine</span>
              </p>
              <p className="mt-6 text-[#FCFBF8]/80">
                Tarif correspondant à une journée d&apos;intervention hebdomadaire dans le cadre d&apos;une
                mission récurrente. Proposition définitive établie selon le périmètre de la
                prestation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 8. EXPERTISE ───────── */}
      <section className="border-y border-[#071A31]/10 bg-white py-20 sm:py-24">
        <div className={`${container} grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16`}>
          <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Une expertise construite sur 15 années d&apos;expérience dans le bâtiment.
          </h2>
          <div className="space-y-4 text-lg text-[#071A31]/85">
            <p>
              ELVARRA est née d&apos;une connaissance concrète des difficultés rencontrées par les
              dirigeants d&apos;entreprises du bâtiment.
            </p>
            <p>
              Son fondateur bénéficie de 15 années d&apos;expérience dans la rénovation tous corps
              d&apos;état, la direction d&apos;entreprise, le chiffrage, la gestion d&apos;affaires et le pilotage
              d&apos;opérations.
            </p>
            <p>
              Cette expérience permet à ELVARRA de proposer une approche pragmatique, fondée sur les
              réalités économiques et opérationnelles du secteur.
            </p>
            <Link href="/a-propos" className={`${btnSecondaryOnLight} mt-4`}>
              Découvrir ELVARRA
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── 9. DONNEURS D'ORDRE ───────── */}
      <section className="py-16">
        <div className={container}>
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-[#071A31]/20 p-8 md:flex-row md:items-center">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-bold">Vous êtes un donneur d&apos;ordre ?</h2>
              <p className="mt-3 text-lg text-[#071A31]/80">
                ELVARRA accompagne également les maîtres d&apos;ouvrage, collectivités, établissements
                publics et entreprises privées dans le cadre de missions d&apos;études, de conseil et
                d&apos;assistance opérationnelle.
              </p>
            </div>
            <Link href="/donneurs-ordre-appels-offres" className={`${btnSecondaryOnLight} shrink-0`}>
              Découvrir notre offre pour les donneurs d&apos;ordre
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── BLOG (section secondaire) ───────── */}
      {recentArticles.length > 0 && (
        <section className="border-t border-[#071A31]/10 py-16">
          <div className={container}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight">Dernières publications</h2>
              <Link href="/ressources" className="text-sm font-semibold underline underline-offset-4 hover:no-underline">
                Voir tous les articles
              </Link>
            </div>

            <div className="mt-8">
              <ArticlesGrid
                articles={recentArticles.map(({ ratings, ...article }) => ({
                  ...article,
                  createdAt: article.createdAt.toISOString(),
                  ratingCount: ratings.length,
                  averageRating: ratings.length
                    ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
                    : 0,
                }))}
                categories={categories}
              />
            </div>
          </div>
        </section>
      )}

      {/* ───────── 10. APPEL À L'ACTION FINAL ───────── */}
      <section className="bg-[#071A31] px-6 py-20 text-center text-[#FCFBF8] sm:py-24 lg:mx-8 lg:mb-8 lg:rounded-2xl">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Vos chantiers méritent toute votre attention. Votre développement aussi.
          </h2>
          <p className="mt-6 text-lg text-[#FCFBF8]/85">
            Échangeons sur vos besoins et identifions ensemble la solution d&apos;intervention adaptée à
            votre entreprise.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-5 sm:flex-row">
            <Link href="/contact" className={btnPrimaryOnDark}>
              Planifier un premier échange
            </Link>
            <a href="tel:+33185099748" className="text-lg font-semibold underline underline-offset-4 hover:no-underline">
              01 85 09 97 48
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}