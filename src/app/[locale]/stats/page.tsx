import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StatsClientView } from '@/components/stats/StatsClientView';
import { APP_CONFIG } from '@/lib/config';
import { nodeRepo, statsRepo } from '@/lib/db';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { isValidLocale } from '@/lib/i18n/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata(context: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await context.params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.stats.title,
    description: dict.stats.subtitle,
    alternates: {
      canonical: `${APP_CONFIG.appUrl}/${locale}/stats`,
      languages: {
        fa: `${APP_CONFIG.appUrl}/fa/stats`,
        en: `${APP_CONFIG.appUrl}/en/stats`,
      },
    },
  };
}

export default async function StatsPage(context: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await context.params;
  if (!isValidLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const initialOverview = statsRepo.getOverview(30, null);
  const nodes = nodeRepo.listActiveNodes();

  return (
    <StatsClientView
      locale={locale}
      dict={dict}
      initialOverview={initialOverview}
      nodes={nodes}
      minPublicStatsSamples={APP_CONFIG.minPublicStatsSamples}
    />
  );
}
