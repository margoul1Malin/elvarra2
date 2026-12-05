import type { Metadata } from "next";

const SITE = "https://www.elvarra.fr";
const PATH = "/a-propos";

const TITLE = "ELVARRA – Expertise et pilotage opérationnel du bâtiment";
const DESCRIPTION =
  "ELVARRA accompagne les entreprises du bâtiment avec 15 ans d'expérience en rénovation tous corps d'état, direction d'entreprise et gestion d'affaires.";
  
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ELVARRA",
    "à propos ELVARRA",
    "expertise bâtiment",
    "pilotage opérationnel travaux",
    "conducteur de travaux externalisé",
    "chef de chantier externalisé",
    "chargé d'affaires BTP externalisé",
    "externalisation BTP Île-de-France",
  ],
  alternates: {
    canonical: PATH, // résolu avec metadataBase : https://www.elvarra.fr/a-propos
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: PATH,
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Elvarra",
    images: [
      {
        url: "/LogoElvarra.png",
        width: 1200,
        height: 630,
        alt: "ELVARRA – À propos",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/LogoElvarra.png"],
  },
};

// Données structurées : AboutPage + fil d'Ariane
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${SITE}${PATH}#webpage`,
      url: `${SITE}${PATH}`,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "fr-FR",
      isPartOf: { "@type": "WebSite", name: "Elvarra", url: SITE },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: SITE },
        { "@type": "ListItem", position: 2, name: "À propos", item: `${SITE}${PATH}` },
      ],
    },
  ],
};

// Le <main> (avec son padding) est déjà fourni par le layout racine :
// on ne le rajoute pas ici pour éviter deux <main> imbriqués.
export default function AProposLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}