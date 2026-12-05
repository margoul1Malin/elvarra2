import JsonLd from "@/components/json-ld";
import { buildMetadata, graph, page, breadcrumb } from "@/lib/seo";

const TITLE = "Catégories de conseils pour le bâtiment – ELVARRA";
const DESCRIPTION =
  "Parcourez nos conseils par thématique : conduite de travaux, gestion d'affaires, organisation de chantier, recrutement et externalisation, études et AMO.";
const PATH = "/categories";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["conduite de travaux", "gestion d'affaires BTP", "organisation de chantier", "études et AMO"],
});

// Le <main> (avec son padding) est fourni par le layout racine : on ne le rajoute pas ici.
export default function CategoriesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd
        data={graph(
        page("CollectionPage", { name: TITLE, description: DESCRIPTION, path: PATH }),
        breadcrumb({ name: "Catégories", path: PATH })
        )}
      />
      {children}
    </>
  );
}