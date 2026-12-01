import crypto from 'node:crypto';
import { nanoid } from 'nanoid';
import { APP_CONFIG } from '@/lib/config';

export interface TestSessionPayload {
  sid: string;
  nodeId: string;
  clientHash: string;
  iat: number;
  exp: number;
}

interface ActiveSessionState {
  sid: string;
  nodeId: string;
  clientHash: string;
  expMs: number;
  downloadedBytes: number;
  uploadedBytes: number;
  resultSaved: boolean;
}

interface SessionStore {
  signingSecret: Buffer;
  dailySaltSeed: string;
  activeSessions: Map<string, ActiveSessionState>;
  rateLimitBuckets: Map<string, number[]>;
}

const globalForSession = globalThis as typeof globalThis & {
  __iilSessionStore?: SessionStore;
};

function getSessionStore(): SessionStore {
  if (!globalForSession.__iilSessionStore) {
    globalForSession.__iilSessionStore = {
      signingSecret: process.env.SPEEDTEST_SIGNING_SECRET
        ? Buffer.from(process.env.SPEEDTEST_SIGNING_SECRET, 'utf8')
        : crypto.randomBytes(32),
      dailySaltSeed: process.env.IP_HASH_SALT || crypto.randomBytes(16).toString('hex'),
      activeSessions: new Map<string, ActiveSessionState>(),
      rateLimitBuckets: new Map<string, number[]>(),
    };
  }
  return globalForSession.__iilSessionStore;
}

function purgeExpiredState(nowMs: number): void {
  const { activeSessions, rateLimitBuckets } = getSessionStore();
  for (const [sid, state] of activeSessions.entries()) {
    if (state.expMs <= nowMs) {
      activeSessions.delete(sid);
    }
  }
  if (rateLimitBuckets.size > 5000) {
    for (const [key, timestamps] of rateLimitBuckets.entries()) {
      const fresh = timestamps.filter((ts) => nowMs - ts < 15 * 60 * 1000);
      if (fresh.length === 0) {
        rateLimitBuckets.delete(key);
      } else {
        rateLimitBuckets.set(key, fresh);
      }
    }
  }
}

export function hashClientIpDaily(rawIp: string): string {
  const { dailySaltSeed } = getSessionStore();
  const day = new Date().toISOString().slice(0, 10);
  return crypto
    .createHmac('sha256', `${dailySaltSeed}:${day}`)
    .update(rawIp || 'unknown')
    .digest('hex')
    .slice(0, 24);
}

export function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; retryAfterSec: number } {
  const { rateLimitBuckets } = getSessionStore();
  const nowMs = Date.now();
  const existing = rateLimitBuckets.get(bucketKey) || [];
  const valid = existing.filter((ts) => nowMs - ts < windowMs);

  if (valid.length >= maxRequests) {
    const oldest = valid[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (nowMs - oldest)) / 1000));
    rateLimitBuckets.set(bucketKey, valid);
    return { allowed: false, retryAfterSec };
  }

  valid.push(nowMs);
  rateLimitBuckets.set(bucketKey, valid);
  return { allowed: true, retryAfterSec: 0 };
}

function signPayload(encodedPayload: string): string {
  const { signingSecret } = getSessionStore();
  return crypto.createHmac('sha256', signingSecret).update(encodedPayload).digest('base64url');
}

export function createTestSession(
  nodeId: string,
  rawClientIp: string,
):
  | {
      ok: true;
      token: string;
      session: TestSessionPayload;
    }
  | {
      ok: false;
      reason: 'rate_limited' | 'server_busy';
      retryAfterSec: number;
    } {
  const { activeSessions } = getSessionStore();
  const nowMs = Date.now();
  purgeExpiredState(nowMs);

  const clientHash = hashClientIpDaily(rawClientIp);
  const rl = checkRateLimit(
    `session:${clientHash}`,
    APP_CONFIG.limits.rateLimitSessionsPer10M,
    10 * 60 * 1000,
  );
  if (!rl.allowed) {
    return { ok: false, reason: 'rate_limited', retryAfterSec: rl.retryAfterSec };
  }

  if (activeSessions.size >= APP_CONFIG.limits.maxConcurrentTests) {
    return { ok: false, reason: 'server_busy', retryAfterSec: 5 };
  }

  const sid = nanoid(16);
  const iat = Math.floor(nowMs / 1000);
  const exp = iat + APP_CONFIG.limits.testSessionTtlSeconds;

  const payload: TestSessionPayload = {
    sid,
    nodeId,
    clientHash,
    iat,
    exp,
  };

  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encoded);
  const token = `${encoded}.${sig}`;

  activeSessions.set(sid, {
    sid,
    nodeId,
    clientHash,
    expMs: exp * 1000,
    downloadedBytes: 0,
    uploadedBytes: 0,
    resultSaved: false,
  });

  return { ok: true, token, session: payload };
}

export function verifyTestSession(token: string | null | undefined): TestSessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = signPayload(encoded);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TestSessionPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!parsed.sid || !parsed.exp || parsed.exp < nowSec) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function consumeDownloadBudget(sid: string, requestedBytes: number): boolean {
  const { activeSessions } = getSessionStore();
  const nowMs = Date.now();
  purgeExpiredState(nowMs);
  const state = activeSessions.get(sid);
  if (!state) return false;
  if (state.downloadedBytes + requestedBytes > APP_CONFIG.limits.maxSessionDownloadBytes) {
    return false;
  }
  state.downloadedBytes += requestedBytes;
  return true;
}

export function consumeUploadBudget(sid: string, additionalBytes: number): boolean {
  const { activeSessions } = getSessionStore();
  const nowMs = Date.now();
  purgeExpiredState(nowMs);
  const state = activeSessions.get(sid);
  if (!state) return false;
  if (state.uploadedBytes + additionalBytes > APP_CONFIG.limits.maxSessionUploadBytes) {
    return false;
  }
  state.uploadedBytes += additionalBytes;
  return true;
}

export function markSessionResultSaved(sid: string): boolean {
  const { activeSessions } = getSessionStore();
  const state = activeSessions.get(sid);
  if (!state || state.resultSaved) return false;
  state.resultSaved = true;
  activeSessions.delete(sid);
  return true;
}

export function releaseTestSession(sid: string): void {
  const { activeSessions } = getSessionStore();
  activeSessions.delete(sid);
}

export function getConcurrencySnapshot(): { active: number; max: number } {
  const { activeSessions } = getSessionStore();
  purgeExpiredState(Date.now());
  return {
    active: activeSessions.size,
    max: APP_CONFIG.limits.maxConcurrentTests,
  };
}
