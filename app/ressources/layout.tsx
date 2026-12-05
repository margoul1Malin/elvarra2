import JsonLd from "@/components/json-ld";
import { buildMetadata, graph, page, breadcrumb } from "@/lib/seo";

const TITLE = "Conseils en conduite de travaux et gestion BTP – ELVARRA";
const DESCRIPTION =
  "Articles, analyses et guides pratiques pour piloter votre entreprise du bâtiment : conduite de travaux, gestion d'affaires, organisation de chantier, externalisation.";
const PATH = "/ressources";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["conduite de travaux", "gestion d'affaires BTP", "organisation de chantier", "externalisation BTP", "pilotage entreprise du bâtiment"],
});

// Le <main> (avec son padding) est fourni par le layout racine : on ne le rajoute pas ici.
export default function RessourcesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd
        data={graph(
        page("CollectionPage", { name: TITLE, description: DESCRIPTION, path: PATH }),
        breadcrumb({ name: "Ressources", path: PATH })
        )}
      />
      {children}
    </>
  );
}