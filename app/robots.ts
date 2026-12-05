import { MetadataRoute } from 'next';

/**
 * Choix du propriétaire du site : autoriser (true) ou interdire (false) les robots
 * qui collectent des contenus pour entraîner des modèles d'IA.
 * Cela ne concerne pas l'indexation par les moteurs de recherche, ni les robots
 * de recherche / de réponse des assistants (OAI-SearchBot, PerplexityBot…), qui
 * ne sont pas bloqués ici. Le robots.txt est une consigne, pas une garantie.
 */
const ALLOW_AI_TRAINING = true;

const AI_TRAINING_BOTS = ['GPTBot', 'CCBot', 'Google-Extended', 'ClaudeBot'];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.elvarra.fr';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/api/',
          '/profile/',
          '/login',
          '/register',
          // Pages de résultats de recherche / tri internes : pas d'intérêt à les explorer
          '/*?search=',
          '/*?*sort=',
        ],
      },
      // Uniquement si vous refusez l'usage des contenus pour l'entraînement des modèles
      ...(ALLOW_AI_TRAINING
        ? []
        : [
            {
              userAgent: AI_TRAINING_BOTS,
              disallow: '/',
            },
          ]),
    ],
    sitemap: [
      `${baseUrl}/sitemap.xml`,
      `${baseUrl}/ressources/sitemap.xml`,
      `${baseUrl}/categories/sitemap.xml`,
    ],
    host: baseUrl,
  };
}