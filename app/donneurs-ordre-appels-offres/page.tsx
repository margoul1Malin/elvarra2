import Link from "next/link";
import type { ReactNode } from "react";

const container = "mx-auto w-full max-w-6xl px-6";

const btnOnDark =
  "inline-flex items-center justify-center rounded-sm bg-[#FCFBF8] px-6 py-3 text-base font-semibold text-[#071A31] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";
const btnOutlineOnDark =
  "inline-flex items-center justify-center rounded-sm border border-[#FCFBF8]/50 px-6 py-3 text-base font-semibold text-[#FCFBF8] transition hover:border-[#FCFBF8] hover:bg-[#FCFBF8]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";
const linkClass =
  "font-semibold underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31]";

/* ─────────────────────────────────────────────────────────────
 * Ressources institutionnelles à renseigner au fil de l'eau.
 * Tant que les listes sont vides (ou les liens à null), RIEN ne s'affiche
 * sur la page publique. Ne renseigner que des éléments réels et vérifiables.
 * ───────────────────────────────────────────────────────────── */

// Plaquette institutionnelle PDF, exemples anonymisés de livrables, etc.
const documents: { label: string; href: string; description?: string }[] = [
  // { label: "Plaquette de présentation (PDF)", href: "/documents/plaquette-elvarra.pdf" },
];

// Références professionnelles. `origin` distingue le parcours antérieur du fondateur
// des missions effectivement réalisées par ELVARRA.
const references: { title: string; description: string; origin: "Parcours du fondateur" | "Mission ELVARRA" }[] = [
  // { title: "…", description: "…", origin: "Parcours du fondateur" },
];

// Attestations ou qualifications effectivement détenues
const attestations: string[] = [
  // "…",
];

const interlocuteurs = [
  "Collectivités territoriales",
  "Administrations et établissements publics",
  "Bailleurs sociaux",
  "Maîtres d'ouvrage professionnels",
  "Directions immobilières et techniques",
  "Entreprises privées",
  "Cabinets d'ingénierie recherchant un partenaire opérationnel",
];

const competences = [
  "Assistance à maîtrise d'ouvrage",
  "Études et estimations économiques",
  "Assistance à la préparation des opérations",
  "Analyse technique et économique des dossiers",
  "Assistance à la coordination et au pilotage",
  "Suivi administratif et financier",
  "Reporting opérationnel",
  "Assistance à la préparation des réceptions",
];

const etapes = [
  {
    title: "Analyse du besoin",
    text: "Prise de connaissance du cahier des charges, des objectifs, des contraintes et des attentes du donneur d'ordre.",
  },
  {
    title: "Organisation de la mission",
    text: "Définition des moyens, des modalités d'intervention, du calendrier et des livrables attendus.",
  },
  {
    title: "Exécution",
    text: "Réalisation des prestations conformément au périmètre contractuel.",
  },
  {
    title: "Suivi et traçabilité",
    text: "Formalisation des actions, suivi des points de vigilance, reporting et échanges réguliers avec le donneur d'ordre.",
  },
  {
    title: "Restitution",
    text: "Remise des livrables convenus et bilan de la mission.",
  },
];

const livrables = [
  "Notes d'analyse",
  "Estimations budgétaires",
  "Tableaux comparatifs",
  "Plannings prévisionnels",
  "Comptes rendus de réunions et de visites",
  "Tableaux de bord opérationnels",
  "Suivi des actions et points de vigilance",
  "Rapports de mission et documents de synthèse",
];

function SquareList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-x-10 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 border-b border-[#071A31]/15 py-3.5 text-lg">
          <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 bg-[#071A31]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Section type « rapport » : titre à gauche, contenu à droite (ou titre au-dessus si `wide`). */
function Block({
  title,
  children,
  white = false,
  wide = false,
  id,
}: {
  title: string;
  children: ReactNode;
  white?: boolean;
  wide?: boolean;
  id?: string;
}) {
  return (
    <section id={id} className={`border-t border-[#071A31]/15 py-16 sm:py-20 ${white ? "bg-white" : ""}`}>
      <div
        className={`${container} grid gap-8 ${wide ? "" : "lg:grid-cols-[minmax(0,280px)_1fr] lg:gap-16"}`}
      >
        <h2 className="text-2xl font-bold leading-snug">{title}</h2>
        <div>{children}</div>
      </div>
    </section>
  );
}

export default function DonneursOrdreAppelsOffresPage() {
  const hasInstitutionalResources =
    documents.length > 0 || references.length > 0 || attestations.length > 0;

  return (
    <div className="clearbg text-[#071A31] pt-24">
      {/* ───────── HERO ───────── */}
      <section className="darkbg text-[#FCFBF8]">
        <div className={`${container} py-16 sm:py-24`}>
          <div className="max-w-4xl border-l-4 border-[#FCFBF8] pl-6 sm:pl-10">
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              ELVARRA, votre partenaire en assistance et pilotage opérationnel de travaux.
            </h1>
            <p className="mt-6 max-w-3xl text-lg text-[#FCFBF8]/85 sm:text-xl">
              Des prestations d&apos;études, de conseil et d&apos;accompagnement adaptées aux besoins des
              donneurs d&apos;ordre publics et privés.
            </p>
          </div>
        </div>
      </section>

      {/* ───────── 1. POSITIONNEMENT ───────── */}
      <Block title="Notre positionnement">
        <div className="max-w-3xl space-y-5 text-lg leading-relaxed text-[#071A31]/90">
          <p>
            ELVARRA intervient auprès des organisations ayant besoin de compétences techniques,
            économiques et opérationnelles pour préparer, organiser et suivre leurs projets de
            travaux.
          </p>
          <p>
            Notre approche repose sur l&apos;expérience métier, la compréhension des contraintes
            opérationnelles, la rigueur méthodologique et la traçabilité des interventions.
          </p>
          <p>
            Nous étudions les consultations publiques et privées correspondant à nos domaines de
            compétence et à nos capacités d&apos;intervention.
          </p>
        </div>
      </Block>

      {/* ───────── 2. INTERLOCUTEURS ───────── */}
      <Block title="Nos interlocuteurs" white>
        <SquareList items={interlocuteurs} />
      </Block>

      {/* ───────── 3. COMPÉTENCES ───────── */}
      <Block title="Nos domaines de compétences">
        <SquareList items={competences} />
        <p className="mt-8 border-l-4 border-[#071A31] pl-5 text-lg text-[#071A31]/85">
          Les missions sont définies selon le cahier des charges de chaque consultation.
        </p>
      </Block>

      {/* ───────── 4. MÉTHODOLOGIE (5 étapes) ───────── */}
      <Block title="Notre méthodologie d'intervention" white wide>
        <ol className="grid gap-8 lg:grid-cols-5 lg:gap-6">
          {etapes.map((e, i) => (
            <li key={e.title} className="relative border-t-2 border-[#071A31] pt-5">
              <span className="darkbg flex h-9 w-9 items-center justify-center rounded-sm text-base font-bold text-[#FCFBF8]">
                {i + 1}
              </span>
              <h3 className="mt-4 text-lg font-bold leading-snug">{e.title}</h3>
              <p className="mt-2 text-[#071A31]/80">{e.text}</p>
            </li>
          ))}
        </ol>
      </Block>

      {/* ───────── 5. LIVRABLES ───────── */}
      <Block title="Livrables et outils de suivi">
        <p className="mb-6 text-lg text-[#071A31]/85">
          Selon les prestations confiées, ELVARRA peut notamment produire :
        </p>
        <SquareList items={livrables} />
      </Block>

      {/* ───────── 6. CAPACITÉS PROFESSIONNELLES ───────── */}
      <Block title="Capacités professionnelles" white>
        <div className="max-w-3xl space-y-5 text-lg leading-relaxed text-[#071A31]/90">
          <p>
            ELVARRA s&apos;appuie sur les 15 années d&apos;expérience de son fondateur dans le bâtiment, la
            rénovation tous corps d&apos;état, la gestion d&apos;affaires et la direction d&apos;entreprise.
          </p>
          <p>
            Les compétences mobilisées, les moyens d&apos;intervention et les garanties applicables sont
            précisés dans les réponses aux consultations.
          </p>
          <p>
            <Link href="/a-propos#fondateur" className={linkClass}>
              Découvrir le parcours du fondateur
            </Link>
          </p>
        </div>

        {/* Bloc institutionnel : n'apparaît que lorsque des éléments réels sont renseignés plus haut */}
        {hasInstitutionalResources && (
          <div className="mt-12 space-y-10 border-t border-[#071A31]/15 pt-10">
            {documents.length > 0 && (
              <div>
                <h3 className="text-lg font-bold">Documents</h3>
                <ul className="mt-4 space-y-3">
                  {documents.map((d) => (
                    <li key={d.href}>
                      <a href={d.href} className={linkClass}>
                        {d.label}
                      </a>
                      {d.description && <p className="text-[#071A31]/75">{d.description}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {references.length > 0 && (
              <div>
                <h3 className="text-lg font-bold">Références professionnelles</h3>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {references.map((r) => (
                    <li key={r.title} className="clearbg rounded-sm border border-[#071A31]/20 p-5">
                      <p className="text-sm font-semibold text-[#071A31]/70">{r.origin}</p>
                      <p className="mt-1 font-bold">{r.title}</p>
                      <p className="mt-2 text-[#071A31]/80">{r.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {attestations.length > 0 && (
              <div>
                <h3 className="text-lg font-bold">Attestations et qualifications</h3>
                <SquareList items={attestations} />
              </div>
            )}
          </div>
        )}
      </Block>

      {/* ───────── 7. CONSULTATIONS ───────── */}
      <Block title="Consultations publiques et privées">
        <div className="max-w-3xl space-y-5 text-lg leading-relaxed text-[#071A31]/90">
          <p>
            ELVARRA étudie les opportunités d&apos;intervention dans le cadre de marchés de prestations
            intellectuelles, de missions de conseil et d&apos;assistance opérationnelle.
          </p>
          <p>
            Les modalités de candidature et de contractualisation sont adaptées aux exigences de
            chaque consultation.
          </p>
          <p>
            ELVARRA peut également étudier des possibilités de collaboration avec des cabinets
            d&apos;ingénierie et des bureaux d&apos;études, sous réserve de compatibilité des compétences,
            responsabilités et conditions contractuelles.
          </p>
        </div>
      </Block>

      {/* ───────── 8. CONTACT INSTITUTIONNEL ───────── */}
      <section className="darkbg py-16 text-[#FCFBF8] sm:py-20">
        <div className={`${container} grid gap-8 lg:grid-cols-[minmax(0,280px)_1fr] lg:gap-16`}>
          <h2 className="text-2xl font-bold leading-snug">Contact institutionnel</h2>

          <div className="max-w-3xl">
            <p className="text-xl font-semibold leading-snug sm:text-2xl">
              Vous préparez une consultation ou recherchez un partenaire pour une mission
              d&apos;assistance technique, économique ou opérationnelle ?
            </p>
            <p className="mt-4 text-lg text-[#FCFBF8]/85">Contactez ELVARRA pour présenter votre besoin.</p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link href="/contact" className={btnOnDark}>
                Demander notre dossier de présentation
              </Link>
              <Link href="/contact" className={btnOutlineOnDark}>
                Présenter une consultation
              </Link>
            </div>

            <p className="mt-8 border-t border-[#FCFBF8]/20 pt-6 text-sm text-[#FCFBF8]/75">
              Pour les consultations publiques en cours, les échanges et remises d&apos;offres doivent
              respecter les modalités prévues par le règlement de consultation.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}