import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { APP_CONFIG } from '@/lib/config';
import { GUIDE_ARTICLES } from '@/lib/content/guides';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { isValidLocale } from '@/lib/i18n/types';

export async function generateMetadata(context: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await context.params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.guides.title,
    description: dict.guides.subtitle,
    alternates: {
      canonical: `${APP_CONFIG.appUrl}/${locale}/guides`,
      languages: {
        fa: `${APP_CONFIG.appUrl}/fa/guides`,
        en: `${APP_CONFIG.appUrl}/en/guides`,
      },
    },
  };
}

export default async function GuidesIndexPage(context: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await context.params;
  if (!isValidLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {dict.guides.title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          {dict.guides.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {GUIDE_ARTICLES.map((article) => {
          const content = article[locale];
          return (
            <article
              key={article.slug}
              className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0b0f17]"
            >
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <time dateTime={article.publishedAt}>{article.publishedAt}</time>
                <span aria-hidden="true">·</span>
                <span>
                  {article.readTimeMin} {locale === 'fa' ? 'دقیقه مطالعه' : 'min read'}
                </span>
              </div>
              <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                <Link
                  href={`/${locale}/guides/${article.slug}`}
                  className="hover:text-cyan-700 dark:hover:text-cyan-400"
                >
                  {content.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                {content.description}
              </p>
              <Link
                href={`/${locale}/guides/${article.slug}`}
                className="mt-4 inline-block text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-400"
              >
                {dict.guides.readArticle}
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
