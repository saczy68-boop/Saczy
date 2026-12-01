import { Gamepad2, MonitorPlay, Video } from 'lucide-react';
import type { NetworkQualitySummary } from '@/lib/db/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { QualityRating } from '@/lib/i18n/types';

interface NetworkQualityPanelProps {
  quality: NetworkQualitySummary;
  dict: Dictionary;
}

const RATING_TEXT_CLASS: Record<QualityRating, string> = {
  great: 'text-emerald-700 dark:text-emerald-400',
  good: 'text-cyan-700 dark:text-cyan-400',
  average: 'text-amber-700 dark:text-amber-400',
  poor: 'text-rose-700 dark:text-rose-400',
};

export function NetworkQualityPanel({ quality, dict }: NetworkQualityPanelProps) {
  const items = [
    {
      key: 'streaming',
      label: dict.test.qualityStreaming,
      icon: MonitorPlay,
      rating: quality.streaming,
    },
    {
      key: 'gaming',
      label: dict.test.qualityGaming,
      icon: Gamepad2,
      rating: quality.gaming,
    },
    {
      key: 'videoCalls',
      label: dict.test.qualityVideoCalls,
      icon: Video,
      rating: quality.videoCalls,
    },
  ] as const;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b0f17]">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {dict.test.qualityTitle}
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {dict.test.qualityExperimentalBadge}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/40"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                  {item.label}
                </span>
              </div>
              <span className={`text-sm font-bold whitespace-nowrap shrink-0 ${RATING_TEXT_CLASS[item.rating]}`}>
                {dict.test.qualityRatings[item.rating]}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
        {dict.test.qualityThresholdNote}
      </p>
    </section>
  );
}
