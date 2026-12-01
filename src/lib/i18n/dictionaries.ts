import type { Locale, QualityRating } from './types';

export interface Dictionary {
  brand: {
    name: string;
    shortTag: string;
    description: string;
  };
  nav: {
    speedTest: string;
    stats: string;
    guides: string;
    methodology: string;
    privacy: string;
    switchLang: string;
    toggleTheme: string;
    menuLabel: string;
  };
  test: {
    headline: string;
    subheadline: string;
    startBtn: string;
    stopBtn: string;
    rerunBtn: string;
    shareBtn: string;
    openReportBtn: string;
    copiedShare: string;
    stepLatency: string;
    stepDownload: string;
    stepUpload: string;
    stepSummary: string;
    statusIdle: string;
    statusSession: string;
    statusLatency: string;
    statusDownload: string;
    statusUpload: string;
    statusSaving: string;
    statusCompleted: string;
    statusPaused: string;
    statusBusy: string;
    statusError: string;
    downloadLabel: string;
    uploadLabel: string;
    latencyLabel: string;
    jitterLabel: string;
    loadedLatencyLabel: string;
    loadedDlSub: string;
    loadedUlSub: string;
    bufferbloatDeltaPrefix: string;
    packetLossLabel: string;
    packetLossUnavailable: string;
    packetLossNote: string;
    unitMbps: string;
    unitMs: string;
    p90Note: string;
    idleSubNote: string;
    jitterSubNote: string;
    medianLabel: string;
    minLabel: string;
    maxLabel: string;
    payloadSizeLabel: string;
    p90HeaderLabel: string;
    iqrLabel: string;
    minMaxLabel: string;
    nodeLabel: string;
    nodeInspect: string;
    nodeRegionIran: string;
    nodeRegionIntl: string;
    nodeHealthOnline: string;
    nodeHealthDegraded: string;
    nodeHealthOffline: string;
    nodeOnlyRealNote: string;
    networkTitle: string;
    ispLabel: string;
    asnLabel: string;
    locationLabel: string;
    ipVersionLabel: string;
    unknownValue: string;
    localEnvNote: string;
    approxLocationHint: string;
    privacyQuickNote: string;
    idleHint: string;
    chartsTitle: string;
    liveChartTitle: string;
    bucketChartTitle: string;
    latencyChartTitle: string;
    idlePingLabel: string;
    dlLoadedPingLabel: string;
    ulLoadedPingLabel: string;
    qualityTitle: string;
    qualityExperimentalBadge: string;
    qualityStreaming: string;
    qualityGaming: string;
    qualityVideoCalls: string;
    qualityRatings: Record<QualityRating, string>;
    qualityThresholdNote: string;
    nodeModalTitle: string;
    nodeIdLabel: string;
    nodeEndpoint: string;
    nodeProtocols: string;
    nodeLastChecked: string;
    nodeRtt: string;
    nodeMaxCaps: string;
    close: string;
    savingResult: string;
    resultSaved: string;
    saveFailedNote: string;
    busyRetryHint: string;
    errors: {
      rateLimited: string;
      serverBusy: string;
      sessionExpired: string;
      nodeUnavailable: string;
      networkError: string;
      generic: string;
    };
  };
  stats: {
    title: string;
    subtitle: string;
    totalTests: string;
    avgDownload: string;
    avgUpload: string;
    avgLatency: string;
    avgJitter: string;
    sampleCount: string;
    insufficientTitle: string;
    insufficientDesc: string;
    filterAllNodes: string;
    filter7d: string;
    filter30d: string;
    filter90d: string;
    nodeBreakdownTitle: string;
    ispBreakdownTitle: string;
    noIspData: string;
    anonymizedNote: string;
    dlCol: string;
    ulCol: string;
    latencyCol: string;
    ispCol: string;
  };
  results: {
    title: string;
    notFoundTitle: string;
    notFoundDesc: string;
    testedAt: string;
    backToTest: string;
    anonymizedNotice: string;
  };
  guides: {
    title: string;
    subtitle: string;
    readArticle: string;
    backToGuides: string;
    faqTitle: string;
  };
  methodology: {
    title: string;
    subtitle: string;
  };
  privacy: {
    title: string;
    subtitle: string;
  };
  ads: {
    sponsoredLabel: string;
  };
  footer: {
    rights: string;
    privacyLink: string;
    methodologyLink: string;
    statsLink: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  fa: {
    brand: {
      name: 'آزمایشگاه اینترنت ایران',
      shortTag: 'Iran Internet Lab',
      description: 'سنجش دقیق سرعت دانلود، آپلود، تأخیر، نوسان و کیفیت اتصال اینترنت با تمرکز بر کاربران ایران',
    },
    nav: {
      speedTest: 'تست سرعت',
      stats: 'آمار شبکه',
      guides: 'راهنماها',
      methodology: 'متدولوژی',
      privacy: 'حریم خصوصی',
      switchLang: 'English',
      toggleTheme: 'تغییر ظاهر روشن و تیره',
      menuLabel: 'منوی صفحات',
    },
    test: {
      headline: 'تست سرعت و کیفیت اینترنت',
      subheadline: 'اندازه‌گیری تدریجی سرعت دانلود، سرعت آپلود، تأخیر پایه و تأخیر هنگام بار',
      startBtn: 'شروع تست',
      stopBtn: 'توقف تست',
      rerunBtn: 'اجرای مجدد',
      shareBtn: 'کپی لینک گزارش',
      openReportBtn: 'مشاهده گزارش کامل',
      copiedShare: 'لینک کپی شد',
      stepLatency: '۱. تأخیر پایه',
      stepDownload: '۲. دانلود',
      stepUpload: '۳. آپلود',
      stepSummary: '۴. جمع‌بندی',
      statusIdle: 'آماده برای شروع اندازه‌گیری',
      statusSession: 'در حال برقراری نشست امن با سرور...',
      statusLatency: 'در حال اندازه‌گیری تأخیر پایه و نوسان...',
      statusDownload: 'در حال اندازه‌گیری سرعت دانلود...',
      statusUpload: 'در حال اندازه‌گیری سرعت آپلود...',
      statusSaving: 'در حال ثبت گزارش...',
      statusCompleted: 'اندازه‌گیری کامل شد',
      statusPaused: 'تست توسط شما متوقف شد',
      statusBusy: 'ظرفیت هم‌زمان سرور در این لحظه تکمیل است',
      statusError: 'اجرای تست با خطا مواجه شد',
      downloadLabel: 'سرعت دانلود',
      uploadLabel: 'سرعت آپلود',
      latencyLabel: 'تأخیر (پینگ)',
      jitterLabel: 'نوسان تأخیر (جیتر)',
      loadedLatencyLabel: 'تأخیر هنگام بار',
      loadedDlSub: 'هنگام دانلود',
      loadedUlSub: 'هنگام آپلود',
      bufferbloatDeltaPrefix: 'افزایش تحت بار:',
      packetLossLabel: 'از دست رفتن بسته‌ها',
      packetLossUnavailable: 'ناموجود',
      packetLossNote: 'در نسخه فعلی پشتیبانی نمی‌شود',
      unitMbps: 'Mbps',
      unitMs: 'ms',
      p90Note: 'صدک ۹۰ نمونه‌ها',
      idleSubNote: 'میانه در حالت بی‌بار',
      jitterSubNote: 'میانگین اختلاف تأخیر پیاپی',
      medianLabel: 'میانه',
      minLabel: 'کمینه',
      maxLabel: 'بیشینه',
      payloadSizeLabel: 'حجم بسته',
      p90HeaderLabel: 'صدک ۹۰',
      iqrLabel: 'بازه میانی (۲۵ تا ۷۵٪)',
      minMaxLabel: 'کمینه تا بیشینه',
      nodeLabel: 'سرور تست',
      nodeInspect: 'مشخصات فنی سرور',
      nodeRegionIran: 'ایران',
      nodeRegionIntl: 'بین‌الملل',
      nodeHealthOnline: 'در دسترس',
      nodeHealthDegraded: 'ناپایدار',
      nodeHealthOffline: 'خارج از دسترس',
      nodeOnlyRealNote: 'تنها سرورهای واقعی و در دسترس نمایش داده می‌شوند.',
      networkTitle: 'مشخصات اتصال',
      ispLabel: 'اپراتور / ارائه‌دهنده',
      asnLabel: 'شناسه شبکه (ASN)',
      locationLabel: 'موقعیت تقریبی',
      ipVersionLabel: 'نسخه IP',
      unknownValue: 'نامشخص',
      localEnvNote: 'در اتصال محلی یا نبود اطلاعات شبکه، نام اپراتور و موقعیت به‌صورت «نامشخص» نمایش داده می‌شود.',
      approxLocationHint: 'تشخیص اپراتور و موقعیت تقریبی بر اساس نشانی IP انجام می‌شود و ممکن است تحت تأثیر VPN یا مسیریابی اپراتور تغییر کند.',
      privacyQuickNote: 'نشانی IP کامل شما در پایگاه داده نتایج ذخیره نمی‌شود.',
      idleHint: 'با شروع تست، تأخیر پایه، سرعت انتقال در حجم‌های مختلف و افزایش تأخیر تحت بار به‌صورت زنده اندازه‌گیری و ترسیم می‌شوند.',
      chartsTitle: 'تحلیل جزئیات اندازه‌گیری',
      liveChartTitle: 'روند لحظه‌ای سرعت انتقال',
      bucketChartTitle: 'توزیع سرعت بر اساس حجم بسته',
      latencyChartTitle: 'مقایسه تأخیر بی‌بار و تأخیر هنگام بار',
      idlePingLabel: 'حالت بی‌بار',
      dlLoadedPingLabel: 'هنگام دانلود',
      ulLoadedPingLabel: 'هنگام آپلود',
      qualityTitle: 'ارزیابی کیفیت اتصال در کاربردهای روزمره',
      qualityExperimentalBadge: 'برآورد تجربی (بدون سنجش از دست رفتن بسته‌ها)',
      qualityStreaming: 'تماشای ویدیو (HD / 4K)',
      qualityGaming: 'بازی آنلاین',
      qualityVideoCalls: 'تماس تصویری',
      qualityRatings: {
        great: 'عالی',
        good: 'خوب',
        average: 'متوسط',
        poor: 'ضعیف',
      },
      qualityThresholdNote: 'این ارزیابی بر پایه سرعت دانلود، سرعت آپلود، تأخیر پایه، نوسان و افزایش تأخیر تحت بار محاسبه شده است.',
      nodeModalTitle: 'مشخصات فنی سرور تست',
      nodeIdLabel: 'شناسه سرور',
      nodeEndpoint: 'مسیر اتصال',
      nodeProtocols: 'پروتکل‌های پشتیبانی‌شده',
      nodeLastChecked: 'آخرین بررسی وضعیت',
      nodeRtt: 'وضعیت و زمان پاسخ',
      nodeMaxCaps: 'محدودیت ایمن هر تست',
      close: 'بستن',
      savingResult: 'در حال ثبت گزارش...',
      resultSaved: 'گزارش با شناسه ناشناس ثبت شد',
      saveFailedNote: 'نتایج نمایش داده شده‌اند، اما ثبت گزارش در سرور با خطا مواجه شد.',
      busyRetryHint: 'برای حفظ دقت اندازه‌گیری و پایداری سرور، تعداد تست‌های هم‌زمان محدود است. لطفاً چند ثانیه دیگر دوباره تلاش کنید.',
      errors: {
        rateLimited: 'تعداد درخواست‌های شما در دقایق اخیر به حد مجاز رسیده است. لطفاً کمی صبر کنید و دوباره امتحان کنید.',
        serverBusy: 'سرور در این لحظه مشغول پاسخ‌دهی به تست‌های هم‌زمان است. لطفاً چند ثانیه دیگر تلاش کنید.',
        sessionExpired: 'نشست امن تست منقضی شده یا معتبر نیست. لطفاً تست را دوباره اجرا کنید.',
        nodeUnavailable: 'سرور انتخاب‌شده در حال حاضر در دسترس نیست.',
        networkError: 'ارتباط با سرور تست برقرار نشد یا در میانه انتقال قطع شد. وضعیت اتصال خود را بررسی کنید.',
        generic: 'در اجرای یکی از مراحل تست خطایی رخ داد. لطفاً دوباره تلاش کنید.',
      },
    },
    stats: {
      title: 'آمار واقعی شبکه',
      subtitle: 'گزارش تجمیعی و ناشناس از تست‌های واقعی ثبت‌شده توسط کاربران',
      totalTests: 'تعداد کل تست‌ها',
      avgDownload: 'میانگین دانلود',
      avgUpload: 'میانگین آپلود',
      avgLatency: 'میانگین تأخیر',
      avgJitter: 'میانگین نوسان',
      sampleCount: 'تعداد نمونه',
      insufficientTitle: 'نمونه کافی برای آمارگیری قطعی وجود ندارد',
      insufficientDesc: 'هیچ داده آزمایشی یا ساختگی تولید نمی‌شود. با انجام تست‌های واقعی بیشتر، آمار تجمیعی در این بخش به‌روزرسانی خواهد شد.',
      filterAllNodes: 'همه سرورهای فعال',
      filter7d: '۷ روز گذشته',
      filter30d: '۳۰ روز گذشته',
      filter90d: '۹۰ روز گذشته',
      nodeBreakdownTitle: 'عملکرد بر اساس سرور تست',
      ispBreakdownTitle: 'عملکرد بر اساس اپراتور (ASN)',
      noIspData: 'هنوز داده کافی با شناسه اپراتور (ASN) مشخص ثبت نشده است.',
      anonymizedNote: 'تمام آمارها بدون ذخیره نشانی IP کاربران محاسبه می‌شوند و نتایج منفرد پس از ۹۰ روز حذف می‌گردند.',
      dlCol: 'دانلود (Mbps)',
      ulCol: 'آپلود (Mbps)',
      latencyCol: 'تأخیر (ms)',
      ispCol: 'اپراتور / ASN',
    },
    results: {
      title: 'گزارش تست سرعت اینترنت',
      notFoundTitle: 'گزارش مورد نظر یافت نشد',
      notFoundDesc: 'این شناسه گزارش وجود ندارد یا دوره نگهداری ۹۰ روزه آن به پایان رسیده است.',
      testedAt: 'زمان اندازه‌گیری',
      backToTest: 'انجام تست جدید',
      anonymizedNotice: 'این گزارش به‌صورت ناشناس و بدون ذخیره نشانی IP کاربر ثبت شده است.',
    },
    guides: {
      title: 'راهنماها و دانشنامه کیفیت اینترنت',
      subtitle: 'مقالات تخصصی برای درک دقیق سرعت، تأخیر، نوسان، افزایش تأخیر تحت بار و مسیریابی اینترنت ایران',
      readArticle: 'مطالعه راهنما',
      backToGuides: 'بازگشت به راهنماها',
      faqTitle: 'پرسش‌های متداول',
    },
    methodology: {
      title: 'متدولوژی اندازه‌گیری و محدودیت‌های فنی',
      subtitle: 'چگونه سرعت دانلود، آپلود، تأخیر، نوسان و تأخیر هنگام بار را شفاف اندازه‌گیری می‌کنیم',
    },
    privacy: {
      title: 'حریم خصوصی و نگهداری داده‌ها',
      subtitle: 'جمع‌آوری حداقلی داده، عدم ذخیره IP کامل در پایگاه داده و شفافیت کامل آماری',
    },
    ads: {
      sponsoredLabel: 'تبلیغ',
    },
    footer: {
      rights: 'آزمایشگاه اینترنت ایران — سامانه مستقل سنجش سرعت و کیفیت اینترنت',
      privacyLink: 'حریم خصوصی',
      methodologyLink: 'متدولوژی تست',
      statsLink: 'آمار شبکه',
    },
  },
  en: {
    brand: {
      name: 'Iran Internet Lab',
      shortTag: 'Network Telemetry',
      description: 'Accurate download, upload, latency, jitter, and loaded latency testing focused on Iranian internet users',
    },
    nav: {
      speedTest: 'Speed Test',
      stats: 'Network Stats',
      guides: 'Guides',
      methodology: 'Methodology',
      privacy: 'Privacy',
      switchLang: 'فارسی',
      toggleTheme: 'Toggle theme',
      menuLabel: 'Navigation menu',
    },
    test: {
      headline: 'Internet Speed & Responsiveness Test',
      subheadline: 'Progressive multi-size bandwidth transfers, idle latency, jitter, and latency under load',
      startBtn: 'Start Test',
      stopBtn: 'Stop Test',
      rerunBtn: 'Run Again',
      shareBtn: 'Copy Report Link',
      openReportBtn: 'View Full Report',
      copiedShare: 'Link copied',
      stepLatency: '1. Latency',
      stepDownload: '2. Download',
      stepUpload: '3. Upload',
      stepSummary: '4. Summary',
      statusIdle: 'Ready to run measurement',
      statusSession: 'Establishing signed test session...',
      statusLatency: 'Measuring idle latency and jitter...',
      statusDownload: 'Measuring progressive download speed...',
      statusUpload: 'Measuring progressive upload speed...',
      statusSaving: 'Saving anonymized report...',
      statusCompleted: 'Measurement completed',
      statusPaused: 'Test stopped by user',
      statusBusy: 'Test server is currently at capacity',
      statusError: 'Unable to complete measurement',
      downloadLabel: 'Download',
      uploadLabel: 'Upload',
      latencyLabel: 'Latency',
      jitterLabel: 'Jitter',
      loadedLatencyLabel: 'Loaded Latency',
      loadedDlSub: 'During download',
      loadedUlSub: 'During upload',
      bufferbloatDeltaPrefix: 'Bufferbloat delta:',
      packetLossLabel: 'Packet Loss',
      packetLossUnavailable: 'Unavailable',
      packetLossNote: 'Not supported in current version',
      unitMbps: 'Mbps',
      unitMs: 'ms',
      p90Note: '90th percentile',
      idleSubNote: 'Idle median',
      jitterSubNote: 'Mean |ΔRTT|',
      medianLabel: 'Median',
      minLabel: 'Min',
      maxLabel: 'Max',
      payloadSizeLabel: 'Payload Size',
      p90HeaderLabel: 'p90',
      iqrLabel: 'p25–p75 (IQR)',
      minMaxLabel: 'Min–Max',
      nodeLabel: 'Test Server',
      nodeInspect: 'Server Info',
      nodeRegionIran: 'Iran',
      nodeRegionIntl: 'International',
      nodeHealthOnline: 'Online',
      nodeHealthDegraded: 'Degraded',
      nodeHealthOffline: 'Offline',
      nodeOnlyRealNote: 'Only real, reachable test servers are listed.',
      networkTitle: 'Your Connection',
      ispLabel: 'ISP / Carrier',
      asnLabel: 'ASN',
      locationLabel: 'Approx. Location',
      ipVersionLabel: 'IP Protocol',
      unknownValue: 'Unknown',
      localEnvNote: 'ISP and location display as Unknown on local connections or when network lookup data is unavailable.',
      approxLocationHint: 'Network location is estimated from IP range and may reflect VPNs or carrier routing.',
      privacyQuickNote: 'Your full IP address is never stored in our results database.',
      idleHint: 'Press Start Test to measure idle latency, multi-size transfer speeds, latency under load, and live throughput charts.',
      chartsTitle: 'Measurement Breakdown',
      liveChartTitle: 'Live Transfer Throughput',
      bucketChartTitle: 'Speed Distribution by Payload Size',
      latencyChartTitle: 'Idle vs. Loaded Latency',
      idlePingLabel: 'Idle',
      dlLoadedPingLabel: 'Download Load',
      ulLoadedPingLabel: 'Upload Load',
      qualityTitle: 'Network Quality Assessment',
      qualityExperimentalBadge: 'Experimental estimate (packet loss excluded)',
      qualityStreaming: 'Video Streaming (HD / 4K)',
      qualityGaming: 'Online Gaming',
      qualityVideoCalls: 'Video Calls',
      qualityRatings: {
        great: 'Great',
        good: 'Good',
        average: 'Average',
        poor: 'Poor',
      },
      qualityThresholdNote: 'Calculated from measured download, upload, idle latency, loaded latency delta, and jitter.',
      nodeModalTitle: 'Test Server Technical Details',
      nodeIdLabel: 'Server ID',
      nodeEndpoint: 'Endpoint',
      nodeProtocols: 'Protocols',
      nodeLastChecked: 'Last Health Check',
      nodeRtt: 'Health Status & RTT',
      nodeMaxCaps: 'Safe Test Caps',
      close: 'Close',
      savingResult: 'Saving report...',
      resultSaved: 'Saved anonymized report',
      saveFailedNote: 'Measurements completed, but saving the shareable report failed.',
      busyRetryHint: 'Concurrent tests are capped to protect measurement accuracy and server stability. Please retry in a few seconds.',
      errors: {
        rateLimited: 'Too many test requests recently. Please wait a moment and try again.',
        serverBusy: 'The test server is currently at capacity. Please retry in a few seconds.',
        sessionExpired: 'Your test session expired or was invalid. Please run the test again.',
        nodeUnavailable: 'The selected test server is currently unavailable.',
        networkError: 'Connection to the test server failed or was interrupted. Check your network and retry.',
        generic: 'An error occurred during measurement. Please try again.',
      },
    },
    stats: {
      title: 'Live Network Statistics',
      subtitle: 'Aggregated anonymous metrics computed strictly from real user measurements',
      totalTests: 'Total Measurements',
      avgDownload: 'Avg Download',
      avgUpload: 'Avg Upload',
      avgLatency: 'Avg Latency',
      avgJitter: 'Avg Jitter',
      sampleCount: 'Samples',
      insufficientTitle: 'Insufficient real samples for statistical conclusions',
      insufficientDesc: 'No synthetic or mock data is ever generated. Accurate statistics will populate here as real users complete tests.',
      filterAllNodes: 'All Active Servers',
      filter7d: 'Last 7 days',
      filter30d: 'Last 30 days',
      filter90d: 'Last 90 days',
      nodeBreakdownTitle: 'Breakdown by Test Server',
      ispBreakdownTitle: 'Breakdown by ISP / ASN',
      noIspData: 'Not enough resolved ASN samples yet to compare ISPs.',
      anonymizedNote: 'All aggregates contain zero IP addresses; individual anonymous test rows expire after 90 days.',
      dlCol: 'Download (Mbps)',
      ulCol: 'Upload (Mbps)',
      latencyCol: 'Latency (ms)',
      ispCol: 'ISP / ASN',
    },
    results: {
      title: 'Internet Speed Test Report',
      notFoundTitle: 'Test Report Not Found',
      notFoundDesc: 'This report ID does not exist or has expired under our 90-day retention policy.',
      testedAt: 'Tested at',
      backToTest: 'Run New Test',
      anonymizedNotice: 'Stored anonymously without recording the user’s full IP address.',
    },
    guides: {
      title: 'Internet Quality Guides & Knowledge Base',
      subtitle: 'Technical guides on speed, latency, jitter, bufferbloat, and routing behavior for Iranian internet users',
      readArticle: 'Read Guide',
      backToGuides: 'Back to Guides',
      faqTitle: 'Frequently Asked Questions',
    },
    methodology: {
      title: 'Measurement Methodology & Technical Limits',
      subtitle: 'How download, upload, latency, jitter, and loaded latency are measured transparently',
    },
    privacy: {
      title: 'Privacy Policy & Data Retention',
      subtitle: 'Data minimization, zero full-IP storage in results, and transparent aggregation',
    },
    ads: {
      sponsoredLabel: 'Ad',
    },
    footer: {
      rights: 'Iran Internet Lab — Independent Network Speed & Quality Observatory',
      privacyLink: 'Privacy',
      methodologyLink: 'Methodology',
      statsLink: 'Network Stats',
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
