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
    title: dict.privacy.title,
    description: dict.privacy.subtitle,
    alternates: {
      canonical: `${APP_CONFIG.appUrl}/${locale}/privacy`,
      languages: {
        fa: `${APP_CONFIG.appUrl}/fa/privacy`,
        en: `${APP_CONFIG.appUrl}/en/privacy`,
      },
    },
  };
}

export default async function PrivacyPage(context: {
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
          {dict.privacy.title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          {dict.privacy.subtitle}
        </p>
      </div>

      <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0b0f17]">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {isFa ? '۱. عدم ذخیره نشانی IP کامل' : '1. Zero Full-IP Storage'}
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
            {isFa
              ? 'نشانی IP شما تنها به‌صورت موقت در حافظه (RAM) و در لحظه اجرای تست برای جلوگیری از سوءاستفاده (محدودیت نرخ درخواست) و استعلام نام اپراتور/ASN از پایگاه داده محلی استفاده می‌شود. IP کامل هرگز در پایگاه داده نتایج ثبت نمی‌شود.'
              : 'Your full IP address is processed transiently in RAM solely for rate-limiting and local GeoIP/ASN lookup. It is never written to our results database.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {isFa ? '۲. داده‌های ذخیره‌شده و مدت نگهداری' : '2. Stored Fields & 90-Day Retention'}
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
            {isFa
              ? `هر تست تکمیل‌شده فقط با یک شناسه تصادفی، مقادیر سرعت، تأخیر و نوسان، شناسه سرور تست، نام کلی اپراتور/ASN، کد کشور یا شهر تقریبی و نوع کلی دستگاه (موبایل یا دسکتاپ) ذخیره می‌شود. رکوردهای منفرد پس از ${APP_CONFIG.dataRetentionDays} روز به‌طور خودکار حذف می‌شوند و فقط آمار تجمیعی بدون هویت باقی می‌ماند.`
              : `Completed tests store only a random result ID, speed/latency/jitter metrics, active node ID, optional ISP/ASN/approximate city, and generic device class (mobile/desktop). Individual records automatically expire after ${APP_CONFIG.dataRetentionDays} days, leaving only anonymous daily aggregates.`}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {isFa ? '۳. تبلیغات و کوکی‌ها' : '3. Ads & Cookies'}
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
            {isFa
              ? 'اجرای تست سرعت نیازی به ثبت‌نام یا کوکی ردیابی ندارد. آمار نمایش و کلیک جایگاه‌های تبلیغاتی به‌صورت تجمیعی و بدون اطلاعات شخصی ثبت می‌شود و در زمان اجرای تست هیچ محتوای تبلیغاتی اضافه‌ای بارگذاری نمی‌شود تا بر دقت سنجش تأثیری نگذارد.'
              : 'Running tests requires no account or tracking cookies. Ad slot impressions and clicks are counted in anonymous daily totals, and external ad loading is paused while a test is active.'}
          </p>
        </section>
      </div>
    </div>
  );
}
