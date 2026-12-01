import type { NetworkQualitySummary, SizeBucketStat } from '@/lib/db/types';
import type { QualityRating } from '@/lib/i18n/types';

export function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(idx);
  const upper = Math.ceil(idx);
  if (lower === upper) return Number(sorted[lower].toFixed(2));
  const weight = idx - lower;
  const interpolated = sorted[lower] * (1 - weight) + sorted[upper] * weight;
  return Number(interpolated.toFixed(2));
}

export function computeJitterMs(samples: number[]): number {
  if (samples.length < 2) return 0;
  let totalDelta = 0;
  for (let i = 1; i < samples.length; i += 1) {
    totalDelta += Math.abs(samples[i] - samples[i - 1]);
  }
  return Number((totalDelta / (samples.length - 1)).toFixed(2));
}

export function summarizeBucket(
  direction: 'download' | 'upload',
  sizeLabel: string,
  sizeBytes: number,
  samplesMbps: number[],
): SizeBucketStat {
  const clean = samplesMbps.filter((v) => Number.isFinite(v) && v >= 0);
  if (clean.length === 0) {
    return {
      direction,
      sizeLabel,
      sizeBytes,
      samplesMbps: [],
      minMbps: 0,
      p25Mbps: 0,
      medianMbps: 0,
      p75Mbps: 0,
      p90Mbps: 0,
      maxMbps: 0,
    };
  }
  const sorted = [...clean].sort((a, b) => a - b);
  return {
    direction,
    sizeLabel,
    sizeBytes,
    samplesMbps: clean.map((v) => Number(v.toFixed(2))),
    minMbps: Number(sorted[0].toFixed(2)),
    p25Mbps: percentile(sorted, 25),
    medianMbps: percentile(sorted, 50),
    p75Mbps: percentile(sorted, 75),
    p90Mbps: percentile(sorted, 90),
    maxMbps: Number(sorted[sorted.length - 1].toFixed(2)),
  };
}

/**
 * Experimental Network Quality evaluation model (Phase 1).
 * Note: Packet Loss is intentionally excluded until Phase 3 WebRTC/UDP is available.
 * Thresholds are documented transparently on /methodology.
 */
export function evaluateNetworkQuality(params: {
  downloadMbps: number;
  uploadMbps: number;
  idleLatencyMs: number;
  jitterMs: number;
  loadedLatencyDlMs: number | null;
}): NetworkQualitySummary {
  const { downloadMbps, uploadMbps, idleLatencyMs, jitterMs, loadedLatencyDlMs } = params;
  const loadedDelta =
    loadedLatencyDlMs !== null ? Math.max(0, loadedLatencyDlMs - idleLatencyMs) : 0;

  let streaming: QualityRating = 'poor';
  if (downloadMbps >= 35 && idleLatencyMs <= 120 && jitterMs <= 25) {
    streaming = 'great';
  } else if (downloadMbps >= 15 && idleLatencyMs <= 200) {
    streaming = 'good';
  } else if (downloadMbps >= 5) {
    streaming = 'average';
  }

  let gaming: QualityRating = 'poor';
  if (
    idleLatencyMs <= 45 &&
    jitterMs <= 10 &&
    loadedDelta <= 30 &&
    downloadMbps >= 10 &&
    uploadMbps >= 3
  ) {
    gaming = 'great';
  } else if (idleLatencyMs <= 85 && jitterMs <= 20 && loadedDelta <= 70 && downloadMbps >= 5) {
    gaming = 'good';
  } else if (idleLatencyMs <= 140 && jitterMs <= 35) {
    gaming = 'average';
  }

  let videoCalls: QualityRating = 'poor';
  if (
    downloadMbps >= 10 &&
    uploadMbps >= 5 &&
    idleLatencyMs <= 80 &&
    jitterMs <= 15 &&
    loadedDelta <= 50
  ) {
    videoCalls = 'great';
  } else if (downloadMbps >= 4 && uploadMbps >= 2 && idleLatencyMs <= 140 && jitterMs <= 30) {
    videoCalls = 'good';
  } else if (downloadMbps >= 1.5 && uploadMbps >= 1) {
    videoCalls = 'average';
  }

  return {
    isExperimental: true,
    streaming,
    gaming,
    videoCalls,
  };
}
