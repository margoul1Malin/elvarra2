import JsonLd from "@/components/json-ld";
import { buildMetadata, graph, service, breadcrumb } from "@/lib/seo";

const TITLE = "Conducteur de travaux externalisé en IDF – ELVARRA";
const DESCRIPTION =
  "Besoin d'un conducteur de travaux externalisé ? Renforcez votre organisation à temps partagé avec ELVARRA, à partir d'une journée par semaine.";
const PATH = "/prestations/conducteur-de-travaux-externalise";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["conducteur de travaux externalisé", "conducteur de travaux à temps partagé", "externalisation conduite de travaux", "conducteur de travaux indépendant", "conducteur de travaux Île-de-France", "renfort conducteur de travaux"],
});

// Le <main> (avec son padding) est fourni par le layout racine : on ne le rajoute pas ici.
export default function ConducteurDeTravauxLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd
        data={graph(
        service({
          name: "Conducteur de travaux externalisé",
          description: "Pilotez vos opérations avec davantage de visibilité, de méthode et d'organisation.",
          path: PATH,
          serviceType: "Conduite de travaux externalisée",
        }),
        breadcrumb({ name: "Conducteur de travaux externalisé", path: PATH })
        )}
      />
      {children}
    </>
  );
}