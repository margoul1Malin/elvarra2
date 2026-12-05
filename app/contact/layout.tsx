import JsonLd from "@/components/json-ld";
import { buildMetadata, graph, page, breadcrumb, SITE_URL } from "@/lib/seo";

const TITLE = "Contact ELVARRA – Pilotage de travaux externalisé";
const DESCRIPTION =
  "Contactez ELVARRA pour présenter votre besoin : renfort opérationnel, conduite de travaux, gestion d'affaires ou assistance technique à Paris et en Île-de-France.";
const PATH = "/contact";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["contact ELVARRA", "renfort opérationnel BTP", "externaliser un conducteur de travaux", "pilotage de travaux externalisé", "Île-de-France"],
});

// Le <main> (avec son padding) est fourni par le layout racine : on ne le rajoute pas ici.
export default function ContactLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd
        data={graph(
        page("ContactPage", {
          name: TITLE,
          description: DESCRIPTION,
          path: PATH,
          mainEntity: {
            "@type": "Organization",
            name: "ELVARRA",
            url: SITE_URL,
            telephone: "+33185099748",
            email: "hello@elvarra.fr",
            address: {
              "@type": "PostalAddress",
              streetAddress: "47 rue Marcel Dassault",
              postalCode: "92100",
              addressLocality: "Boulogne-Billancourt",
              addressCountry: "FR",
            },
            areaServed: ["Paris", "Île-de-France"],
          },
        }),
        breadcrumb({ name: "Contact", path: PATH })
        )}
      />
      {children}
    </>
  );
}