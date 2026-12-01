import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { APP_CONFIG } from '@/lib/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { isValidLocale } from '@/lib/i18n/types';

export async function generateMetadata(context: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await context.params;
  if (!isValidLocale(locale)) return {};

  const dict = getDictionary(locale);
  const title =
    locale === 'fa'
      ? 'تست سرعت اینترنت ایران | پینگ، جیتر و دانلود — آزمایشگاه اینترنت ایران'
      : 'Iran Internet Lab | Speed Test, Latency, Jitter & Loaded Latency';

  return {
    title: {
      default: title,
      template: `%s | ${dict.brand.name}`,
    },
    description: dict.brand.description,
    alternates: {
      canonical: `${APP_CONFIG.appUrl}/${locale}`,
      languages: {
        fa: `${APP_CONFIG.appUrl}/fa`,
        en: `${APP_CONFIG.appUrl}/en`,
      },
    },
    openGraph: {
      title,
      description: dict.brand.description,
      locale: locale === 'fa' ? 'fa_IR' : 'en_US',
      type: 'website',
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const dir = locale === 'fa' ? 'rtl' : 'ltr';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: dict.brand.name,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    url: `${APP_CONFIG.appUrl}/${locale}`,
    description: dict.brand.description,
    inLanguage: locale,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <div dir={dir} lang={locale} className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader locale={locale} dict={dict} />
      <main className="flex-1">{children}</main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
