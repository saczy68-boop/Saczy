export interface GuideArticle {
  slug: string;
  publishedAt: string;
  readTimeMin: number;
  fa: {
    title: string;
    description: string;
    sections: Array<{ heading: string; paragraphs: string[] }>;
    faqs: Array<{ q: string; a: string }>;
  };
  en: {
    title: string;
    description: string;
    sections: Array<{ heading: string; paragraphs: string[] }>;
    faqs: Array<{ q: string; a: string }>;
  };
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: 'ping-jitter-bufferbloat-explained',
    publishedAt: '2026-12-01',
    readTimeMin: 5,
    fa: {
      title: 'تفاوت تأخیر (پینگ)، نوسان (جیتر) و Bufferbloat و تأثیر آن‌ها بر بازی و تماس تصویری',
      description: 'چرا اینترنت با سرعت دانلود بالا همچنان در بازی آنلاین لگ دارد؟ بررسی علمی تأخیر پایه، تأخیر هنگام بار و نوسان تأخیر.',
      sections: [
        {
          heading: 'تأخیر پایه (پینگ بی‌بار) چیست؟',
          paragraphs: [
            'تأخیر یا پینگ (Latency) مدت زمانی است که طول می‌کشد یک بسته کوچک داده از دستگاه شما به سرور تست برسد و پاسخ اولیه آن بازگردد. این شاخص با واحد میلی‌ثانیه (ms) اندازه‌گیری می‌شود و در زمان بی‌باری خط، کمترین تأخیر ممکن مسیر شبکه شما را نشان می‌دهد.',
            'برای کاربران اینترنت ایران، تأخیر تا سرورهای داخلی معمولاً بسیار کمتر از سرورهای اروپایی است؛ زیرا مسافت فیزیکی و تعداد گام‌های مسیریابی بین‌الملل کمتر است.',
          ],
        },
        {
          heading: 'نوسان تأخیر (جیتر) و اهمیت پایداری خط',
          paragraphs: [
            'جیتر میزان نوسان بین پینگ‌های متوالی است. اگر تأخیر شما یک لحظه ۴۰ میلی‌ثانیه و لحظه بعد ۱۲۰ میلی‌ثانیه باشد، میانگین ممکن است قابل قبول به نظر برسد اما تماس صوتی و تصویری دچار بریدگی و بازی آنلاین دچار ناپایداری حرکت (Rubberbanding) می‌شود.',
          ],
        },
        {
          heading: 'تأخیر هنگام بار (Loaded Latency) و پدیده Bufferbloat',
          paragraphs: [
            'بسیاری از مودم‌ها و روترها زمانی که خط دانلود یا آپلود پر می‌شود، بسته‌های کوچک را در صف‌های طولانی نگه می‌دارند. در آزمایشگاه اینترنت ایران، هم‌زمان با تست دانلود و آپلود درخواست‌های پینگ مجدد ارسال می‌شود تا مشخص شود آیا تحت بار ترافیک سنگین، تأخیر خط شما جهش شدید دارد یا خیر.',
          ],
        },
      ],
      faqs: [
        {
          q: 'چقدر تأخیر برای بازی آنلاین مناسب است؟',
          a: 'به‌طور کلی تأخیر زیر ۵۰ میلی‌ثانیه با نوسان کمتر از ۱۰ میلی‌ثانیه تجربه بسیار روانی ایجاد می‌کند؛ برای سرورهای اروپایی از ایران معمولاً بازه ۶۰ تا ۹۰ میلی‌ثانیه قابل قبول محسوب می‌شود.',
        },
        {
          q: 'چگونه Bufferbloat را کاهش دهیم؟',
          a: 'فعال‌سازی مدیریت صف هوشمند (SQM / CAKE یا fq_codel) در روتر و محدود کردن اندک حداکثر پهنای باند روی روتر از پر شدن صف مودم جلوگیری می‌کند.',
        },
      ],
    },
    en: {
      title: 'Ping, Jitter, and Loaded Latency (Bufferbloat) Explained',
      description: 'Why a high-Mbps connection can still lag in gaming or video calls: understanding idle latency, jitter, and latency under load.',
      sections: [
        {
          heading: 'What Is Idle Latency (Ping)?',
          paragraphs: [
            'Latency measures the round-trip time in milliseconds (ms) for a small network request to travel from your browser to a test server and return. Measuring latency while the line is quiet establishes your baseline routing delay.',
          ],
        },
        {
          heading: 'Why Jitter Matters More Than Peak Speed for Real-Time Apps',
          paragraphs: [
            'Jitter captures the variation between consecutive latency samples. Even a 50 Mbps line feels unstable during Zoom/Meet calls or online matches if latency jumps erratically by 30–80 ms every second.',
          ],
        },
        {
          heading: 'Loaded Latency & Bufferbloat',
          paragraphs: [
            'Many consumer routers queue too many packets when your upload or download reaches capacity. By firing lightweight latency probes concurrently during download and upload phases, we expose latency spikes caused by router bufferbloat.',
          ],
        },
      ],
      faqs: [
        {
          q: 'What is a good loaded latency delta?',
          a: 'Ideally loaded latency stays within +20 ms to +30 ms of your idle latency. Spikes of +100 ms or higher usually indicate router bufferbloat.',
        },
      ],
    },
  },
  {
    slug: 'progressive-speed-test-vs-single-file',
    publishedAt: '2026-12-01',
    readTimeMin: 4,
    fa: {
      title: 'چرا تست سرعت مرحله‌ای با دانلود تک‌فایل متفاوت است؟',
      description: 'آشنایی با روش اندازه‌گیری تدریجی بسته‌ها (۱۰۰ کیلوبایت تا ۱۰ مگابایت) و محاسبه صدک ۹۰ به‌جای نمایش قله لحظه‌ای.',
      sections: [
        {
          heading: 'تأثیر TCP Slow Start بر وب‌گردی واقعی',
          paragraphs: [
            'هنگامی که یک صفحه وب باز می‌کنید، مرورگر ده‌ها فایل کوچک ۱۰۰ کیلوبایتی تا ۱ مگابایتی دریافت می‌کند. در ابتدای هر اتصال TCP، پنجره ارسال داده به‌تدریج باز می‌شود. بنابراین اندازه‌گیری بسته‌های کوچک نشان می‌دهد اینترنت شما در کارهای روزمره چقدر چابک است.',
          ],
        },
        {
          heading: 'چرا صدک ۹۰ (p90) از میانگین ساده‌تر و واقعی‌تر است؟',
          paragraphs: [
            'میانگین ساده تحت تأثیر کندی شروع اتصال یا نوسان لحظه‌ای افت می‌کند و حداکثر سرعت لحظه‌ای هم می‌تواند گمراه‌کننده باشد. استفاده از صدک ۹۰ نشان می‌دهد حداکثر سرعت پایداری که اتصال شما به‌طور واقعی قادر به ارائه آن است چقدر است.',
          ],
        },
      ],
      faqs: [
        {
          q: 'چرا عدد تست با سرعت برنامه‌های مدیریت دانلود متفاوت است؟',
          a: 'برنامه‌های مدیریت دانلود معمولاً اتصال‌های متعدد طولانی با بهینه‌سازی سیستم‌عامل باز می‌کنند، در حالی که تست مرحله‌ای رفتار واقعی مرورگر در انتقال‌های کوتاه و متوسط را نیز می‌سنجد.',
        },
      ],
    },
    en: {
      title: 'Progressive Multi-Size Speed Tests vs. Single Large Downloads',
      description: 'How stepping from 100 KB to 10 MB payloads and computing the 90th percentile reflects real-world browsing and streaming.',
      sections: [
        {
          heading: 'TCP Slow-Start and Small Web Assets',
          paragraphs: [
            'Most everyday web traffic consists of small API calls, stylesheets, and images rather than multi-gigabyte ISOs. Testing smaller payloads exposes how quickly TCP congestion windows ramp up on your connection.',
          ],
        },
        {
          heading: 'Why We Report the 90th Percentile (p90)',
          paragraphs: [
            'Reporting the raw maximum spike exaggerates short-lived bursts, while a plain average is dragged down by slow-start ramp-up. The 90th percentile balances both to reflect sustainable peak throughput.',
          ],
        },
      ],
      faqs: [
        {
          q: 'Why might browser tests differ slightly from desktop CLI tools?',
          a: 'Browsers run inside HTTP/TLS sandboxes and share CPU scheduling with tabs, which introduces minor overhead compared to native socket tools.',
        },
      ],
    },
  },
  {
    slug: 'iran-domestic-vs-international-routing',
    publishedAt: '2026-12-01',
    readTimeMin: 6,
    fa: {
      title: 'تفاوت سرعت و تأخیر سرورهای داخلی ایران با سرورهای خارج از کشور',
      description: 'بررسی فنی مسیریابی شبکه، درگاه‌های بین‌الملل، تأثیر VPN و علت تفاوت نتایج تست روی سرور داخلی و اروپا.',
      sections: [
        {
          heading: 'مسیریابی داخلی در برابر ترانزیت بین‌الملل',
          paragraphs: [
            'ترافیک بین کاربران ایران و مراکز داده داخل کشور از طریق نقاط تبادل ترافیک داخلی (IXP) جابه‌جا می‌شود و معمولاً تأخیر پایین‌تر و سرعت بالاتری دارد. در مقابل، اتصال به سرورهای اروپا یا خاورمیانه از مسیرهای فیبر بین‌المللی و دروازه‌های مرزی عبور می‌کند.',
          ],
        },
        {
          heading: 'تأثیر VPN و پراکسی بر نتایج تست سرعت',
          paragraphs: [
            'اگر هنگام اجرای تست از VPN استفاده کنید، تمام بسته‌ها ابتدا به سرور واسط می‌روند، رمزنگاری می‌شوند و سپس به سرور تست می‌رسند. در این حالت تشخیص اپراتور و موقعیت تقریبی نیز به‌جای اپراتور واقعی شما، مرکز داده سرور VPN را نشان خواهد داد.',
          ],
        },
      ],
      faqs: [
        {
          q: 'برای سنجش واقعی اینترنت خط خانگی چه کار کنیم؟',
          a: 'پیش از شروع تست، VPN و دانلودهای پس‌زمینه را خاموش کنید و در صورت امکان با کابل شبکه (Ethernet) یا نزدیک مودم تست بگیرید.',
        },
      ],
    },
    en: {
      title: 'Domestic vs. International Routing Behavior for Iranian Networks',
      description: 'Understanding local IXP routing, international transit hops, CGNAT, and how VPNs affect speed test accuracy and GeoIP lookup.',
      sections: [
        {
          heading: 'Local Peering vs. International Transit',
          paragraphs: [
            'Traffic routed to domestic servers inside Iran stays within local internet exchange points (IXPs), yielding lower RTT. International connections traverse cross-border fiber gateways, adding propagation delay and potential international congestion.',
          ],
        },
        {
          heading: 'How VPNs Affect Speed Tests and ISP Detection',
          paragraphs: [
            'Running a speed test over a VPN measures the tunnel endpoint rather than your direct ISP path, and causes GeoIP/ASN lookup to report the VPN provider instead of your local carrier.',
          ],
        },
      ],
      faqs: [
        {
          q: 'Why does approximate city sometimes show Tehran for mobile users elsewhere?',
          a: 'Mobile carriers frequently route traffic through centralized regional or national packet gateways, so IP geolocation reflects the gateway rather than physical tower location.',
        },
      ],
    },
  },
];

export function getGuideBySlug(slug: string): GuideArticle | null {
  return GUIDE_ARTICLES.find((g) => g.slug === slug) || null;
}
