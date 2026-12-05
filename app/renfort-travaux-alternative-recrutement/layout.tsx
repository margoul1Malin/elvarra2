import JsonLd from "@/components/json-ld";
import { buildMetadata, graph, page, breadcrumb } from "@/lib/seo";

const TITLE = "Alternative au recrutement d'un conducteur de travaux – ELVARRA";
const DESCRIPTION =
  "Vous recrutez un conducteur de travaux ou un chargé d'affaires ? Découvrez les prestations externalisées ELVARRA, à partir de 550 € HT par semaine.";
const PATH = "/renfort-travaux-alternative-recrutement";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["alternative recrutement conducteur de travaux", "externaliser un conducteur de travaux", "renfort opérationnel BTP", "mutualisation conducteur de travaux", "remplacement temporaire conducteur de travaux"],
});

// Le <main> (avec son padding) est fourni par le layout racine : on ne le rajoute pas ici.
export default function RenfortLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd
        data={graph(
        page("WebPage", { name: TITLE, description: DESCRIPTION, path: PATH }),
        breadcrumb({ name: "Alternative au recrutement", path: PATH })
        )}
      />
      {children}
    </>
  );
}