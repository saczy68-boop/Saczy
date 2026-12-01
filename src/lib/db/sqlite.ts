import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { APP_CONFIG } from '@/lib/config';

let dbInstance: Database.Database | null = null;
let lastPruneTimestamp = 0;

function ensureDirectory(filePath: string): void {
  const dir = path.dirname(path.resolve(filePath));
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function initSchema(db: Database.Database): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS test_nodes (
      id TEXT PRIMARY KEY,
      name_fa TEXT NOT NULL,
      name_en TEXT NOT NULL,
      region TEXT NOT NULL CHECK(region IN ('iran', 'international')),
      city_fa TEXT NOT NULL,
      city_en TEXT NOT NULL,
      country_code TEXT NOT NULL,
      endpoint_base_url TEXT NOT NULL,
      protocols_json TEXT NOT NULL,
      is_primary_host INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      health_status TEXT NOT NULL DEFAULT 'online' CHECK(health_status IN ('online', 'degraded', 'offline')),
      last_health_check_at TEXT,
      last_health_rtt_ms REAL
    );

    CREATE TABLE IF NOT EXISTS speed_test_results (
      id TEXT PRIMARY KEY,
      node_id TEXT NOT NULL,
      download_mbps REAL NOT NULL,
      upload_mbps REAL NOT NULL,
      latency_idle_median_ms REAL NOT NULL,
      latency_idle_min_ms REAL NOT NULL,
      latency_idle_max_ms REAL NOT NULL,
      jitter_ms REAL NOT NULL,
      latency_loaded_dl_ms REAL,
      latency_loaded_ul_ms REAL,
      packet_loss_pct REAL,
      ip_version TEXT NOT NULL DEFAULT 'unknown',
      asn INTEGER,
      isp_name TEXT,
      country_code TEXT,
      approx_city TEXT,
      device_class TEXT NOT NULL DEFAULT 'unknown',
      network_quality_json TEXT NOT NULL,
      bucket_metrics_json TEXT NOT NULL,
      dedup_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (node_id) REFERENCES test_nodes(id)
    );

    CREATE INDEX IF NOT EXISTS idx_results_created_at ON speed_test_results(created_at);
    CREATE INDEX IF NOT EXISTS idx_results_node_created ON speed_test_results(node_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_results_asn_created ON speed_test_results(asn, created_at);

    CREATE TABLE IF NOT EXISTS daily_aggregates (
      date_utc TEXT NOT NULL,
      node_id TEXT NOT NULL,
      asn INTEGER NOT NULL DEFAULT 0,
      isp_name TEXT NOT NULL DEFAULT 'unknown',
      sample_count INTEGER NOT NULL DEFAULT 0,
      sum_download_mbps REAL NOT NULL DEFAULT 0,
      sum_upload_mbps REAL NOT NULL DEFAULT 0,
      sum_latency_ms REAL NOT NULL DEFAULT 0,
      sum_jitter_ms REAL NOT NULL DEFAULT 0,
      PRIMARY KEY (date_utc, node_id, asn)
    );

    CREATE TABLE IF NOT EXISTS ad_slots (
      slot_key TEXT PRIMARY KEY,
      title_fa TEXT NOT NULL,
      title_en TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      device_target TEXT NOT NULL CHECK(device_target IN ('desktop', 'mobile', 'all')),
      width_px INTEGER NOT NULL,
      height_px INTEGER NOT NULL,
      render_mode TEXT NOT NULL CHECK(render_mode IN ('reserved_house', 'image_link', 'html_sandbox')),
      payload_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ad_slot_daily_stats (
      date_utc TEXT NOT NULL,
      slot_key TEXT NOT NULL,
      impressions INTEGER NOT NULL DEFAULT 0,
      clicks INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (date_utc, slot_key),
      FOREIGN KEY (slot_key) REFERENCES ad_slots(slot_key)
    );
  `);
}

function seedBaselineData(db: Database.Database): void {
  const now = new Date().toISOString();
  const primary = APP_CONFIG.primaryNode;

  // Seed ONLY the real active primary host node (no fictional nodes)
  const upsertPrimaryNode = db.prepare(`
    INSERT INTO test_nodes (
      id, name_fa, name_en, region, city_fa, city_en, country_code,
      endpoint_base_url, protocols_json, is_primary_host, is_active,
      health_status, last_health_check_at, last_health_rtt_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 'online', ?, 1)
    ON CONFLICT(id) DO UPDATE SET
      name_fa = excluded.name_fa,
      name_en = excluded.name_en,
      region = excluded.region,
      city_fa = excluded.city_fa,
      city_en = excluded.city_en,
      country_code = excluded.country_code,
      is_active = 1
  `);

  upsertPrimaryNode.run(
    primary.id,
    primary.nameFa,
    primary.nameEn,
    primary.region,
    primary.cityFa,
    primary.cityEn,
    primary.countryCode,
    '/api/speedtest',
    JSON.stringify(['HTTPS', 'IPv4/IPv6']),
    now,
  );

  // Seed AD-01..AD-05 reserved slot configurations
  const insertAdSlot = db.prepare(`
    INSERT OR IGNORE INTO ad_slots (
      slot_key, title_fa, title_en, enabled, device_target,
      width_px, height_px, render_mode, payload_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const defaultSlots = [
    ['AD-01', 'بنر بالای صفحه اصلی', 'Top Leaderboard Slot', 1, 'all', 728, 90, 'reserved_house', '{}'],
    ['AD-02', 'بنر کناری دسکتاپ', 'Desktop Sidebar Slot', 1, 'desktop', 300, 250, 'reserved_house', '{}'],
    ['AD-03', 'بنر زیر نتایج تست', 'Below Results Banner', 1, 'all', 728, 90, 'reserved_house', '{}'],
    ['AD-04', 'بنر میانی مقالات', 'In-Article Ad Slot', 1, 'all', 728, 90, 'reserved_house', '{}'],
    ['AD-05', 'بنر صفحه آمار شبکه', 'Stats Page Banner', 1, 'all', 728, 90, 'reserved_house', '{}'],
  ] as const;

  for (const slot of defaultSlots) {
    insertAdSlot.run(...slot, now);
  }
}

export function getSqliteDb(): Database.Database {
  if (!dbInstance) {
    ensureDirectory(APP_CONFIG.sqliteDbPath);
    const db = new Database(path.resolve(APP_CONFIG.sqliteDbPath));
    initSchema(db);
    seedBaselineData(db);
    dbInstance = db;
  }

  // Opportunistic retention cleanup at most once per hour
  const nowMs = Date.now();
  if (nowMs - lastPruneTimestamp > 60 * 60 * 1000) {
    lastPruneTimestamp = nowMs;
    const cutoff = new Date(nowMs - APP_CONFIG.dataRetentionDays * 24 * 60 * 60 * 1000).toISOString();
    dbInstance.prepare('DELETE FROM speed_test_results WHERE created_at < ?').run(cutoff);
  }

  return dbInstance;
}
