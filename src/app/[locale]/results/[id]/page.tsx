import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NetworkQualityPanel } from '@/components/speedtest/NetworkQualityPanel';
import { nodeRepo, testResultRepo } from '@/lib/db';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { isValidLocale } from '@/lib/i18n/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata(context: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await context.params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: `${dict.results.title} #${id}`,
    robots: { index: false, follow: true },
  };
}

export default async function ResultDetailPage(context: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await context.params;
  if (!isValidLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const result = /^[A-Za-z0-9_-]{6,32}$/.test(id) ? testResultRepo.findById(id) : null;

  if (!result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0b0f17]">
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {dict.results.notFoundTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {dict.results.notFoundDesc}
          </p>
          <Link
            href={`/${locale}`}
            className="mt-6 inline-flex h-10 items-center rounded-lg bg-cyan-700 px-5 text-sm font-semibold text-white hover:bg-cyan-800"
          >
            {dict.results.backToTest}
          </Link>
        </div>
      </div>
    );
  }

  const node = nodeRepo.findById(result.nodeId);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {dict.results.title}{' '}
            <span className="font-mono text-cyan-700 dark:text-cyan-400" dir="ltr">
              #{result.id}
            </span>
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {dict.results.testedAt}:{' '}
            <span className="font-mono">
              {new Date(result.createdAt).toLocaleString(locale === 'fa' ? 'fa-IR' : 'en-US')}
            </span>
          </p>
        </div>
        <Link
          href={`/${locale}`}
          className="inline-flex min-h-[44px] items-center rounded-xl bg-cyan-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-cyan-800"
        >
          {dict.results.backToTest}
        </Link>
      </div>

      {/* KPI Summary */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0b0f17]">
        <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse dark:divide-slate-800">
          <div className="p-6">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {dict.test.downloadLabel}
            </div>
            <div className="mt-2 flex items-baseline gap-2" dir="ltr">
              <span className="font-mono text-4xl font-extrabold tracking-tight tabular-nums text-cyan-700 dark:text-cyan-400">
                {result.downloadMbps.toFixed(2)}
              </span>
              <span className="font-mono text-sm font-semibold text-slate-500 dark:text-slate-400">
                {dict.test.unitMbps}
              </span>
            </div>
          </div>
          <div className="p-6">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {dict.test.uploadLabel}
            </div>
            <div className="mt-2 flex items-baseline gap-2" dir="ltr">
              <span className="font-mono text-4xl font-extrabold tracking-tight tabular-nums text-emerald-700 dark:text-emerald-400">
                {result.uploadMbps.toFixed(2)}
              </span>
              <span className="font-mono text-sm font-semibold text-slate-500 dark:text-slate-400">
                {dict.test.unitMbps}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-y divide-slate-200 border-t border-slate-200 sm:grid-cols-4 sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse dark:divide-slate-800 dark:border-slate-800">
          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{dict.test.latencyLabel}</div>
            <div className="mt-1.5 flex items-baseline gap-1.5" dir="ltr">
              <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {result.latencyIdleMedianMs.toFixed(1)}
              </span>
              <span className="font-mono text-xs text-slate-500">{dict.test.unitMs}</span>
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{dict.test.jitterLabel}</div>
            <div className="mt-1.5 flex items-baseline gap-1.5" dir="ltr">
              <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {result.jitterMs.toFixed(1)}
              </span>
              <span className="font-mono text-xs text-slate-500">{dict.test.unitMs}</span>
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{dict.test.loadedLatencyLabel}</div>
            <div className="mt-1.5 flex items-baseline gap-1.5 font-mono text-lg font-bold tabular-nums text-amber-700 dark:text-amber-400" dir="ltr">
              <span>
                {result.latencyLoadedDlMs !== null ? Math.round(result.latencyLoadedDlMs) : '—'}
                {' / '}
                {result.latencyLoadedUlMs !== null ? Math.round(result.latencyLoadedUlMs) : '—'}
              </span>
              <span className="text-xs font-normal text-slate-500">{dict.test.unitMs}</span>
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{dict.test.packetLossLabel}</div>
            <div className="mt-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
              {dict.test.packetLossUnavailable}
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
              {dict.test.packetLossNote}
            </p>
          </div>
        </div>
      </section>

      <NetworkQualityPanel quality={result.networkQuality} dict={dict} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b0f17]">
          <h2 className="border-b border-slate-200 pb-3 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-slate-100">
            {dict.test.networkTitle}
          </h2>
          <dl className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-slate-500">{dict.test.nodeLabel}</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {node ? (locale === 'fa' ? node.nameFa : node.nameEn) : result.nodeId}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-slate-500">{dict.test.ispLabel}</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {result.ispName || dict.test.unknownValue}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-slate-500">{dict.test.asnLabel}</dt>
              <dd className="font-mono text-slate-800 dark:text-slate-200" dir="ltr">
                {result.asn ? `AS${result.asn}` : dict.test.unknownValue}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-slate-500">{dict.test.locationLabel}</dt>
              <dd className="font-medium text-slate-800 dark:text-slate-200">
                {result.approxCity || result.countryCode
                  ? [result.approxCity, result.countryCode].filter(Boolean).join(', ')
                  : dict.test.unknownValue}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-slate-500">{dict.test.ipVersionLabel}</dt>
              <dd className="font-mono text-slate-800 dark:text-slate-200" dir="ltr">
                {result.ipVersion}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
            {dict.results.anonymizedNotice}
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b0f17]">
          <h2 className="border-b border-slate-200 pb-3 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-slate-100">
            {dict.test.bucketChartTitle}
          </h2>
          {result.bucketMetrics.length > 0 ? (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="py-2 text-start font-medium">{dict.test.payloadSizeLabel}</th>
                    <th className="py-2 text-end font-medium">{dict.test.medianLabel}</th>
                    <th className="py-2 text-end font-medium">{dict.test.p90HeaderLabel}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {result.bucketMetrics.map((b, i) => (
                    <tr key={`${b.direction}-${b.sizeLabel}-${i}`}>
                      <td className="py-2 font-mono text-slate-800 dark:text-slate-200" dir="ltr">
                        {b.direction === 'download' ? '↓' : '↑'} {b.sizeLabel}
                      </td>
                      <td className="py-2 text-end font-mono tabular-nums" dir="ltr">
                        {b.medianMbps.toFixed(2)} {dict.test.unitMbps}
                      </td>
                      <td className="py-2 text-end font-mono font-semibold tabular-nums text-cyan-700 dark:text-cyan-400" dir="ltr">
                        {b.p90Mbps.toFixed(2)} {dict.test.unitMbps}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500">—</p>
          )}
        </section>
      </div>
    </div>
  );
}
