import JsonLd from "@/components/json-ld";
import { buildMetadata, graph, service, breadcrumb } from "@/lib/seo";

const TITLE = "Assistance et pilotage de travaux pour donneurs d'ordre – ELVARRA";
const DESCRIPTION =
  "ELVARRA propose des prestations d'études, de conseil, d'AMO et d'assistance opérationnelle pour les donneurs d'ordre publics et privés.";
const PATH = "/donneurs-ordre-appels-offres";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["assistance à maîtrise d'ouvrage bâtiment", "assistance technique bâtiment", "AMO travaux Île-de-France", "assistance opérationnelle travaux"],
});

// Le <main> (avec son padding) est fourni par le layout racine : on ne le rajoute pas ici.
export default function DonneursOrdreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd
        data={graph(
        service({
          name: "Assistance et pilotage opérationnel de travaux pour donneurs d'ordre",
          description:
            "Prestations d'études, de conseil et d'accompagnement adaptées aux besoins des donneurs d'ordre publics et privés.",
          path: PATH,
          serviceType: "Assistance et pilotage opérationnel de travaux",
        }),
        breadcrumb({ name: "Donneurs d'ordre et appels d'offres", path: PATH })
        )}
      />
      {children}
    </>
  );
}