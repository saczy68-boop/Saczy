import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AdSlot } from '@/components/ads/AdSlot';
import { APP_CONFIG } from '@/lib/config';
import { getGuideBySlug, GUIDE_ARTICLES } from '@/lib/content/guides';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { isValidLocale } from '@/lib/i18n/types';

export async function generateStaticParams() {
  const locales = ['fa', 'en'];
  return locales.flatMap((locale) =>
    GUIDE_ARTICLES.map((a) => ({ locale, slug: a.slug })),
  );
}

export async function generateMetadata(context: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await context.params;
  if (!isValidLocale(locale)) return {};
  const article = getGuideBySlug(slug);
  if (!article) return {};
  const content = article[locale];
  return {
    title: content.title,
    description: content.description,
    alternates: {
      canonical: `${APP_CONFIG.appUrl}/${locale}/guides/${slug}`,
      languages: {
        fa: `${APP_CONFIG.appUrl}/fa/guides/${slug}`,
        en: `${APP_CONFIG.appUrl}/en/guides/${slug}`,
      },
    },
  };
}

export default async function GuideDetailPage(context: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await context.params;
  if (!isValidLocale(locale)) notFound();
  const article = getGuideBySlug(slug);
  if (!article) notFound();

  const dict = getDictionary(locale);
  const content = article[locale];

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: content.title,
    description: content.description,
    datePublished: article.publishedAt,
    inLanguage: locale,
    author: { '@type': 'Organization', name: 'Iran Internet Lab' },
  };

  const faqLd =
    content.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: content.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }
      : null;

  return (
    <article className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      {faqLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
        />
      )}

      <div>
        <Link
          href={`/${locale}/guides`}
          className="inline-flex min-h-[36px] items-center text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-400"
        >
          {dict.guides.backToGuides}
        </Link>
        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
          <time dateTime={article.publishedAt}>{article.publishedAt}</time>
          <span aria-hidden="true">·</span>
          <span>
            {article.readTimeMin} {locale === 'fa' ? 'دقیقه مطالعه' : 'min read'}
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold leading-snug text-slate-900 sm:text-3xl dark:text-slate-100">
          {content.title}
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
          {content.description}
        </p>
      </div>

      {/* AD-04 In-Article Reserved Slot */}
      <AdSlot slotKey="AD-04" locale={locale} dict={dict} />

      <div className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0b0f17]">
        {content.sections.map((sec, idx) => (
          <section key={idx} className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {sec.heading}
            </h2>
            {sec.paragraphs.map((p, pIdx) => (
              <p key={pIdx} className="text-sm leading-7 text-slate-700 dark:text-slate-300">
                {p}
              </p>
            ))}
          </section>
        ))}

        {content.faqs.length > 0 && (
          <section className="border-t border-slate-200 pt-6 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {dict.guides.faqTitle}
            </h2>
            <dl className="mt-4 space-y-4">
              {content.faqs.map((faq, idx) => (
                <div key={idx} className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                  <dt className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {faq.q}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {faq.a}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </article>
  );
}
