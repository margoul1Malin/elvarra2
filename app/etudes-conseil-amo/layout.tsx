import JsonLd from "@/components/json-ld";
import { buildMetadata, graph, service, breadcrumb } from "@/lib/seo";

const TITLE = "Études, conseil et AMO bâtiment – ELVARRA";
const DESCRIPTION =
  "Études économiques, conseil et assistance à maîtrise d'ouvrage dans le bâtiment : ELVARRA accompagne les maîtres d'ouvrage et donneurs d'ordre publics ou privés.";
const PATH = "/etudes-conseil-amo";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["assistance à maîtrise d'ouvrage bâtiment", "AMO travaux Île-de-France", "assistance technique bâtiment", "études économiques construction", "consultant bâtiment indépendant", "assistance opérationnelle travaux"],
});

// Le <main> (avec son padding) est fourni par le layout racine : on ne le rajoute pas ici.
export default function EtudesConseilAmoLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd
        data={graph(
        service({
          name: "Études, conseil et assistance à maîtrise d'ouvrage",
          description:
            "Accompagnement des maîtres d'ouvrage professionnels, des entreprises et des donneurs d'ordre publics ou privés dans la préparation, l'organisation et le suivi de leurs projets de travaux.",
          path: PATH,
          serviceType: "Études, conseil et assistance à maîtrise d'ouvrage",
        }),
        breadcrumb({ name: "Études, conseil et AMO", path: PATH })
        )}
      />
      {children}
    </>
  );
}