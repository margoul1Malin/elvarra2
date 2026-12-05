import JsonLd from "@/components/json-ld";
import { buildMetadata, graph, page, service, breadcrumb } from "@/lib/seo";

const TITLE = "Tarifs et externalisation conduite de travaux – ELVARRA";
const DESCRIPTION =
  "Renfort à temps partagé dès 550 € HT par semaine, pilotage au forfait par chantier ou missions ponctuelles : découvrez les modalités d'intervention d'ELVARRA.";
const PATH = "/fonctionnement-tarifs";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["tarif conducteur de travaux externalisé", "externalisation conduite de travaux", "conducteur de travaux à temps partagé", "renfort opérationnel BTP"],
});

// Le <main> (avec son padding) est fourni par le layout racine : on ne le rajoute pas ici.
export default function FonctionnementTarifsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd
        data={graph(
        page("WebPage", { name: TITLE, description: DESCRIPTION, path: PATH }),
        service({
          name: "Renfort à temps partagé",
          description:
            "Interventions régulières auprès des entreprises du bâtiment, à partir d'une journée par semaine, en missions de 3 à 6 mois renouvelables.",
          path: PATH,
          serviceType: "Renfort opérationnel à temps partagé",
          offers: {
            "@type": "Offer",
            description: "À partir de 550 € HT par semaine pour une journée d'intervention hebdomadaire",
            priceSpecification: {
              "@type": "PriceSpecification",
              minPrice: 550,
              priceCurrency: "EUR",
              valueAddedTaxIncluded: false,
            },
          },
        }),
        breadcrumb({ name: "Fonctionnement et tarifs", path: PATH })
        )}
      />
      {children}
    </>
  );
}