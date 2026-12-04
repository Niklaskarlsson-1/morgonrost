import type { MetadataRoute } from 'next';
import { CATEGORIES, PRODUCTS } from '@/lib/catalog';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/produkter`, changeFrequency: 'daily', priority: 0.9 },
    ...CATEGORIES.map((c) => ({ url: `${SITE_URL}/produkter?kategori=${c.id}`, changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...PRODUCTS.map((p) => ({ url: `${SITE_URL}/produkt/${p.slug}`, changeFrequency: 'weekly' as const, priority: 0.7 })),
    { url: `${SITE_URL}/kundservice`, changeFrequency: 'monthly', priority: 0.3 },
  ];
}
