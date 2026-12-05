import JsonLd from "@/components/json-ld";
import { buildMetadata, graph, service, breadcrumb } from "@/lib/seo";

const TITLE = "Chef de chantier externalisé en Île-de-France – ELVARRA";
const DESCRIPTION =
  "Renforcez le suivi de vos chantiers avec un chef de chantier externalisé : visites planifiées, coordination des équipes et reporting, en Île-de-France.";
const PATH = "/prestations/chef-de-chantier-externalise";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["chef de chantier externalisé", "suivi de chantier externalisé", "chef de chantier indépendant", "coordination de travaux", "pilotage de chantier externalisé"],
});

// Le <main> (avec son padding) est fourni par le layout racine : on ne le rajoute pas ici.
export default function ChefDeChantierLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd
        data={graph(
        service({
          name: "Chef de chantier externalisé",
          description: "Renforcez le suivi opérationnel de vos chantiers sans nécessairement recruter un collaborateur supplémentaire.",
          path: PATH,
          serviceType: "Chef de chantier externalisé",
        }),
        breadcrumb({ name: "Chef de chantier externalisé", path: PATH })
        )}
      />
      {children}
    </>
  );
}