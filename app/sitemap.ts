import { MetadataRoute } from 'next';

// Date de dernière modification de chaque page : à mettre à jour quand son contenu change.
// (Une date toujours égale à « maintenant » n'apporte aucune information aux moteurs.)
const LAST_UPDATE = '2026-12-04';

type Entry = {
  path: string;
  priority: number;
  changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  lastModified?: string;
};

const PAGES: Entry[] = [
  { path: '', priority: 1.0, changeFrequency: 'monthly' },

  // Prestations
  { path: '/prestations/conducteur-de-travaux-externalise', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/prestations/chef-de-chantier-externalise', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/prestations/charge-d-affaires-externalise', priority: 0.9, changeFrequency: 'monthly' },

  // Pages commerciales
  { path: '/renfort-travaux-alternative-recrutement', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/fonctionnement-tarifs', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/etudes-conseil-amo', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/donneurs-ordre-appels-offres', priority: 0.7, changeFrequency: 'monthly' },

  // Institutionnel
  { path: '/a-propos', priority: 0.6, changeFrequency: 'yearly' },
  { path: '/contact', priority: 0.8, changeFrequency: 'yearly' },

  // Éditorial (les articles et catégories sont dans /ressources/sitemap.xml et /categories/sitemap.xml)
  { path: '/ressources', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/categories', priority: 0.4, changeFrequency: 'weekly' },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.elvarra.fr';

  return PAGES.map(({ path, priority, changeFrequency, lastModified }) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(lastModified ?? LAST_UPDATE),
    changeFrequency,
    priority,
  }));
}