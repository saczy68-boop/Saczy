import Link from 'next/link';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/types';

interface SiteFooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function SiteFooter({ locale, dict }: SiteFooterProps) {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-[#0b0f17]">
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 dark:text-slate-400">
        <p>{dict.footer.rights}</p>
        <div className="flex flex-wrap items-center gap-5">
          <Link href={`/${locale}/stats`} className="hover:text-slate-900 dark:hover:text-slate-200">
            {dict.footer.statsLink}
          </Link>
          <Link href={`/${locale}/methodology`} className="hover:text-slate-900 dark:hover:text-slate-200">
            {dict.footer.methodologyLink}
          </Link>
          <Link href={`/${locale}/privacy`} className="hover:text-slate-900 dark:hover:text-slate-200">
            {dict.footer.privacyLink}
          </Link>
        </div>
      </div>
    </footer>
  );
}
