'use client';

import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { AdSlot } from '@/components/ads/AdSlot';
import type { AggregatedStatsOverview, TestNode } from '@/lib/db/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/types';

interface StatsClientViewProps {
  locale: Locale;
  dict: Dictionary;
  initialOverview: AggregatedStatsOverview;
  nodes: TestNode[];
  minPublicStatsSamples: number;
}

export function StatsClientView({
  locale,
  dict,
  initialOverview,
  nodes,
  minPublicStatsSamples,
}: StatsClientViewProps) {
  const [days, setDays] = useState<number>(30);
  const [nodeId, setNodeId] = useState<string>('');
  const [overview, setOverview] = useState<AggregatedStatsOverview>(initialOverview);
  const [loading, setLoading] = useState(false);

  const refresh = async (nextDays: number, nextNodeId: string) => {
    setDays(nextDays);
    setNodeId(nextNodeId);
    setLoading(true);
    try {
      const qs = new URLSearchParams({ days: String(nextDays) });
      if (nextNodeId) qs.set('nodeId', nextNodeId);
      const res = await fetch(`/api/stats?${qs.toString()}`);
      if (res.ok) {
        const json = (await res.json()) as { overview: AggregatedStatsOverview };
        setOverview(json.overview);
      }
    } finally {
      setLoading(false);
    }
  };

  const hasEnoughSamples = overview.totalTests >= minPublicStatsSamples;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-end dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {dict.stats.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {dict.stats.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0b0f17]">
            {[
              { d: 7, label: dict.stats.filter7d },
              { d: 30, label: dict.stats.filter30d },
              { d: 90, label: dict.stats.filter90d },
            ].map((opt) => (
              <button
                key={opt.d}
                type="button"
                onClick={() => refresh(opt.d, nodeId)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  days === opt.d
                    ? 'bg-cyan-700 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            value={nodeId}
            onChange={(e) => refresh(days, e.target.value)}
            aria-label={dict.test.nodeLabel}
            className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-[#0b0f17] dark:text-slate-200"
          >
            <option value="">{dict.stats.filterAllNodes}</option>
            {nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {locale === 'fa' ? n.nameFa : n.nameEn}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Honest Insufficient Sample Warning */}
      {!hasEnoughSamples && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <h2 className="text-sm font-bold">{dict.stats.insufficientTitle}</h2>
            <p className="mt-1 text-xs leading-5 opacity-90">{dict.stats.insufficientDesc}</p>
            <p className="mt-1.5 font-mono text-xs tabular-nums">
              {dict.stats.sampleCount}: {overview.totalTests} / {minPublicStatsSamples}
            </p>
          </div>
        </div>
      )}

      {/* KPI Overview */}
      <section className={`grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 ${loading ? 'opacity-60' : ''}`}>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b0f17]">
          <div className="text-xs text-slate-500">{dict.stats.totalTests}</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100" dir="ltr">
            {overview.totalTests}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b0f17]">
          <div className="text-xs text-slate-500">{dict.stats.avgDownload}</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-cyan-700 dark:text-cyan-400" dir="ltr">
            {hasEnoughSamples && overview.avgDownloadMbps !== null ? `${overview.avgDownloadMbps} Mbps` : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b0f17]">
          <div className="text-xs text-slate-500">{dict.stats.avgUpload}</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400" dir="ltr">
            {hasEnoughSamples && overview.avgUploadMbps !== null ? `${overview.avgUploadMbps} Mbps` : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b0f17]">
          <div className="text-xs text-slate-500">{dict.stats.avgLatency}</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100" dir="ltr">
            {hasEnoughSamples && overview.avgLatencyMs !== null ? `${overview.avgLatencyMs} ms` : '—'}
          </div>
        </div>
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 sm:col-span-1 dark:border-slate-800 dark:bg-[#0b0f17]">
          <div className="text-xs text-slate-500">{dict.stats.avgJitter}</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100" dir="ltr">
            {hasEnoughSamples && overview.avgJitterMs !== null ? `${overview.avgJitterMs} ms` : '—'}
          </div>
        </div>
      </section>

      {/* Node & ISP Breakdowns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b0f17]">
          <h2 className="border-b border-slate-200 pb-3 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-slate-100">
            {dict.stats.nodeBreakdownTitle}
          </h2>
          {overview.byNode.length > 0 ? (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="py-2 text-start font-medium">{dict.test.nodeLabel}</th>
                    <th className="py-2 text-end font-medium">{dict.stats.sampleCount}</th>
                    <th className="py-2 text-end font-medium">{dict.stats.dlCol}</th>
                    <th className="py-2 text-end font-medium">{dict.stats.ulCol}</th>
                    <th className="py-2 text-end font-medium">{dict.stats.latencyCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {overview.byNode.map((row) => (
                    <tr key={row.nodeId}>
                      <td className="py-2.5 font-medium text-slate-900 dark:text-slate-100">
                        {locale === 'fa' ? row.nodeNameFa : row.nodeNameEn}
                      </td>
                      <td className="py-2.5 text-end font-mono tabular-nums" dir="ltr">{row.sampleCount}</td>
                      <td className="py-2.5 text-end font-mono tabular-nums text-cyan-700 dark:text-cyan-400" dir="ltr">
                        {row.sampleCount >= minPublicStatsSamples ? row.avgDownloadMbps : '—'}
                      </td>
                      <td className="py-2.5 text-end font-mono tabular-nums text-emerald-700 dark:text-emerald-400" dir="ltr">
                        {row.sampleCount >= minPublicStatsSamples ? row.avgUploadMbps : '—'}
                      </td>
                      <td className="py-2.5 text-end font-mono tabular-nums" dir="ltr">
                        {row.sampleCount >= minPublicStatsSamples ? row.avgLatencyMs : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500">{dict.stats.insufficientTitle}</p>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b0f17]">
          <h2 className="border-b border-slate-200 pb-3 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-slate-100">
            {dict.stats.ispBreakdownTitle}
          </h2>
          {overview.byIsp.length > 0 ? (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="py-2 text-start font-medium">{dict.stats.ispCol}</th>
                    <th className="py-2 text-end font-medium">{dict.stats.sampleCount}</th>
                    <th className="py-2 text-end font-medium">{dict.stats.dlCol}</th>
                    <th className="py-2 text-end font-medium">{dict.stats.latencyCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {overview.byIsp.map((row) => (
                    <tr key={row.asn}>
                      <td className="py-2.5 font-medium text-slate-900 dark:text-slate-100">
                        {row.ispName} <span className="font-mono text-slate-400" dir="ltr">(AS{row.asn})</span>
                      </td>
                      <td className="py-2.5 text-end font-mono tabular-nums" dir="ltr">{row.sampleCount}</td>
                      <td className="py-2.5 text-end font-mono tabular-nums text-cyan-700 dark:text-cyan-400" dir="ltr">
                        {row.sampleCount >= minPublicStatsSamples ? row.avgDownloadMbps : '—'}
                      </td>
                      <td className="py-2.5 text-end font-mono tabular-nums" dir="ltr">
                        {row.sampleCount >= minPublicStatsSamples ? row.avgLatencyMs : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500">{dict.stats.noIspData}</p>
          )}
        </section>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">{dict.stats.anonymizedNote}</p>

      {/* AD-05 Stats Page Banner */}
      <AdSlot slotKey="AD-05" locale={locale} dict={dict} />
    </div>
  );
}
