import type { MetadataRoute } from 'next';
import { APP_CONFIG } from '@/lib/config';
import { GUIDE_ARTICLES } from '@/lib/content/guides';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = APP_CONFIG.appUrl;
  const now = new Date();
  const locales = ['fa', 'en'] as const;

  const staticPaths = ['', '/stats', '/guides', '/methodology', '/privacy'];
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const p of staticPaths) {
      entries.push({
        url: `${base}/${locale}${p}`,
        lastModified: now,
        changeFrequency: p === '' || p === '/stats' ? 'daily' : 'weekly',
        priority: p === '' ? 1.0 : 0.8,
        alternates: {
          languages: {
            fa: `${base}/fa${p}`,
            en: `${base}/en${p}`,
          },
        },
      });
    }

    for (const article of GUIDE_ARTICLES) {
      entries.push({
        url: `${base}/${locale}/guides/${article.slug}`,
        lastModified: new Date(article.publishedAt),
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: {
          languages: {
            fa: `${base}/fa/guides/${article.slug}`,
            en: `${base}/en/guides/${article.slug}`,
          },
        },
      });
    }
  }

  return entries;
}
