import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export default async function categoriesSitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.elvarra.fr';

  try {
    // Récupérer toutes les catégories
    const categories = await prisma.category.findMany({
      select: {
        id: true,
        slug: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    // Compter les articles publiés par catégorie
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const articleCount = await prisma.article.count({
          where: {
            categoryIds: { has: category.id },
            isPublished: true,
          },
        });
        return { ...category, articleCount };
      })
    );

    // Une catégorie sans article est une page vide : on ne la soumet pas aux moteurs
    return categoriesWithCount
      .filter((category) => category.articleCount > 0)
      .map((category) => ({
        url: `${baseUrl}/categories/${category.slug}`,
        lastModified: category.updatedAt,
        changeFrequency: 'weekly' as const,
        // Priorité basée sur le nombre d'articles
        priority: Math.min(0.6, 0.3 + category.articleCount * 0.05),
      }));
  } catch (error) {
    console.error('Erreur lors de la génération du sitemap des catégories:', error);
    return [];
  }
}