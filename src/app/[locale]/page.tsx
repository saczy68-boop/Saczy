import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AdSlot } from '@/components/ads/AdSlot';
import { SpeedTestLab } from '@/components/speedtest/SpeedTestLab';
import { APP_CONFIG } from '@/lib/config';
import { nodeRepo } from '@/lib/db';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { isValidLocale } from '@/lib/i18n/types';
import { resolveNetworkInfo } from '@/lib/network/geoip';

export const dynamic = 'force-dynamic';

export default async function HomeLocalePage(context: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await context.params;
  if (!isValidLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const reqHeaders = await headers();
  const initialNetwork = await resolveNetworkInfo(reqHeaders);

  const initialNodes = nodeRepo.listActiveNodes().map((node) => ({
    ...node,
    limits: {
      maxDownloadChunkBytes: APP_CONFIG.limits.maxDownloadChunkBytes,
      maxUploadChunkBytes: APP_CONFIG.limits.maxUploadChunkBytes,
      maxSessionDownloadBytes: APP_CONFIG.limits.maxSessionDownloadBytes,
      maxSessionUploadBytes: APP_CONFIG.limits.maxSessionUploadBytes,
      maxPhaseDurationMs: APP_CONFIG.limits.maxPhaseDurationMs,
    },
  }));

  return (
    <>
      <SpeedTestLab
        locale={locale}
        dict={dict}
        initialNodes={initialNodes}
        initialNetwork={initialNetwork}
      />

      {/* Concise crawlable knowledge & internal linking band below the tester */}
      <section className="mx-auto mt-6 max-w-5xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-6 md:grid-cols-3 lg:col-span-8 dark:border-slate-800 dark:bg-[#0b0f17]">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {locale === 'fa' ? 'اندازه‌گیری تدریجی واقعی' : 'Progressive Real Measurements'}
              </h2>
              <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-400">
                {locale === 'fa'
                  ? 'برخلاف تست‌های تک‌فایل، سرعت در حجم‌های ۱۰۰ کیلوبایت تا ۱۰ مگابایت سنجیده شده و با صدک ۹۰ گزارش می‌شود.'
                  : 'Throughput is sampled across progressive payload sizes and summarized at the 90th percentile.'}
              </p>
              <Link
                href={`/${locale}/methodology`}
                className="mt-3 inline-block text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-400"
              >
                {dict.nav.methodology}
              </Link>
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {locale === 'fa' ? 'آمار واقعی و ناشناس' : 'Verified Anonymous Statistics'}
              </h2>
              <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-400">
                {locale === 'fa'
                  ? 'آمار شبکه فقط از تست‌های واقعی ثبت‌شده استخراج می‌شود و بدون رسیدن به حد نصاب نمونه، نتیجه‌گیری ارائه نمی‌شود.'
                  : 'Aggregates strictly reflect real completed measurements with explicit sample counts and zero synthetic benchmarks.'}
              </p>
              <Link
                href={`/${locale}/stats`}
                className="mt-3 inline-block text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-400"
              >
                {dict.nav.stats}
              </Link>
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {locale === 'fa' ? 'راهنمای بهبود کیفیت خط' : 'Network Optimization Guides'}
              </h2>
              <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-400">
                {locale === 'fa'
                  ? 'درباره تأخیر هنگام بار، نوسان پینگ و تفاوت مسیریابی داخلی و بین‌الملل مقالات تخصصی بخوانید.'
                  : 'Learn how idle latency, jitter, bufferbloat, and domestic vs. international routing shape internet quality.'}
              </p>
              <Link
                href={`/${locale}/guides`}
                className="mt-3 inline-block text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-400"
              >
                {dict.nav.guides}
              </Link>
            </div>
          </div>

          <div className="hidden lg:col-span-4 lg:flex lg:items-center">
            <AdSlot slotKey="AD-02" locale={locale} dict={dict} />
          </div>
        </div>
      </section>
    </>
  );
}
