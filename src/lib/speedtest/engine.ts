import type { NetworkQualitySummary, SizeBucketStat } from '@/lib/db/types';
import { computeJitterMs, evaluateNetworkQuality, percentile, summarizeBucket } from './scoring';

export type TestPhase =
  | 'idle'
  | 'session'
  | 'latency'
  | 'download'
  | 'upload'
  | 'saving'
  | 'completed'
  | 'stopped'
  | 'busy'
  | 'error';

export interface LivePoint {
  tMs: number;
  mbps: number;
  direction: 'download' | 'upload';
}

export interface LiveTestSnapshot {
  phase: TestPhase;
  progressPct: number;
  errorCode: string | null;
  saveFailed: boolean;
  downloadMbps: number | null;
  uploadMbps: number | null;
  latencyIdleMedianMs: number | null;
  latencyIdleMinMs: number | null;
  latencyIdleMaxMs: number | null;
  jitterMs: number | null;
  latencyLoadedDlMs: number | null;
  latencyLoadedUlMs: number | null;
  idlePingSamples: number[];
  loadedDlPingSamples: number[];
  loadedUlPingSamples: number[];
  liveSeries: LivePoint[];
  bucketMetrics: SizeBucketStat[];
  networkQuality: NetworkQualitySummary | null;
  savedResultId: string | null;
}

interface SessionResponse {
  token: string;
  nodeId: string;
  limits: {
    maxDownloadChunkBytes: number;
    maxUploadChunkBytes: number;
    maxSessionDownloadBytes: number;
    maxSessionUploadBytes: number;
    maxPhaseDurationMs: number;
  };
}

class SpeedTestError extends Error {
  code: string;
  status: number;

  constructor(code: string, status = 500) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

function createRandomPayload(bytes: number): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(bytes);
  const view = new Uint8Array(buffer);
  const step = 65536;
  for (let offset = 0; offset < bytes; offset += step) {
    const slice = view.subarray(offset, Math.min(offset + step, bytes));
    crypto.getRandomValues(slice);
  }
  return view;
}

function uploadWithProgress(
  url: string,
  token: string,
  payload: Uint8Array<ArrayBuffer>,
  signal: AbortSignal,
  onProgress: (loadedBytes: number, elapsedMs: number) => void,
): Promise<{ bytes: number; elapsedMs: number }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const startedAt = performance.now();

    const onAbort = () => {
      xhr.abort();
      reject(new DOMException('Aborted', 'AbortError'));
    };

    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    signal.addEventListener('abort', onAbort, { once: true });

    xhr.open('POST', url, true);
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.setRequestHeader('x-test-session', token);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(event.loaded, Math.max(1, performance.now() - startedAt));
      }
    };

    xhr.onload = () => {
      signal.removeEventListener('abort', onAbort);
      const elapsedMs = Math.max(1, performance.now() - startedAt);
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({ bytes: payload.byteLength, elapsedMs });
      } else {
        reject(new SpeedTestError(`upload_http_${xhr.status}`, xhr.status));
      }
    };

    xhr.onerror = () => {
      signal.removeEventListener('abort', onAbort);
      reject(new SpeedTestError('upload_network_error', 0));
    };

    xhr.send(payload);
  });
}

function releaseSessionBestEffort(token: string | null): void {
  if (!token) return;
  fetch('/api/speedtest/session', {
    method: 'DELETE',
    headers: { 'x-test-session': token },
    keepalive: true,
  }).catch(() => {});
}

export async function runSpeedTest(params: {
  nodeId: string;
  endpointBaseUrl: string;
  signal: AbortSignal;
  onUpdate: (snapshot: LiveTestSnapshot) => void;
}): Promise<LiveTestSnapshot> {
  const { nodeId, endpointBaseUrl, signal, onUpdate } = params;
  const base = endpointBaseUrl.replace(/\/+$/, '');

  const state: LiveTestSnapshot = {
    phase: 'session',
    progressPct: 3,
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

  const emit = () =>
    onUpdate({
      ...state,
      idlePingSamples: [...state.idlePingSamples],
      loadedDlPingSamples: [...state.loadedDlPingSamples],
      loadedUlPingSamples: [...state.loadedUlPingSamples],
      liveSeries: [...state.liveSeries],
      bucketMetrics: [...state.bucketMetrics],
    });

  emit();

  let sessionToken: string | null = null;

  try {
    // 1. Acquire signed session
    const sessionRes = await fetch('/api/speedtest/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nodeId }),
      cache: 'no-store',
      signal,
    });

    if (!sessionRes.ok) {
      let errCode = `session_http_${sessionRes.status}`;
      try {
        const errJson = (await sessionRes.json()) as { error?: string };
        if (errJson.error) errCode = errJson.error;
      } catch {
        // ignore JSON parse failure
      }
      state.phase = sessionRes.status === 503 || sessionRes.status === 429 ? 'busy' : 'error';
      state.errorCode = errCode;
      state.progressPct = 0;
      emit();
      return state;
    }

    const session = (await sessionRes.json()) as SessionResponse;
    sessionToken = session.token;
    const { limits } = session;

    const measureSinglePing = async (): Promise<number> => {
      const t0 = performance.now();
      const res = await fetch(`${base}/ping?ts=${Date.now()}&r=${Math.random()}`, {
        method: 'GET',
        cache: 'no-store',
        headers: { 'x-test-session': sessionToken! },
        signal,
      });
      if (!res.ok) {
        throw new SpeedTestError(`ping_http_${res.status}`, res.status);
      }
      return Number((performance.now() - t0).toFixed(2));
    };

    // 2. Idle Latency & Jitter Phase (2 warm-up probes + 12 measured probes)
    state.phase = 'latency';
    state.progressPct = 6;
    emit();

    const totalPingProbes = 14;
    const warmupCount = 2;
    for (let i = 0; i < totalPingProbes; i += 1) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      const rtt = await measureSinglePing();
      if (i >= warmupCount) {
        state.idlePingSamples.push(rtt);
        state.latencyIdleMedianMs = percentile(state.idlePingSamples, 50);
        state.latencyIdleMinMs = Number(Math.min(...state.idlePingSamples).toFixed(1));
        state.latencyIdleMaxMs = Number(Math.max(...state.idlePingSamples).toFixed(1));
        state.jitterMs = computeJitterMs(state.idlePingSamples);
      }
      state.progressPct = Math.round(6 + ((i + 1) / totalPingProbes) * 16);
      emit();
    }

    if (state.idlePingSamples.length === 0) {
      throw new SpeedTestError('ping_no_samples', 500);
    }

    // 3. Progressive Download Phase + Concurrent Loaded Latency
    state.phase = 'download';
    state.progressPct = 22;
    emit();

    const testStartMs = performance.now();
    const dlPhaseStart = performance.now();
    let dlBudgetRemaining = limits.maxSessionDownloadBytes;

    const dlBucketDefs = [
      { sizeLabel: '100 KB', sizeBytes: 100 * 1024, count: 4 },
      { sizeLabel: '1 MB', sizeBytes: 1024 * 1024, count: 4 },
      { sizeLabel: '5 MB', sizeBytes: 5 * 1024 * 1024, count: 3 },
      { sizeLabel: '10 MB', sizeBytes: 10 * 1024 * 1024, count: 2 },
    ].filter((b) => b.sizeBytes <= limits.maxDownloadChunkBytes);

    const totalDlRequests = dlBucketDefs.reduce((acc, b) => acc + b.count, 0) || 1;
    let completedDlRequests = 0;

    const allDownloadSamples: number[] = [];
    let loadedDlActive = true;
    const loadedDlLoop = (async () => {
      while (loadedDlActive && !signal.aborted) {
        await new Promise((r) => setTimeout(r, 550));
        if (!loadedDlActive || signal.aborted) break;
        try {
          const rtt = await measureSinglePing();
          state.loadedDlPingSamples.push(rtt);
          state.latencyLoadedDlMs = percentile(state.loadedDlPingSamples, 50);
          emit();
        } catch {
          // Stop loaded probe loop cleanly if aborted or transient
          break;
        }
      }
    })();

    try {
      for (const def of dlBucketDefs) {
        const bucketSamples: number[] = [];
        for (let i = 0; i < def.count; i += 1) {
          if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
          if (performance.now() - dlPhaseStart > limits.maxPhaseDurationMs) break;
          if (dlBudgetRemaining < def.sizeBytes) break;

          dlBudgetRemaining -= def.sizeBytes;
          const reqStart = performance.now();
          let lastEmit = reqStart;
          let bytesRead = 0;

          const res = await fetch(`${base}/download?bytes=${def.sizeBytes}&r=${Math.random()}`, {
            method: 'GET',
            cache: 'no-store',
            headers: { 'x-test-session': sessionToken },
            signal,
          });

          if (!res.ok || !res.body) {
            throw new SpeedTestError(`download_http_${res.status}`, res.status);
          }

          const reader = res.body.getReader();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              bytesRead += value.byteLength;
              const now = performance.now();
              if (now - lastEmit >= 160 && bytesRead > 0) {
                const elapsedSec = Math.max(0.01, (now - reqStart) / 1000);
                const mbps = Number(((bytesRead * 8) / (elapsedSec * 1_000_000)).toFixed(2));
                state.liveSeries.push({ tMs: Math.round(now - testStartMs), mbps, direction: 'download' });
                state.downloadMbps =
                  allDownloadSamples.length > 0 ? percentile([...allDownloadSamples, mbps], 90) : mbps;
                lastEmit = now;
                emit();
              }
            }
          }

          if (bytesRead === 0) {
            throw new SpeedTestError('download_empty_body', 500);
          }

          const totalSec = Math.max(0.005, (performance.now() - reqStart) / 1000);
          const sampleMbps = Number(((bytesRead * 8) / (totalSec * 1_000_000)).toFixed(2));
          bucketSamples.push(sampleMbps);
          allDownloadSamples.push(sampleMbps);
          completedDlRequests += 1;

          state.liveSeries.push({
            tMs: Math.round(performance.now() - testStartMs),
            mbps: sampleMbps,
            direction: 'download',
          });
          state.downloadMbps = percentile(allDownloadSamples, 90);
          const timeFraction = Math.min(1, (performance.now() - dlPhaseStart) / limits.maxPhaseDurationMs);
          const countFraction = completedDlRequests / totalDlRequests;
          state.progressPct = Math.round(22 + Math.max(timeFraction, countFraction) * 38);
          emit();
        }
        if (bucketSamples.length > 0) {
          state.bucketMetrics.push(summarizeBucket('download', def.sizeLabel, def.sizeBytes, bucketSamples));
          emit();
        }
      }
    } finally {
      loadedDlActive = false;
      await loadedDlLoop;
    }

    if (allDownloadSamples.length === 0) {
      throw new SpeedTestError('download_no_samples', 500);
    }

    // 4. Progressive Upload Phase + Concurrent Loaded Latency
    state.phase = 'upload';
    state.progressPct = 62;
    emit();

    const ulPhaseStart = performance.now();
    let ulBudgetRemaining = limits.maxSessionUploadBytes;

    const ulBucketDefs = [
      { sizeLabel: '100 KB', sizeBytes: 100 * 1024, count: 4 },
      { sizeLabel: '1 MB', sizeBytes: 1024 * 1024, count: 4 },
      { sizeLabel: '5 MB', sizeBytes: 5 * 1024 * 1024, count: 2 },
    ].filter((b) => b.sizeBytes <= limits.maxUploadChunkBytes);

    const totalUlRequests = ulBucketDefs.reduce((acc, b) => acc + b.count, 0) || 1;
    let completedUlRequests = 0;

    const allUploadSamples: number[] = [];
    let loadedUlActive = true;
    const loadedUlLoop = (async () => {
      while (loadedUlActive && !signal.aborted) {
        await new Promise((r) => setTimeout(r, 550));
        if (!loadedUlActive || signal.aborted) break;
        try {
          const rtt = await measureSinglePing();
          state.loadedUlPingSamples.push(rtt);
          state.latencyLoadedUlMs = percentile(state.loadedUlPingSamples, 50);
          emit();
        } catch {
          break;
        }
      }
    })();

    try {
      const maxUlBytes = Math.max(...ulBucketDefs.map((b) => b.sizeBytes), 100 * 1024);
      const sharedUploadPayload = createRandomPayload(maxUlBytes);

      for (const def of ulBucketDefs) {
        const bucketSamples: number[] = [];
        const chunkPayload = new Uint8Array(sharedUploadPayload.buffer.slice(0, def.sizeBytes));

        for (let i = 0; i < def.count; i += 1) {
          if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
          if (performance.now() - ulPhaseStart > limits.maxPhaseDurationMs) break;
          if (ulBudgetRemaining < def.sizeBytes) break;

          ulBudgetRemaining -= def.sizeBytes;
          let lastEmit = performance.now();

          const { bytes, elapsedMs } = await uploadWithProgress(
            `${base}/upload?r=${Math.random()}`,
            sessionToken,
            chunkPayload,
            signal,
            (loadedBytes, curElapsedMs) => {
              const now = performance.now();
              if (now - lastEmit >= 160 && loadedBytes > 0) {
                const mbps = Number(((loadedBytes * 8) / ((curElapsedMs / 1000) * 1_000_000)).toFixed(2));
                state.liveSeries.push({ tMs: Math.round(now - testStartMs), mbps, direction: 'upload' });
                state.uploadMbps =
                  allUploadSamples.length > 0 ? percentile([...allUploadSamples, mbps], 90) : mbps;
                lastEmit = now;
                emit();
              }
            },
          );

          const sampleMbps = Number(((bytes * 8) / ((elapsedMs / 1000) * 1_000_000)).toFixed(2));
          bucketSamples.push(sampleMbps);
          allUploadSamples.push(sampleMbps);
          completedUlRequests += 1;

          state.liveSeries.push({
            tMs: Math.round(performance.now() - testStartMs),
            mbps: sampleMbps,
            direction: 'upload',
          });
          state.uploadMbps = percentile(allUploadSamples, 90);
          const timeFraction = Math.min(1, (performance.now() - ulPhaseStart) / limits.maxPhaseDurationMs);
          const countFraction = completedUlRequests / totalUlRequests;
          state.progressPct = Math.round(62 + Math.max(timeFraction, countFraction) * 32);
          emit();
        }
        if (bucketSamples.length > 0) {
          state.bucketMetrics.push(summarizeBucket('upload', def.sizeLabel, def.sizeBytes, bucketSamples));
          emit();
        }
      }
    } finally {
      loadedUlActive = false;
      await loadedUlLoop;
    }

    if (allUploadSamples.length === 0) {
      throw new SpeedTestError('upload_no_samples', 500);
    }

    const finalDl = state.downloadMbps ?? 0;
    const finalUl = state.uploadMbps ?? 0;
    const finalIdleLat = state.latencyIdleMedianMs ?? 0;
    const finalJitter = state.jitterMs ?? 0;

    state.networkQuality = evaluateNetworkQuality({
      downloadMbps: finalDl,
      uploadMbps: finalUl,
      idleLatencyMs: finalIdleLat,
      jitterMs: finalJitter,
      loadedLatencyDlMs: state.latencyLoadedDlMs,
    });

    // 5. Save anonymized result to SQLite
    state.phase = 'saving';
    state.progressPct = 96;
    emit();

    try {
      const saveRes = await fetch('/api/results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-test-session': sessionToken,
        },
        body: JSON.stringify({
          sessionToken,
          downloadMbps: finalDl,
          uploadMbps: finalUl,
          latencyIdleMedianMs: finalIdleLat,
          latencyIdleMinMs: state.latencyIdleMinMs ?? finalIdleLat,
          latencyIdleMaxMs: state.latencyIdleMaxMs ?? finalIdleLat,
          jitterMs: finalJitter,
          latencyLoadedDlMs: state.latencyLoadedDlMs,
          latencyLoadedUlMs: state.latencyLoadedUlMs,
          bucketMetrics: state.bucketMetrics,
        }),
        signal,
      });

      if (saveRes.ok) {
        const savedJson = (await saveRes.json()) as { result?: { id?: string } };
        state.savedResultId = savedJson.result?.id ?? null;
      } else {
        state.saveFailed = true;
      }
    } catch (saveErr) {
      if (saveErr instanceof DOMException && saveErr.name === 'AbortError') {
        throw saveErr;
      }
      state.saveFailed = true;
    }

    state.phase = 'completed';
    state.progressPct = 100;
    emit();
    return state;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      releaseSessionBestEffort(sessionToken);
      state.phase = 'stopped';
      emit();
      return state;
    }

    releaseSessionBestEffort(sessionToken);
    const code = err instanceof SpeedTestError ? err.code : 'network_error';
    const status = err instanceof SpeedTestError ? err.status : 500;
    state.phase = status === 503 || status === 429 ? 'busy' : 'error';
    state.errorCode = code;
    emit();
    return state;
  }
}
