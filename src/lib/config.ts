function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const APP_CONFIG = {
  appName: 'Iran Internet Lab',
  appUrl: (process.env.APP_URL || 'http://localhost:3000').trim().replace(/\/+$/, ''),
  sqliteDbPath: (process.env.SQLITE_DB_PATH || '').trim() || './data/iran-internet-lab.db',
  dataRetentionDays: parsePositiveInt(process.env.DATA_RETENTION_DAYS, 90),

  // Resource & Abuse Protection Caps (configurable per VPS capacity)
  limits: {
    maxConcurrentTests: parsePositiveInt(process.env.MAX_CONCURRENT_TESTS, 12),
    rateLimitSessionsPer10M: parsePositiveInt(process.env.RATE_LIMIT_SESSIONS_PER_10M, 8),
    rateLimitPingPer2M: parsePositiveInt(process.env.RATE_LIMIT_PING_PER_2M, 180),
    rateLimitResultsPer10M: parsePositiveInt(process.env.RATE_LIMIT_RESULTS_PER_10M, 10),
    maxDownloadChunkBytes: parsePositiveInt(process.env.MAX_DOWNLOAD_CHUNK_BYTES, 10 * 1024 * 1024),
    maxUploadChunkBytes: parsePositiveInt(process.env.MAX_UPLOAD_CHUNK_BYTES, 10 * 1024 * 1024),
    maxSessionDownloadBytes: parsePositiveInt(process.env.MAX_SESSION_DOWNLOAD_BYTES, 120 * 1024 * 1024),
    maxSessionUploadBytes: parsePositiveInt(process.env.MAX_SESSION_UPLOAD_BYTES, 60 * 1024 * 1024),
    testSessionTtlSeconds: parsePositiveInt(process.env.TEST_SESSION_TTL_SECONDS, 90),
    maxPhaseDurationMs: parsePositiveInt(process.env.MAX_PHASE_DURATION_MS, 15000),
  },

  // Primary active server node metadata (reflects real host server only)
  primaryNode: {
    id: process.env.PRIMARY_NODE_ID || 'primary-host-node',
    nameFa: process.env.PRIMARY_NODE_NAME_FA || 'سرور اصلی آزمایشگاه',
    nameEn: process.env.PRIMARY_NODE_NAME_EN || 'Primary Lab Server',
    region: (process.env.PRIMARY_NODE_REGION === 'iran' ? 'iran' : 'international') as 'iran' | 'international',
    cityFa: process.env.PRIMARY_NODE_CITY_FA || 'میزبان آزمایشگاه',
    cityEn: process.env.PRIMARY_NODE_CITY_EN || 'Lab Host',
    countryCode: process.env.PRIMARY_NODE_COUNTRY_CODE || 'UN',
  },

  geoip: {
    cityDbPath: (process.env.GEOIP_CITY_DB_PATH || '').trim(),
    asnDbPath: (process.env.GEOIP_ASN_DB_PATH || '').trim(),
  },

  // Minimum sample threshold before displaying public aggregate conclusions
  minPublicStatsSamples: parsePositiveInt(process.env.MIN_PUBLIC_STATS_SAMPLES, 5),
} as const;
