import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans, Vazirmatn } from 'next/font/google';
import type { ReactNode } from 'react';
import { APP_CONFIG } from '@/lib/config';
import './globals.css';

const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-vazir',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(APP_CONFIG.appUrl),
  title: 'Iran Internet Lab — تست سرعت و کیفیت اینترنت ایران',
  description:
    'سنجش واقعی سرعت دانلود، آپلود، تأخیر، نوسان و تأخیر هنگام بار با تمرکز بر کاربران ایران — Iran Internet Lab.',
  openGraph: {
    type: 'website',
    siteName: 'Iran Internet Lab',
    title: 'Iran Internet Lab — تست سرعت و کیفیت اینترنت ایران',
    description:
      'سنجش واقعی سرعت دانلود، آپلود، تأخیر، نوسان و تأخیر هنگام بار با تمرکز بر کاربران ایران.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Iran Internet Lab — تست سرعت و کیفیت اینترنت ایران',
    description:
      'سنجش واقعی سرعت دانلود، آپلود، تأخیر، نوسان و تأخیر هنگام بار با تمرکز بر کاربران ایران.',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      suppressHydrationWarning
      className={`${vazirmatn.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-cyan-500/20 selection:text-cyan-700 dark:selection:text-cyan-300">
        {children}
      </body>
    </html>
  );
}
