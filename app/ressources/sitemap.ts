import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

// Chemin public d'un article : /ressources/[slug]
const ARTICLE_PATH = '/ressources';

export default async function articlesSitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.elvarra.fr';

  try {
    // Récupérer tous les articles publiés
    const articles = await prisma.article.findMany({
      where: {
        isPublished: true,
      },
      select: {
        slug: true,
        updatedAt: true,
        isMarketing: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    // Générer le sitemap des articles
    return articles.map((article) => ({
      url: `${baseUrl}${ARTICLE_PATH}/${article.slug}`,
      lastModified: article.updatedAt,
      changeFrequency: 'monthly' as const,
      // Les articles « marketing » (mis en avant) sont prioritaires
      priority: article.isMarketing ? 0.8 : 0.6,
    }));
  } catch (error) {
    console.error('Erreur lors de la génération du sitemap des articles:', error);
    return [];
  }
}