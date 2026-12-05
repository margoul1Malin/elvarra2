import { MetadataRoute } from 'next';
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