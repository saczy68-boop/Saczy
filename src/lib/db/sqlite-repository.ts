import { getSqliteDb } from './sqlite';
import type {
  AdSlot,
  AdSlotRepository,
  AggregatedStatsOverview,
  CreateSpeedTestResultInput,
  NodeHealthStatus,
  NodeRegion,
  NodeRepository,
  SpeedTestResult,
  StatsRepository,
  TestNode,
  TestResultRepository,
} from './types';

function mapRowToNode(row: Record<string, unknown>): TestNode {
  return {
    id: String(row.id),
    nameFa: String(row.name_fa),
    nameEn: String(row.name_en),
    region: row.region as NodeRegion,
    cityFa: String(row.city_fa),
    cityEn: String(row.city_en),
    countryCode: String(row.country_code),
    endpointBaseUrl: String(row.endpoint_base_url),
    protocols: JSON.parse(String(row.protocols_json || '[]')) as string[],
    isPrimaryHost: Boolean(row.is_primary_host),
    isActive: Boolean(row.is_active),
    healthStatus: row.health_status as NodeHealthStatus,
    lastHealthCheckAt: row.last_health_check_at ? String(row.last_health_check_at) : null,
    lastHealthRttMs: row.last_health_rtt_ms !== null && row.last_health_rtt_ms !== undefined
      ? Number(row.last_health_rtt_ms)
      : null,
  };
}

function mapRowToResult(row: Record<string, unknown>): SpeedTestResult {
  return {
    id: String(row.id),
    nodeId: String(row.node_id),
    downloadMbps: Number(row.download_mbps),
    uploadMbps: Number(row.upload_mbps),
    latencyIdleMedianMs: Number(row.latency_idle_median_ms),
    latencyIdleMinMs: Number(row.latency_idle_min_ms),
    latencyIdleMaxMs: Number(row.latency_idle_max_ms),
    jitterMs: Number(row.jitter_ms),
    latencyLoadedDlMs: row.latency_loaded_dl_ms !== null ? Number(row.latency_loaded_dl_ms) : null,
    latencyLoadedUlMs: row.latency_loaded_ul_ms !== null ? Number(row.latency_loaded_ul_ms) : null,
    packetLossPct: row.packet_loss_pct !== null ? Number(row.packet_loss_pct) : null,
    ipVersion: row.ip_version as SpeedTestResult['ipVersion'],
    asn: row.asn !== null ? Number(row.asn) : null,
    ispName: row.isp_name ? String(row.isp_name) : null,
    countryCode: row.country_code ? String(row.country_code) : null,
    approxCity: row.approx_city ? String(row.approx_city) : null,
    deviceClass: row.device_class as SpeedTestResult['deviceClass'],
    networkQuality: JSON.parse(String(row.network_quality_json)),
    bucketMetrics: JSON.parse(String(row.bucket_metrics_json)),
    createdAt: String(row.created_at),
  };
}

export class SqliteTestResultRepository implements TestResultRepository {
  create(input: CreateSpeedTestResultInput): SpeedTestResult {
    const db = getSqliteDb();
    const now = new Date().toISOString();
    const dateUtc = now.slice(0, 10);

    const insertTx = db.transaction(() => {
      db.prepare(`
        INSERT INTO speed_test_results (
          id, node_id, download_mbps, upload_mbps,
          latency_idle_median_ms, latency_idle_min_ms, latency_idle_max_ms, jitter_ms,
          latency_loaded_dl_ms, latency_loaded_ul_ms, packet_loss_pct,
          ip_version, asn, isp_name, country_code, approx_city, device_class,
          network_quality_json, bucket_metrics_json, dedup_hash, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        input.id,
        input.nodeId,
        input.downloadMbps,
        input.uploadMbps,
        input.latencyIdleMedianMs,
        input.latencyIdleMinMs,
        input.latencyIdleMaxMs,
        input.jitterMs,
        input.latencyLoadedDlMs,
        input.latencyLoadedUlMs,
        input.ipVersion,
        input.asn,
        input.ispName,
        input.countryCode,
        input.approxCity,
        input.deviceClass,
        JSON.stringify(input.networkQuality),
        JSON.stringify(input.bucketMetrics),
        input.dedupHash,
        now,
      );

      db.prepare(`
        INSERT INTO daily_aggregates (
          date_utc, node_id, asn, isp_name, sample_count,
          sum_download_mbps, sum_upload_mbps, sum_latency_ms, sum_jitter_ms
        ) VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?)
        ON CONFLICT(date_utc, node_id, asn) DO UPDATE SET
          isp_name = CASE WHEN excluded.isp_name != 'unknown' THEN excluded.isp_name ELSE daily_aggregates.isp_name END,
          sample_count = daily_aggregates.sample_count + 1,
          sum_download_mbps = daily_aggregates.sum_download_mbps + excluded.sum_download_mbps,
          sum_upload_mbps = daily_aggregates.sum_upload_mbps + excluded.sum_upload_mbps,
          sum_latency_ms = daily_aggregates.sum_latency_ms + excluded.sum_latency_ms,
          sum_jitter_ms = daily_aggregates.sum_jitter_ms + excluded.sum_jitter_ms
      `).run(
        dateUtc,
        input.nodeId,
        input.asn ?? 0,
        input.ispName ?? 'unknown',
        input.downloadMbps,
        input.uploadMbps,
        input.latencyIdleMedianMs,
        input.jitterMs,
      );
    });

    insertTx();
    return this.findById(input.id)!;
  }

  findById(id: string): SpeedTestResult | null {
    const db = getSqliteDb();
    const row = db
      .prepare('SELECT * FROM speed_test_results WHERE id = ?')
      .get(id) as Record<string, unknown> | undefined;
    return row ? mapRowToResult(row) : null;
  }

  pruneOlderThanDays(days: number): number {
    const db = getSqliteDb();
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    const result = db.prepare('DELETE FROM speed_test_results WHERE created_at < ?').run(cutoff);
    return result.changes;
  }
}

export class SqliteNodeRepository implements NodeRepository {
  listActiveNodes(): TestNode[] {
    const db = getSqliteDb();
    const rows = db
      .prepare("SELECT * FROM test_nodes WHERE is_active = 1 AND health_status != 'offline' ORDER BY is_primary_host DESC, id ASC")
      .all() as Record<string, unknown>[];
    return rows.map(mapRowToNode);
  }

  findById(id: string): TestNode | null {
    const db = getSqliteDb();
    const row = db
      .prepare('SELECT * FROM test_nodes WHERE id = ?')
      .get(id) as Record<string, unknown> | undefined;
    return row ? mapRowToNode(row) : null;
  }

  updateHealth(id: string, status: NodeHealthStatus, rttMs: number | null, checkedAt: string): void {
    const db = getSqliteDb();
    db.prepare(`
      UPDATE test_nodes
      SET health_status = ?, last_health_rtt_ms = ?, last_health_check_at = ?
      WHERE id = ?
    `).run(status, rttMs, checkedAt, id);
  }
}

export class SqliteStatsRepository implements StatsRepository {
  getOverview(days: number, nodeId?: string | null): AggregatedStatsOverview {
    const db = getSqliteDb();
    const safeDays = Math.min(Math.max(days, 1), 365);
    const cutoffDate = new Date(Date.now() - safeDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const nodeFilterSql = nodeId ? 'AND node_id = ?' : '';
    const params = nodeId ? [cutoffDate, nodeId] : [cutoffDate];

    const summaryRow = db.prepare(`
      SELECT
        COALESCE(SUM(sample_count), 0) AS total_tests,
        SUM(sum_download_mbps) AS sum_dl,
        SUM(sum_upload_mbps) AS sum_ul,
        SUM(sum_latency_ms) AS sum_lat,
        SUM(sum_jitter_ms) AS sum_jit
      FROM daily_aggregates
      WHERE date_utc >= ? ${nodeFilterSql}
    `).get(...params) as Record<string, unknown>;

    const totalTests = Number(summaryRow.total_tests || 0);

    const byNodeRows = db.prepare(`
      SELECT
        d.node_id,
        n.name_fa,
        n.name_en,
        n.region,
        SUM(d.sample_count) AS sample_count,
        SUM(d.sum_download_mbps) AS sum_dl,
        SUM(d.sum_upload_mbps) AS sum_ul,
        SUM(d.sum_latency_ms) AS sum_lat
      FROM daily_aggregates d
      JOIN test_nodes n ON n.id = d.node_id
      WHERE d.date_utc >= ? ${nodeId ? 'AND d.node_id = ?' : ''}
      GROUP BY d.node_id
      ORDER BY sample_count DESC
    `).all(...params) as Record<string, unknown>[];

    const byIspRows = db.prepare(`
      SELECT
        asn,
        MAX(isp_name) AS isp_name,
        SUM(sample_count) AS sample_count,
        SUM(sum_download_mbps) AS sum_dl,
        SUM(sum_upload_mbps) AS sum_ul,
        SUM(sum_latency_ms) AS sum_lat
      FROM daily_aggregates
      WHERE date_utc >= ? AND asn > 0 ${nodeFilterSql}
      GROUP BY asn
      ORDER BY sample_count DESC
      LIMIT 20
    `).all(...params) as Record<string, unknown>[];

    return {
      totalTests,
      avgDownloadMbps: totalTests > 0 ? Number((Number(summaryRow.sum_dl) / totalTests).toFixed(2)) : null,
      avgUploadMbps: totalTests > 0 ? Number((Number(summaryRow.sum_ul) / totalTests).toFixed(2)) : null,
      avgLatencyMs: totalTests > 0 ? Number((Number(summaryRow.sum_lat) / totalTests).toFixed(1)) : null,
      avgJitterMs: totalTests > 0 ? Number((Number(summaryRow.sum_jit) / totalTests).toFixed(1)) : null,
      byNode: byNodeRows.map((r) => {
        const count = Number(r.sample_count);
        return {
          nodeId: String(r.node_id),
          nodeNameFa: String(r.name_fa),
          nodeNameEn: String(r.name_en),
          region: r.region as NodeRegion,
          sampleCount: count,
          avgDownloadMbps: Number((Number(r.sum_dl) / count).toFixed(2)),
          avgUploadMbps: Number((Number(r.sum_ul) / count).toFixed(2)),
          avgLatencyMs: Number((Number(r.sum_lat) / count).toFixed(1)),
        };
      }),
      byIsp: byIspRows.map((r) => {
        const count = Number(r.sample_count);
        return {
          asn: Number(r.asn),
          ispName: String(r.isp_name),
          sampleCount: count,
          avgDownloadMbps: Number((Number(r.sum_dl) / count).toFixed(2)),
          avgUploadMbps: Number((Number(r.sum_ul) / count).toFixed(2)),
          avgLatencyMs: Number((Number(r.sum_lat) / count).toFixed(1)),
        };
      }),
    };
  }
}

export class SqliteAdSlotRepository implements AdSlotRepository {
  listSlots(): AdSlot[] {
    const db = getSqliteDb();
    const rows = db.prepare('SELECT * FROM ad_slots ORDER BY slot_key ASC').all() as Record<string, unknown>[];
    return rows.map((r) => ({
      slotKey: String(r.slot_key),
      titleFa: String(r.title_fa),
      titleEn: String(r.title_en),
      enabled: Boolean(r.enabled),
      deviceTarget: r.device_target as AdSlot['deviceTarget'],
      widthPx: Number(r.width_px),
      heightPx: Number(r.height_px),
      renderMode: r.render_mode as AdSlot['renderMode'],
      payloadJson: String(r.payload_json),
      updatedAt: String(r.updated_at),
    }));
  }

  getByKey(slotKey: string): AdSlot | null {
    const db = getSqliteDb();
    const r = db.prepare('SELECT * FROM ad_slots WHERE slot_key = ?').get(slotKey) as Record<string, unknown> | undefined;
    if (!r) return null;
    return {
      slotKey: String(r.slot_key),
      titleFa: String(r.title_fa),
      titleEn: String(r.title_en),
      enabled: Boolean(r.enabled),
      deviceTarget: r.device_target as AdSlot['deviceTarget'],
      widthPx: Number(r.width_px),
      heightPx: Number(r.height_px),
      renderMode: r.render_mode as AdSlot['renderMode'],
      payloadJson: String(r.payload_json),
      updatedAt: String(r.updated_at),
    };
  }

  recordEvent(slotKey: string, eventType: 'impression' | 'click'): void {
    const db = getSqliteDb();
    const dateUtc = new Date().toISOString().slice(0, 10);
    const impInc = eventType === 'impression' ? 1 : 0;
    const clkInc = eventType === 'click' ? 1 : 0;

    db.prepare(`
      INSERT INTO ad_slot_daily_stats (date_utc, slot_key, impressions, clicks)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(date_utc, slot_key) DO UPDATE SET
        impressions = ad_slot_daily_stats.impressions + excluded.impressions,
        clicks = ad_slot_daily_stats.clicks + excluded.clicks
    `).run(dateUtc, slotKey, impInc, clkInc);
  }
}
