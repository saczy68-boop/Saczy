import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { APP_CONFIG } from '@/lib/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { isValidLocale } from '@/lib/i18n/types';

export async function generateMetadata(context: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await context.params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.methodology.title,
    description: dict.methodology.subtitle,
    alternates: {
      canonical: `${APP_CONFIG.appUrl}/${locale}/methodology`,
      languages: {
        fa: `${APP_CONFIG.appUrl}/fa/methodology`,
        en: `${APP_CONFIG.appUrl}/en/methodology`,
      },
    },
  };
}

export default async function MethodologyPage(context: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await context.params;
  if (!isValidLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const isFa = locale === 'fa';

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {dict.methodology.title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          {dict.methodology.subtitle}
        </p>
      </div>

      <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0b0f17]">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {isFa ? '۱. روش اندازه‌گیری تدریجی (مرحله‌ای)' : '1. Progressive Measurement Model'}
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
            {isFa
              ? 'روش اندازه‌گیری ما از الگوی انتقال مرحله‌ای بسته‌ها (۱۰۰ کیلوبایت، ۱ مگابایت، ۵ مگابایت و ۱۰ مگابایت در محدوده ایمن سرور) و محاسبه صدک ۹۰ (p90) الهام گرفته است تا هم سرعت پاسخ‌دهی در فایل‌های کوچک وب و هم ظرفیت پایدار خط در انتقال‌های بزرگ مشخص شود.'
              : 'Our measurement engine follows a progressive payload size model (100 KB, 1 MB, 5 MB, and 10 MB within safe server caps) and reports the 90th percentile (p90) alongside interquartile distributions.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {isFa ? '۲. تأخیر پایه، نوسان (جیتر) و تأخیر هنگام بار' : '2. Idle Latency, Jitter & Loaded Latency'}
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
            {isFa
              ? 'تأخیر پایه (پینگ بی‌بار) از میانه ۱۲ درخواست سبک HTTPS (پس از ۲ درخواست گرم‌سازی و با هدر no-store) محاسبه می‌شود. نوسان تأخیر (جیتر) میانگین اختلاف مطلق بین نمونه‌های پیاپی است. هم‌زمان با تست دانلود و آپلود نیز درخواست‌های پینگ موازی ارسال می‌شود تا تأخیر هنگام بار (نشانگر Bufferbloat) ثبت گردد.'
              : 'Idle latency uses the median of 12 sequential no-store HTTPS probes (after discarding 2 initial warm-up requests). Jitter is the mean consecutive absolute delta. Concurrent probes during download and upload measure latency under load (Bufferbloat).'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {isFa ? '۳. محدودیت‌های شفاف نسخه فعلی (از دست رفتن بسته‌ها و تشخیص شبکه)' : '3. Phase 1 Technical Boundaries (Packet Loss & GeoIP)'}
          </h2>
          <ul className="list-disc space-y-2 ps-5 text-sm leading-7 text-slate-700 dark:text-slate-300">
            <li>
              {isFa
                ? 'از دست رفتن بسته‌ها (Packet Loss): مرورگرها در درخواست‌های Fetch/HTTP از پروتکل TCP استفاده می‌کنند که بسته‌های گم‌شده را پنهان و بازارسال می‌کند. سنجش واقعی Packet Loss نیازمند WebRTC DataChannel (UDP) و سرور Echo است که برای فازهای بعدی برنامه‌ریزی شده و در نسخه فعلی هیچ عدد تخمینی یا ساختگی نمایش داده نمی‌شود.'
                : 'Packet Loss: Browser HTTP/Fetch runs over TCP, which masks packet loss via retransmission. True browser Packet Loss requires WebRTC DataChannel (UDP) scheduled for a future phase; no synthetic estimate is shown in Phase 1.'}
            </li>
            <li>
              {isFa
                ? 'تشخیص اپراتور/ASN و موقعیت تقریبی: تنها با پایگاه داده محلی GeoLite2 (در صورت پیکربندی) انجام می‌شود و در اتصال محلی، VPN یا نبود پایگاه داده به‌صورت شفاف «نامشخص» نمایش داده می‌شود.'
                : 'ISP/ASN & Location: Resolved via local GeoLite2 databases when configured. Loopback, VPN, or unconfigured environments explicitly display Unknown.'}
            </li>
            <li>
              {isFa
                ? 'ارزیابی کیفیت اتصال (تماشای ویدیو، بازی آنلاین، تماس تصویری): در نسخه فعلی یک برآورد تجربی مبتنی بر پهنای باند و تأخیر است و بدون احتساب Packet Loss ارائه می‌شود.'
                : 'Network Quality Scores: Labeled as an experimental Phase 1 heuristic derived from bandwidth, idle/loaded latency, and jitter.'}
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
