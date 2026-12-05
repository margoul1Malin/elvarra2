import JsonLd from "@/components/json-ld";
import { buildMetadata, graph, service, breadcrumb } from "@/lib/seo";

const TITLE = "Chargé d'affaires BTP externalisé – ELVARRA";
const DESCRIPTION =
  "Externalisez votre gestion d'affaires BTP, du chiffrage au suivi commercial et économique de vos opérations, en Île-de-France.";
const PATH = "/prestations/charge-d-affaires-externalise";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["chargé d'affaires BTP externalisé", "responsable d'affaires à temps partagé", "externalisation gestion d'affaires BTP", "chargé d'affaires travaux indépendant", "chargé d'affaires TCE"],
});

// Le <main> (avec son padding) est fourni par le layout racine : on ne le rajoute pas ici.
export default function ChargeDAffairesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd
        data={graph(
        service({
          name: "Chargé d'affaires BTP externalisé",
          description: "Développez votre activité et améliorez la gestion de vos affaires sans nécessairement recruter à temps plein.",
          path: PATH,
          serviceType: "Gestion d'affaires BTP externalisée",
        }),
        breadcrumb({ name: "Chargé d'affaires BTP externalisé", path: PATH })
        )}
      />
      {children}
    </>
  );
}