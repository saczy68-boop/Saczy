import { nanoid } from 'nanoid';
import { NextResponse } from 'next/server';
import { APP_CONFIG } from '@/lib/config';
import { nodeRepo, testResultRepo } from '@/lib/db';
import type { SizeBucketStat } from '@/lib/db/types';
import { classifyDevice, resolveNetworkInfo } from '@/lib/network/geoip';
import {
  checkRateLimit,
  markSessionResultSaved,
  verifyTestSession,
} from '@/lib/security/session';
import { evaluateNetworkQuality } from '@/lib/speedtest/scoring';

export const dynamic = 'force-dynamic';

function isValidNumber(val: unknown, min: number, max: number): val is number {
  return typeof val === 'number' && Number.isFinite(val) && val >= min && val <= max;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const token =
    request.headers.get('x-test-session') ||
    (typeof body.sessionToken === 'string' ? body.sessionToken : null);

  const session = verifyTestSession(token);
  if (!session) {
    return NextResponse.json({ error: 'invalid_or_expired_session' }, { status: 403 });
  }

  const rl = checkRateLimit(
    `results:${session.clientHash}`,
    APP_CONFIG.limits.rateLimitResultsPer10M,
    10 * 60 * 1000,
  );
  if (!rl.allowed) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  if (!markSessionResultSaved(session.sid)) {
    return NextResponse.json({ error: 'session_already_finalized' }, { status: 409 });
  }

  const node = nodeRepo.findById(session.nodeId);
  if (!node) {
    return NextResponse.json({ error: 'invalid_node' }, { status: 400 });
  }

  const {
    downloadMbps,
    uploadMbps,
    latencyIdleMedianMs,
    latencyIdleMinMs,
    latencyIdleMaxMs,
    jitterMs,
    latencyLoadedDlMs,
    latencyLoadedUlMs,
    bucketMetrics,
  } = body;

  if (
    !isValidNumber(downloadMbps, 0, 20000) ||
    !isValidNumber(uploadMbps, 0, 20000) ||
    !isValidNumber(latencyIdleMedianMs, 0, 15000) ||
    !isValidNumber(latencyIdleMinMs, 0, 15000) ||
    !isValidNumber(latencyIdleMaxMs, 0, 15000) ||
    !isValidNumber(jitterMs, 0, 5000)
  ) {
    return NextResponse.json({ error: 'invalid_metrics_payload' }, { status: 400 });
  }

  const safeLoadedDl = isValidNumber(latencyLoadedDlMs, 0, 30000) ? latencyLoadedDlMs : null;
  const safeLoadedUl = isValidNumber(latencyLoadedUlMs, 0, 30000) ? latencyLoadedUlMs : null;

  const safeBuckets: SizeBucketStat[] = Array.isArray(bucketMetrics)
    ? (bucketMetrics as SizeBucketStat[]).slice(0, 12).map((b) => ({
        direction: b.direction === 'upload' ? 'upload' : 'download',
        sizeLabel: String(b.sizeLabel || '').slice(0, 20),
        sizeBytes: Number.isFinite(b.sizeBytes) ? Math.max(0, Number(b.sizeBytes)) : 0,
        samplesMbps: Array.isArray(b.samplesMbps)
          ? b.samplesMbps.slice(0, 20).map((n) => (Number.isFinite(n) ? Number(n) : 0))
          : [],
        minMbps: Number.isFinite(b.minMbps) ? Number(b.minMbps) : 0,
        p25Mbps: Number.isFinite(b.p25Mbps) ? Number(b.p25Mbps) : 0,
        medianMbps: Number.isFinite(b.medianMbps) ? Number(b.medianMbps) : 0,
        p75Mbps: Number.isFinite(b.p75Mbps) ? Number(b.p75Mbps) : 0,
        p90Mbps: Number.isFinite(b.p90Mbps) ? Number(b.p90Mbps) : 0,
        maxMbps: Number.isFinite(b.maxMbps) ? Number(b.maxMbps) : 0,
      }))
    : [];

  // Resolve network metadata on server (zero raw IP stored in DB)
  const network = await resolveNetworkInfo(request.headers);
  const deviceClass = classifyDevice(request.headers.get('user-agent'));
  const networkQuality = evaluateNetworkQuality({
    downloadMbps,
    uploadMbps,
    idleLatencyMs: latencyIdleMedianMs,
    jitterMs,
    loadedLatencyDlMs: safeLoadedDl,
  });

  const saved = testResultRepo.create({
    id: nanoid(12),
    nodeId: node.id,
    downloadMbps: Number(downloadMbps.toFixed(2)),
    uploadMbps: Number(uploadMbps.toFixed(2)),
    latencyIdleMedianMs: Number(latencyIdleMedianMs.toFixed(1)),
    latencyIdleMinMs: Number(latencyIdleMinMs.toFixed(1)),
    latencyIdleMaxMs: Number(latencyIdleMaxMs.toFixed(1)),
    jitterMs: Number(jitterMs.toFixed(1)),
    latencyLoadedDlMs: safeLoadedDl !== null ? Number(safeLoadedDl.toFixed(1)) : null,
    latencyLoadedUlMs: safeLoadedUl !== null ? Number(safeLoadedUl.toFixed(1)) : null,
    ipVersion: network.ipVersion,
    asn: network.asn,
    ispName: network.ispName,
    countryCode: network.countryCode,
    approxCity: network.approxCity,
    deviceClass,
    networkQuality,
    bucketMetrics: safeBuckets,
    dedupHash: session.clientHash,
  });

  return NextResponse.json({ result: saved }, { status: 201 });
}
