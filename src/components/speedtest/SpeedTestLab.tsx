'use client';

import {
  Check,
  ExternalLink,
  Info,
  Play,
  RotateCcw,
  Server,
  Share2,
  ShieldCheck,
  Square,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AdSlot } from '@/components/ads/AdSlot';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/types';
import type { NetworkDetectionResult } from '@/lib/network/geoip';
import { runSpeedTest, type LiveTestSnapshot } from '@/lib/speedtest/engine';
import {
  LatencyComparisonChart,
  LiveThroughputChart,
  SizeBucketChart,
} from './Charts';
import { NetworkQualityPanel } from './NetworkQualityPanel';
import { NodeInspectorModal, type NodeWithLimits } from './NodeInspectorModal';

interface SpeedTestLabProps {
  locale: Locale;
  dict: Dictionary;
  initialNodes: NodeWithLimits[];
  initialNetwork: NetworkDetectionResult;
}

const INITIAL_SNAPSHOT: LiveTestSnapshot = {
  phase: 'idle',
  progressPct: 0,
  errorCode: null,
  saveFailed: false,
  downloadMbps: null,
  uploadMbps: null,
  latencyIdleMedianMs: null,
  latencyIdleMinMs: null,
  latencyIdleMaxMs: null,
  jitterMs: null,
  latencyLoadedDlMs: null,
  latencyLoadedUlMs: null,
  idlePingSamples: [],
  loadedDlPingSamples: [],
  loadedUlPingSamples: [],
  liveSeries: [],
  bucketMetrics: [],
  networkQuality: null,
  savedResultId: null,
};

function resolveErrorMessage(errorCode: string | null, dict: Dictionary): string {
  if (!errorCode) return dict.test.errors.generic;
  if (errorCode === 'rate_limited' || errorCode.includes('429')) {
    return dict.test.errors.rateLimited;
  }
  if (errorCode === 'server_busy' || errorCode.includes('503')) {
    return dict.test.errors.serverBusy;
  }
  if (errorCode === 'invalid_or_expired_session' || errorCode.includes('403')) {
    return dict.test.errors.sessionExpired;
  }
  if (errorCode === 'node_unavailable') {
    return dict.test.errors.nodeUnavailable;
  }
  if (errorCode.includes('network_error') || errorCode.includes('empty_body')) {
    return dict.test.errors.networkError;
  }
  return dict.test.errors.generic;
}

export function SpeedTestLab({
  locale,
  dict,
  initialNodes,
  initialNetwork,
}: SpeedTestLabProps) {
  const [nodes, setNodes] = useState<NodeWithLimits[]>(initialNodes);
  const [selectedNodeId, setSelectedNodeId] = useState<string>(initialNodes[0]?.id || '');
  const [network, setNetwork] = useState<NetworkDetectionResult>(initialNetwork);
  const [snapshot, setSnapshot] = useState<LiveTestSnapshot>(INITIAL_SNAPSHOT);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const isRunning =
    snapshot.phase === 'session' ||
    snapshot.phase === 'latency' ||
    snapshot.phase === 'download' ||
    snapshot.phase === 'upload' ||
    snapshot.phase === 'saving';

  useEffect(() => {
    fetch('/api/nodes')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { nodes?: NodeWithLimits[] } | null) => {
        if (d?.nodes && d.nodes.length > 0) {
          setNodes(d.nodes);
          setSelectedNodeId((prev) => prev || d.nodes![0].id);
        }
      })
      .catch(() => {});

    fetch('/api/network')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: NetworkDetectionResult | null) => {
        if (d) setNetwork(d);
      })
      .catch(() => {});
  }, []);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || nodes[0] || null;

  const handleStart = useCallback(async () => {
    if (!selectedNode || isRunning) return;
    setCopiedShare(false);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await runSpeedTest({
        nodeId: selectedNode.id,
        endpointBaseUrl: selectedNode.endpointBaseUrl,
        signal: controller.signal,
        onUpdate: (next) => setSnapshot(next),
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setSnapshot((prev) => ({ ...prev, phase: 'stopped' }));
      } else {
        setSnapshot((prev) => ({ ...prev, phase: 'error', errorCode: 'network_error' }));
      }
    } finally {
      abortRef.current = null;
    }
  }, [selectedNode, isRunning]);

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleCopyShare = useCallback(async () => {
    if (!snapshot.savedResultId) return;
    const shareUrl = `${window.location.origin}/${locale}/results/${snapshot.savedResultId}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  }, [snapshot.savedResultId, locale]);

  const phaseTextMap: Record<LiveTestSnapshot['phase'], string> = {
    idle: dict.test.statusIdle,
    session: dict.test.statusSession,
    latency: dict.test.statusLatency,
    download: dict.test.statusDownload,
    upload: dict.test.statusUpload,
    saving: dict.test.statusSaving,
    completed: dict.test.statusCompleted,
    stopped: dict.test.statusPaused,
    busy: dict.test.statusBusy,
    error: dict.test.statusError,
  };

  const formatMetric = (val: number | null, digits = 1): string => {
    if (val === null || !Number.isFinite(val)) return '—';
    return val.toFixed(digits);
  };

  const dlDeltaMs =
    snapshot.latencyIdleMedianMs !== null && snapshot.latencyLoadedDlMs !== null
      ? Math.max(0, Math.round(snapshot.latencyLoadedDlMs - snapshot.latencyIdleMedianMs))
      : null;

  const steps = [
    {
      key: 'latency',
      label: dict.test.stepLatency,
      active: snapshot.phase === 'session' || snapshot.phase === 'latency',
      done:
        snapshot.phase === 'download' ||
        snapshot.phase === 'upload' ||
        snapshot.phase === 'saving' ||
        snapshot.phase === 'completed' ||
        snapshot.idlePingSamples.length > 0 && snapshot.phase !== 'latency',
    },
    {
      key: 'download',
      label: dict.test.stepDownload,
      active: snapshot.phase === 'download',
      done:
        snapshot.phase === 'upload' ||
        snapshot.phase === 'saving' ||
        snapshot.phase === 'completed',
    },
    {
      key: 'upload',
      label: dict.test.stepUpload,
      active: snapshot.phase === 'upload',
      done: snapshot.phase === 'saving' || snapshot.phase === 'completed',
    },
    {
      key: 'summary',
      label: dict.test.stepSummary,
      active: snapshot.phase === 'saving',
      done: snapshot.phase === 'completed',
    },
  ];

  const hasLiveData =
    snapshot.phase !== 'idle' &&
    (snapshot.liveSeries.length > 0 ||
      snapshot.idlePingSamples.length > 0 ||
      snapshot.bucketMetrics.length > 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-6">
      {/* Quiet reserved top leaderboard slot (zero debug/CLS text) */}
      <AdSlot
        slotKey="AD-01"
        locale={locale}
        dict={dict}
        isTestRunning={isRunning}
        className="mb-5"
      />

      {/* Primary Cloudflare-Style Unified Tester Stage */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0b0f17]">
        {/* Stage Header: Title + Active Server Control + Primary Action */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:p-6 md:flex-row md:items-center dark:border-slate-800">
          <div className="min-w-0 space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
              {dict.test.headline}
            </h1>
            <p className="text-xs leading-5 text-slate-600 sm:text-sm dark:text-slate-400">
              {dict.test.subheadline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Compact Server Selector / Inspector */}
            {selectedNode && (
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/60">
                <Server className="h-3.5 w-3.5 shrink-0 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
                {nodes.length > 1 ? (
                  <select
                    value={selectedNode.id}
                    disabled={isRunning}
                    onChange={(e) => setSelectedNodeId(e.target.value)}
                    aria-label={dict.test.nodeLabel}
                    className="bg-transparent text-xs font-medium text-slate-800 focus:outline-none dark:text-slate-200"
                  >
                    {nodes.map((node) => (
                      <option key={node.id} value={node.id}>
                        {locale === 'fa' ? node.nameFa : node.nameEn}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-xs font-medium text-slate-800 whitespace-nowrap dark:text-slate-200">
                    {locale === 'fa' ? selectedNode.nameFa : selectedNode.nameEn}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setInspectorOpen(true)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  aria-label={dict.test.nodeInspect}
                  title={dict.test.nodeInspect}
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Start / Stop / Run Again CTA */}
            {isRunning ? (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-rose-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 whitespace-nowrap shrink-0"
              >
                <Square className="h-4 w-4 shrink-0" />
                <span>{dict.test.stopBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStart}
                disabled={!selectedNode}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-cyan-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-cyan-800 disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-cyan-600 dark:hover:bg-cyan-500"
              >
                {snapshot.phase === 'completed' || snapshot.phase === 'stopped' || snapshot.phase === 'error' ? (
                  <>
                    <RotateCcw className="h-4 w-4 shrink-0" />
                    <span>{dict.test.rerunBtn}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 shrink-0" />
                    <span>{dict.test.startBtn}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Phase Stepper + Live Status + Progress Bar */}
        <div className="border-b border-slate-200 bg-slate-50/60 px-5 py-3.5 sm:px-6 dark:border-slate-800 dark:bg-slate-900/30">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
              {isRunning && (
                <span className="inline-block h-2 w-2 rounded-full bg-cyan-600 animate-pulse" aria-hidden="true" />
              )}
              <span>{phaseTextMap[snapshot.phase]}</span>
            </div>

            <div className="hidden items-center gap-4 sm:flex">
              {steps.map((step) => (
                <span
                  key={step.key}
                  className={`inline-flex items-center gap-1 whitespace-nowrap ${
                    step.active
                      ? 'font-semibold text-cyan-700 dark:text-cyan-400'
                      : step.done
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {step.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{step.label}</span>
                </span>
              ))}
            </div>

            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400" dir="ltr">
              {snapshot.progressPct}%
            </span>
          </div>

          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
            <div
              className={`h-full transition-all duration-200 ${
                snapshot.phase === 'error'
                  ? 'bg-rose-600'
                  : snapshot.phase === 'completed'
                    ? 'bg-emerald-600'
                    : 'bg-cyan-600'
              }`}
              style={{ width: `${snapshot.progressPct}%` }}
            />
          </div>

          {snapshot.phase === 'busy' && (
            <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs leading-5 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              {dict.test.busyRetryHint}
            </p>
          )}
          {snapshot.phase === 'error' && (
            <p className="mt-3 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs leading-5 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
              {resolveErrorMessage(snapshot.errorCode, dict)}
            </p>
          )}
          {snapshot.phase === 'completed' && snapshot.saveFailed && (
            <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              {dict.test.saveFailedNote}
            </p>
          )}
        </div>

        {/* Tier 1: Hero Bandwidth Telemetry (Download + Upload) */}
        <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse dark:divide-slate-800">
          <div
            className={`p-5 sm:p-7 transition-colors ${
              snapshot.phase === 'download' ? 'bg-cyan-50/40 dark:bg-cyan-950/15' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {dict.test.downloadLabel}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">{dict.test.p90Note}</span>
            </div>
            <div className="mt-3 flex items-baseline gap-2" dir="ltr">
              <span className="font-mono text-4xl font-bold tracking-tight tabular-nums text-cyan-700 sm:text-5xl dark:text-cyan-400">
                {formatMetric(snapshot.downloadMbps, 2)}
              </span>
              <span className="font-mono text-sm font-medium text-slate-500 dark:text-slate-400">
                {dict.test.unitMbps}
              </span>
            </div>
          </div>

          <div
            className={`p-5 sm:p-7 transition-colors ${
              snapshot.phase === 'upload' ? 'bg-emerald-50/40 dark:bg-emerald-950/15' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {dict.test.uploadLabel}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">{dict.test.p90Note}</span>
            </div>
            <div className="mt-3 flex items-baseline gap-2" dir="ltr">
              <span className="font-mono text-4xl font-bold tracking-tight tabular-nums text-emerald-700 sm:text-5xl dark:text-emerald-400">
                {formatMetric(snapshot.uploadMbps, 2)}
              </span>
              <span className="font-mono text-sm font-medium text-slate-500 dark:text-slate-400">
                {dict.test.unitMbps}
              </span>
            </div>
          </div>
        </div>

        {/* Tier 2: Latency, Jitter, Loaded Latency, Packet Loss */}
        <div className="grid grid-cols-2 divide-y divide-slate-200 border-t border-slate-200 lg:grid-cols-4 lg:divide-x lg:divide-y-0 rtl:lg:divide-x-reverse dark:divide-slate-800 dark:border-slate-800">
          <div className="p-4 sm:p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {dict.test.latencyLabel}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5" dir="ltr">
              <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {formatMetric(snapshot.latencyIdleMedianMs, 1)}
              </span>
              <span className="font-mono text-xs text-slate-500">{dict.test.unitMs}</span>
            </div>
            <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400" dir="ltr">
              {snapshot.latencyIdleMinMs !== null
                ? `${snapshot.latencyIdleMinMs}–${snapshot.latencyIdleMaxMs} ms`
                : dict.test.idleSubNote}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {dict.test.jitterLabel}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5" dir="ltr">
              <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {formatMetric(snapshot.jitterMs, 1)}
              </span>
              <span className="font-mono text-xs text-slate-500">{dict.test.unitMs}</span>
            </div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {dict.test.jitterSubNote}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {dict.test.loadedLatencyLabel}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5" dir="ltr">
              <span className="font-mono text-xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
                {formatMetric(snapshot.latencyLoadedDlMs, 0)}
                <span className="mx-1 text-slate-400">/</span>
                {formatMetric(snapshot.latencyLoadedUlMs, 0)}
              </span>
              <span className="font-mono text-xs text-slate-500">{dict.test.unitMs}</span>
            </div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {dlDeltaMs !== null
                ? `${dict.test.bufferbloatDeltaPrefix} +${dlDeltaMs} ms`
                : `${dict.test.loadedDlSub} · ${dict.test.loadedUlSub}`}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {dict.test.packetLossLabel}
            </div>
            <div className="mt-1.5 text-lg font-semibold text-slate-400 dark:text-slate-500">
              {dict.test.packetLossUnavailable}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {dict.test.packetLossNote}
            </div>
          </div>
        </div>

        {/* Shareable Report Actions (only after real save) */}
        {snapshot.savedResultId && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-emerald-50/40 px-5 py-3 sm:px-6 dark:border-slate-800 dark:bg-emerald-950/15">
            <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
              {dict.test.resultSaved}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copiedShare ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Share2 className="h-3.5 w-3.5" />}
                <span>{copiedShare ? dict.test.copiedShare : dict.test.shareBtn}</span>
              </button>
              <Link
                href={`/${locale}/results/${snapshot.savedResultId}`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
              >
                <span>{dict.test.openReportBtn}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {/* Integrated Connection & Privacy Metadata Strip */}
        <div className="border-t border-slate-200 bg-slate-50/80 px-5 py-3.5 text-xs text-slate-600 sm:px-6 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span>
                <span className="text-slate-500 dark:text-slate-400">{dict.test.ispLabel}: </span>
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  {network.ispName || dict.test.unknownValue}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span>
                <span className="text-slate-500 dark:text-slate-400">{dict.test.asnLabel}: </span>
                <strong className="font-mono font-medium text-slate-800 dark:text-slate-200" dir="ltr">
                  {network.asn ? `AS${network.asn}` : dict.test.unknownValue}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span>
                <span className="text-slate-500 dark:text-slate-400">{dict.test.locationLabel}: </span>
                <strong className="font-medium text-slate-800 dark:text-slate-200">
                  {network.approxCity || network.countryCode
                    ? [network.approxCity, network.countryCode].filter(Boolean).join(', ')
                    : dict.test.unknownValue}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span>
                <span className="text-slate-500 dark:text-slate-400">{dict.test.ipVersionLabel}: </span>
                <strong className="font-mono font-medium text-slate-800 dark:text-slate-200" dir="ltr">
                  {network.ipVersion === 'unknown' ? dict.test.unknownValue : network.ipVersion}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{dict.test.privacyQuickNote}</span>
            </div>
          </div>

          <p className="mt-2 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
            {network.status !== 'resolved' ? `${dict.test.localEnvNote} ` : ''}
            {dict.test.approxLocationHint}
          </p>
        </div>
      </section>

      {/* Before starting: quiet guidance without empty dashboard clutter */}
      {!hasLiveData && snapshot.phase === 'idle' && (
        <p className="mt-4 text-center text-xs leading-6 text-slate-500 dark:text-slate-400">
          {dict.test.idleHint}
        </p>
      )}

      {/* Progressive Measurement Charts & Analysis (shown cleanly once test runs) */}
      {hasLiveData && (
        <div className="mt-6 space-y-6">
          {/* Live Throughput & Idle vs Loaded Latency */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b0f17]">
              <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {dict.test.liveChartTitle}
              </h2>
              <LiveThroughputChart series={snapshot.liveSeries} dict={dict} />
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b0f17]">
              <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {dict.test.latencyChartTitle}
              </h2>
              <LatencyComparisonChart
                idleMedianMs={snapshot.latencyIdleMedianMs}
                loadedDlMs={snapshot.latencyLoadedDlMs}
                loadedUlMs={snapshot.latencyLoadedUlMs}
                dict={dict}
              />
            </section>
          </div>

          {/* Progressive Payload Size Breakdown (Cloudflare signature) */}
          {snapshot.bucketMetrics.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b0f17]">
              <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {dict.test.bucketChartTitle}
              </h2>
              <div className="space-y-5">
                <SizeBucketChart buckets={snapshot.bucketMetrics} dict={dict} />

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="py-2 text-start font-medium">{dict.test.payloadSizeLabel}</th>
                        <th className="py-2 text-end font-medium">{dict.test.minLabel}</th>
                        <th className="py-2 text-end font-medium">{dict.test.medianLabel}</th>
                        <th className="py-2 text-end font-medium">{dict.test.p90HeaderLabel}</th>
                        <th className="py-2 text-end font-medium">{dict.test.maxLabel}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {snapshot.bucketMetrics.map((b, idx) => (
                        <tr key={`${b.direction}-${b.sizeLabel}-${idx}`}>
                          <td className="py-2 font-mono font-medium text-slate-800 dark:text-slate-200" dir="ltr">
                            {b.direction === 'download' ? '↓' : '↑'} {b.sizeLabel}
                          </td>
                          <td className="py-2 text-end font-mono tabular-nums text-slate-600 dark:text-slate-400" dir="ltr">
                            {b.minMbps.toFixed(2)}
                          </td>
                          <td className="py-2 text-end font-mono tabular-nums text-slate-800 dark:text-slate-200" dir="ltr">
                            {b.medianMbps.toFixed(2)}
                          </td>
                          <td className="py-2 text-end font-mono font-semibold tabular-nums text-cyan-700 dark:text-cyan-400" dir="ltr">
                            {b.p90Mbps.toFixed(2)}
                          </td>
                          <td className="py-2 text-end font-mono tabular-nums text-slate-600 dark:text-slate-400" dir="ltr">
                            {b.maxMbps.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* Quality Assessment (ONLY shown after real measurements complete) */}
          {snapshot.networkQuality && (
            <NetworkQualityPanel quality={snapshot.networkQuality} dict={dict} />
          )}
        </div>
      )}

      {/* Below Results Reserved Ad Slot (quiet space when no campaign) */}
      <AdSlot
        slotKey="AD-03"
        locale={locale}
        dict={dict}
        isTestRunning={isRunning}
        className="mt-6"
      />

      <NodeInspectorModal
        node={selectedNode}
        open={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        locale={locale}
        dict={dict}
      />
    </div>
  );
}
