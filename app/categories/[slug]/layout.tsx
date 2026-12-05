import type { Metadata } from 'next';
import { cache } from 'react';
import { prisma } from '@/lib/prisma';
import JsonLd from '@/components/json-ld';
import { graph, breadcrumb, page } from '@/lib/seo';

interface CategoryLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

// Une seule requête par rendu, partagée entre generateMetadata et le layout
const getCategory = cache(async (slug: string) => {
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return null;

  const articleCount = await prisma.article.count({
    where: { isPublished: true, categoryIds: { has: category.id } },
  });

  return { ...category, articleCount };
});

export async function generateMetadata({ params }: CategoryLayoutProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    const category = await getCategory(slug);

    if (!category) {
      return {
        title: 'Catégorie introuvable – ELVARRA',
        description: "La catégorie demandée n'existe pas.",
        robots: { index: false, follow: false },
      };
    }

    const path = `/categories/${category.slug}`;
    const title = category.seoTitle || `${category.name} : conseils et ressources – ELVARRA`;
    const description =
      category.seoDesc ||
      category.description ||
      `Articles et conseils ELVARRA sur la thématique « ${category.name} » pour les entreprises du bâtiment.`;
    const image = category.seoImg || '/LogoElvarra.png';

    return {
      title,
      description,
      keywords: category.seoKeywords || undefined,
      alternates: { canonical: path },
      // Une catégorie sans article publié est une page vide : on la garde hors de l'index
      ...(category.articleCount === 0 && { robots: { index: false, follow: true } }),
      openGraph: {
        type: 'website',
        locale: 'fr_FR',
        siteName: 'Elvarra',
        url: path,
        title,
        description,
        images: [{ url: image, width: 1200, height: 630, alt: title }],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [image],
      },
    };
  } catch (error) {
    console.error('Erreur lors de la génération des métadonnées de catégorie:', error);
    return {
      title: 'Catégories – ELVARRA',
      description: 'Découvrez nos conseils par thématique.',
    };
  }
}

// Le <main> est fourni par le layout racine.
export default async function CategoryLayout({ children, params }: CategoryLayoutProps) {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) return <>{children}</>;

  const path = `/categories/${category.slug}`;

  return (
    <>
      <JsonLd
        data={graph(
          page('CollectionPage', {
            name: category.name,
            description: category.description || `Articles et conseils sur la thématique « ${category.name} ».`,
            path,
          }),
          breadcrumb({ name: 'Catégories', path: '/categories' }, { name: category.name, path })
        )}
      />
      {children}
    </>
  );
}