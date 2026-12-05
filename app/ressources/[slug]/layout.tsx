import type { Metadata } from 'next';
import { cache } from 'react';
import { prisma } from '@/lib/prisma';
import JsonLd from '@/components/json-ld';
import { SITE_URL, graph, breadcrumb } from '@/lib/seo';

interface ArticleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

// Une seule requête par rendu, partagée entre generateMetadata et le layout.
// Un article non publié est traité comme introuvable (pas de fuite de titre en brouillon).
const getArticle = cache(async (slug: string) => {
  const article = await prisma.article.findUnique({
    where: { slug },
    select: {
      title: true,
      slug: true,
      excerpt: true,
      imageUrl: true,
      isPublished: true,
      seoTitle: true,
      seoDesc: true,
      seoKeywords: true,
      seoImg: true,
      createdAt: true,
      updatedAt: true,
      user: { select: { username: true } },
    },
  });

  return article && article.isPublished ? article : null;
});

const absoluteUrl = (value: string) =>
  value.startsWith('http') ? value : `${SITE_URL}${value.startsWith('/') ? '' : '/'}${value}`;

// Métadonnées dynamiques
export async function generateMetadata({ params }: ArticleLayoutProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    const article = await getArticle(slug);

    if (!article) {
      return {
        title: 'Article introuvable – ELVARRA',
        description: "L'article que vous recherchez n'existe pas.",
        robots: { index: false, follow: false },
      };
    }

    const path = `/ressources/${article.slug}`;
    const title = article.seoTitle || `${article.title} – ELVARRA`;
    const description = article.seoDesc || article.excerpt || undefined;
    const image = article.seoImg || article.imageUrl || '/LogoElvarra.png';
    const authors = article.user ? [article.user.username] : undefined;

    return {
      title,
      description,
      keywords: article.seoKeywords || undefined,
      authors: authors?.map((name) => ({ name })),
      alternates: { canonical: path },
      openGraph: {
        type: 'article',
        locale: 'fr_FR',
        siteName: 'Elvarra',
        url: path,
        title,
        description,
        images: [{ url: image, width: 1200, height: 630, alt: title }],
        authors,
        publishedTime: article.createdAt.toISOString(),
        modifiedTime: article.updatedAt.toISOString(),
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [image],
      },
    };
  } catch (error) {
    console.error('Erreur lors de la génération des métadonnées:', error);
    return {
      title: 'Ressources – ELVARRA',
      description: 'Conseils et ressources pour les entreprises du bâtiment.',
    };
  }
}

// Le <main> est fourni par le layout racine.
// Les données structurées doivent correspondre à ce qui est visible sur la page
// (titre, auteur, dates de publication et de mise à jour).
export default async function ArticleLayout({ children, params }: ArticleLayoutProps) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) return <>{children}</>;

  const path = `/ressources/${article.slug}`;
  const image = article.seoImg || article.imageUrl;

  return (
    <>
      <JsonLd
        data={graph(
          {
            '@type': 'Article',
            '@id': `${SITE_URL}${path}#article`,
            headline: article.title,
            description: article.seoDesc || article.excerpt || undefined,
            ...(image && { image: [absoluteUrl(image)] }),
            datePublished: article.createdAt.toISOString(),
            dateModified: article.updatedAt.toISOString(),
            inLanguage: 'fr-FR',
            author: article.user
              ? { '@type': 'Person', name: article.user.username }
              : { '@type': 'Organization', name: 'ELVARRA', url: SITE_URL },
            publisher: {
              '@type': 'Organization',
              name: 'ELVARRA',
              url: SITE_URL,
              logo: { '@type': 'ImageObject', url: `${SITE_URL}/LogoElvarra.png` },
            },
            mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}${path}` },
          },
          breadcrumb({ name: 'Ressources', path: '/ressources' }, { name: article.title, path })
        )}
      />
      {children}
    </>
  );
}