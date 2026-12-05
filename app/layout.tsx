import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import PaymentStatusWrapper from "@/components/payment-status-wrapper";
import { NotificationProvider } from "@/lib/contexts/NotificationContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL('https://www.elvarra.fr'),
  title: "Pilotage et conduite de travaux externalisés – ELVARRA",
  description: "Externalisez votre conduite de travaux, votre suivi de chantier et votre gestion d'affaires. ELVARRA accompagne les PME du bâtiment en Île-de-France.",
  keywords: ["Externalisation", "Externaliser BTP", "Chef de chantier", "Conducteur de travaux", "Donneur d'ordres"],
  authors: [{ name: "Elvarra", url: "https://www.elvarra.fr" }],
  creator: "Elvarra",
  publisher: "Elvarra",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "https://www.elvarra.fr",
    title: "Pilotage et conduite de travaux externalisés – ELVARRA",
    description: "Externalisez votre conduite de travaux, votre suivi de chantier et votre gestion d'affaires. ELVARRA accompagne les PME du bâtiment en Île-de-France.",
    siteName: "Elvarra",
    images: [
      {
        url: "/LogoElvarra.png",
        width: 1200,
        height: 630,
        alt: "Elvarra Logo",
      },
    ],
  },
  icons: {
    icon: "LogoElvarra.png",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pilotage et conduite de travaux externalisés – ELVARRA",
    description: "Externalisez votre conduite de travaux, votre suivi de chantier et votre gestion d'affaires. ELVARRA accompagne les PME du bâtiment en Île-de-France.",
    images: ["/LogoElvarra.png"],
  },
  alternates: {
    canonical: "https://www.elvarra.fr",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": "Elvarra",
                "url": "https://www.elvarra.fr",
                "logo": {
                  "@type": "ImageObject",
                  "url": "https://www.elvarra.fr/LogoElvarra.png",
                  "width": 512,
                  "height": 512
                },
                "image": "https://www.elvarra.fr/LogoElvarra.png",
                "description": "Externalisez votre conduite de travaux, votre suivi de chantier et votre gestion d'affaires. ELVARRA accompagne les PME du bâtiment en Île-de-France.",
                "address": {
                  "@type": "PostalAddress",
                  "addressLocality": "Paris",
                  "addressRegion": "Paris",
                  "addressCountry": "FR"
                },
                "contactPoint": {
                  "@type": "ContactPoint",
                  "telephone": "+33-1-85-09-97-48",
                  "contactType": "customer service",
                  "availableLanguage": "French"
                },
                "sameAs": [
                  "https://www.elvarra.fr"
                ],
                "areaServed": {
                  "@type": "Place",
                  "name": "Paris"
                },
                "foundingDate": "2026",
                "founder": {
                  "@type": "Person",
                  "name": "Elvarra"
                },
                "hasOfferCatalog": {
                  "@type": "OfferCatalog",
                  "name": "Services Elvarra",
                  "itemListElement": [
                    {
                      "@type": "Offer",
                      "itemOffered": {
                        "@type": "Service",
                        "name": "Articles",
                        "description": "Trouvez les réponses à vos questions sur Elvarra",
                        "url": "https://www.elvarra.fr/ressources",
                        "category": "Articles"
                      }
                    },
                    {
                      "@type": "Offer",
                      "itemOffered": {
                        "@type": "Service",
                        "name": "Chef de chantier externalisé - ELVARRA",
                        "description": "Découvrez Elvarra, notre mission et notre équipe",
                        "url": "https://www.elvarra.fr/prestations/chef-de-chantier-externalise",
                        "category": "Prestations"
                      }
                    },
                    {
                      "@type": "Offer",
                      "itemOffered": {
                        "@type": "Service",
                        "name": "Conducteur de travaux externalisé - ELVARRA",
                        "description": "Découvrez Elvarra, notre mission et notre équipe",
                        "url": "https://www.elvarra.fr/prestations/conducteur-de-travaux-externalise",
                        "category": "Prestations"
                      }
                    },
                    {
                      "@type": "Offer",
                      "itemOffered": {
                        "@type": "Service",
                        "name": "Chargé d'affaires externalisé - ELVARRA",
                        "description": "Découvrez Elvarra, notre mission et notre équipe",
                        "url": "https://www.elvarra.fr/prestations/charge-d-affaires-externalise",
                        "category": "Prestations"
                      }
                    }
                  ]
                }
              })
            }}
          />

          {/* JSON-LD pour le site web */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": "Elvarra",
                "url": "https://www.elvarra.fr",
                "description": "Externalisez votre conduite de travaux, votre suivi de chantier et votre gestion d'affaires. ELVARRA accompagne les PME du bâtiment en Île-de-France.",
                "potentialAction": {
                  "@type": "SearchAction",
                  "target": "https://www.elvarra.fr/ressources?sort=date",
                  "query-input": "required name=search_term_string"
                },
                "publisher": {
                  "@type": "Organization",
                  "name": "Elvarra"
                }
              })
            }}
          />

          {/* JSON-LD pour les liens de navigation */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "ItemList",
                "name": "Prestations - Elvarra",
                "description": "Liste des services proposés par Psychoz",
                "itemListElement": [
                  {
                    "@type": "ListItem",
                    "position": 1,
                    "item": {
                      "@type": "WebPage",
                      "name": "Chef de chantier externalisé - ELVARRA",
                      "url": "https://www.elvarra.fr/prestations/chef-de-chantier-externalise",
                      "description": "Besoin d'un chef de chantier externalisé ? Renforcez votre organisation à temps partagé avec ELVARRA, à partir d'une journée par semaine. "
                    }
                  },
                  {
                    "@type": "ListItem",
                    "position": 2,
                    "item": {
                      "@type": "WebPage",
                      "name": "Conducteur de travaux externalisé - ELVARRA",
                      "url": "https://www.elvarra.fr/prestations/conducteur-de-travaux-externalise",
                      "description": "Besoin d'un conducteur de travaux externalisé ? Renforcez votre organisation à temps partagé avec ELVARRA, à partir d'une journée par semaine. "
                    }
                  },
                  {
                    "@type": "ListItem",
                    "position": 3,
                    "item": {
                      "@type": "WebPage",
                      "name": "Chargé d'affaires externalisé - ELVARRA",
                      "url": "https://www.elvarra.fr/prestations/charge-d-affaires-externalise",
                      "description": "Externalisez votre gestion d'affaires BTP, du chiffrage au suivi commercial et économique de vos opérations, en Île-de-France. "
                    }
                  },
                  {
                    "@type": "ListItem",
                    "position": 4,
                    "item": {
                      "@type": "WebPage",
                      "name": "Contact",
                      "url": "https://www.elvarra.fr/contact",
                      "description": "Contactez Elvarra pour un renseignement ou une future collaboration dans votre projet d'externalisation."
                    }
                  }
                ]
              })
            }}
          />
        </head>
      <body className={inter.className + " bg-white"}>
        <NotificationProvider>
          <AnalyticsTracker />
            <Navigation />
              <main className="clearbg">{children}</main>
            <Footer />
          <PaymentStatusWrapper />
        </NotificationProvider>
      </body>
    </html>
  );
}
