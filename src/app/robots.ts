import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/kassa', '/varukorg', '/order/', '/mina-sidor', '/logga-in', '/skapa-konto'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
