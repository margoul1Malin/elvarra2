import type { Metadata } from "next";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.elvarra.fr";

const ORGANIZATION = { "@type": "Organization", name: "ELVARRA", url: SITE_URL };

const AREA_SERVED = [
  { "@type": "AdministrativeArea", name: "Paris" },
  { "@type": "AdministrativeArea", name: "Île-de-France" },
];

/* ───────────── Métadonnées ───────────── */

interface BuildMetadataInput {
  /** Title complet (sans template) */
  title: string;
  description: string;
  /** Chemin de la page, ex. "/contact" (résolu avec metadataBase du layout racine) */
  path: string;
  keywords?: string[];
}

/**
 * Métadonnées d'une page : title, description, canonical propre à la page,
 * Open Graph et Twitter. openGraph et twitter remplacent (sans fusion) ceux du layout racine,
 * d'où la répétition de l'image.
 */
export function buildMetadata({ title, description, path, keywords }: BuildMetadataInput): Metadata {
  return {
    title,
    description,
    ...(keywords && { keywords }),
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      url: path,
      title,
      description,
      siteName: "Elvarra",
      images: [{ url: "/LogoElvarra.png", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/LogoElvarra.png"],
    },
  };
}

/* ───────────── Données structurées (Schema.org) ───────────── */

const url = (path: string) => `${SITE_URL}${path}`;

/** Regroupe plusieurs nœuds dans un seul bloc JSON-LD */
export function graph(...nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}

/** Fil d'Ariane : Accueil > ...items */
export function breadcrumb(...items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Accueil", path: "/" }, ...items].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.path === "/" ? SITE_URL : url(item.path),
    })),
  };
}

/** Page générique (WebPage, CollectionPage, ContactPage…) */
export function page(
  type: "WebPage" | "CollectionPage" | "ContactPage",
  { name, description, path, mainEntity }: { name: string; description: string; path: string; mainEntity?: object }
) {
  return {
    "@type": type,
    "@id": `${url(path)}#webpage`,
    url: url(path),
    name,
    description,
    inLanguage: "fr-FR",
    isPartOf: { "@type": "WebSite", name: "Elvarra", url: SITE_URL },
    ...(mainEntity && { mainEntity }),
  };
}

/** Prestation proposée par ELVARRA (le contenu doit correspondre au texte visible de la page) */
export function service({
  name,
  description,
  path,
  serviceType,
  offers,
}: {
  name: string;
  description: string;
  path: string;
  serviceType: string;
  offers?: object;
}) {
  return {
    "@type": "Service",
    "@id": `${url(path)}#service`,
    name,
    description,
    url: url(path),
    serviceType,
    provider: ORGANIZATION,
    areaServed: AREA_SERVED,
    ...(offers && { offers }),
  };
}