import { buildMetadata } from "@/lib/seo";

// Métadonnées de la page /prestations.
// Les trois sous-pages (chef de chantier, conducteur de travaux, chargé d'affaires)
// définissent les leurs dans leur propre layout et remplacent celles-ci.
export const metadata = buildMetadata({
  title: "Prestations de pilotage et conduite de travaux externalisés – ELVARRA",
  description:
    "Chef de chantier, conducteur de travaux et chargé d'affaires externalisés : ELVARRA renforce votre organisation en Île-de-France, à partir d'une journée par semaine.",
  path: "/prestations",
  keywords: [
    "conducteur de travaux externalisé",
    "chef de chantier externalisé",
    "chargé d'affaires BTP externalisé",
    "renfort opérationnel BTP",
    "externalisation BTP Île-de-France",
  ],
});

// Layout volontairement sans balisage : il s'applique aussi aux trois sous-pages.
// Les données structurées de la page d'index sont donc dans prestations/page.tsx,
// et le <main> est fourni par le layout racine.
export default function PrestationsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}