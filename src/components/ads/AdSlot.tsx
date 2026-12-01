'use client';

import { useEffect, useRef, useState } from 'react';
import type { AdSlot as AdSlotType } from '@/lib/db/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/types';

interface AdSlotProps {
  slotKey: 'AD-01' | 'AD-02' | 'AD-03' | 'AD-04' | 'AD-05';
  locale: Locale;
  dict: Dictionary;
  isTestRunning?: boolean;
  className?: string;
}

const RESERVED_HEIGHT_MAP: Record<AdSlotProps['slotKey'], string> = {
  'AD-01': 'h-[76px] sm:h-[90px]',
  'AD-02': 'h-[250px]',
  'AD-03': 'h-[90px]',
  'AD-04': 'h-[90px]',
  'AD-05': 'h-[90px]',
};

export function AdSlot({ slotKey, locale, dict, isTestRunning = false, className = '' }: AdSlotProps) {
  const [slot, setSlot] = useState<AdSlotType | null>(null);
  const impressionTrackedRef = useRef(false);

  useEffect(() => {
    let active = true;
    fetch('/api/ads')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { slots?: AdSlotType[] } | null) => {
        if (!active || !data?.slots) return;
        const found = data.slots.find((s) => s.slotKey === slotKey) || null;
        setSlot(found);
      })
      .catch(() => {
        // fail quietly
      });
    return () => {
      active = false;
    };
  }, [slotKey]);

  let payload: { imageUrl?: string; targetUrl?: string; alt?: string } = {};
  if (slot?.payloadJson) {
    try {
      payload = JSON.parse(slot.payloadJson) as { imageUrl?: string; targetUrl?: string; alt?: string };
    } catch {
      payload = {};
    }
  }

  const hasImageCampaign = Boolean(
    slot?.enabled && slot.renderMode === 'image_link' && payload.imageUrl && payload.targetUrl,
  );

  useEffect(() => {
    if (!hasImageCampaign || !slot || isTestRunning || impressionTrackedRef.current) return;
    impressionTrackedRef.current = true;
    fetch('/api/ads/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotKey: slot.slotKey, eventType: 'impression' }),
    }).catch(() => {});
  }, [hasImageCampaign, slot, isTestRunning]);

  if (slot && !slot.enabled) {
    return null;
  }

  const trackClick = () => {
    fetch('/api/ads/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotKey, eventType: 'click' }),
    }).catch(() => {});
  };

  // When no real campaign is active (or while a test is actively running),
  // keep a clean, quiet reserved container with zero technical/debug text.
  if (!hasImageCampaign || isTestRunning) {
    return (
      <div
        aria-hidden="true"
        className={`w-full overflow-hidden rounded-lg border border-slate-200/50 bg-slate-100/40 dark:border-slate-800/40 dark:bg-slate-900/20 ${RESERVED_HEIGHT_MAP[slotKey]} ${className}`}
      />
    );
  }

  return (
    <aside
      aria-label={dict.ads.sponsoredLabel}
      className={`relative w-full overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0b0f17] ${RESERVED_HEIGHT_MAP[slotKey]} ${className}`}
    >
      <span className="pointer-events-none absolute top-1.5 end-2 text-[10px] font-medium text-slate-400 dark:text-slate-500">
        {dict.ads.sponsoredLabel}
      </span>
      <div className="flex h-full items-center justify-center px-3 py-2">
        <a
          href={payload.targetUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={trackClick}
          className="flex h-full max-w-full items-center justify-center"
        >
          <img
            src={payload.imageUrl}
            alt={payload.alt || (locale === 'fa' ? slot?.titleFa : slot?.titleEn) || dict.ads.sponsoredLabel}
            referrerPolicy="no-referrer"
            className="max-h-full w-auto rounded object-contain"
          />
        </a>
      </div>
    </aside>
  );
}
