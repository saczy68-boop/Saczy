import type { QualityRating } from '@/lib/i18n/types';

export type NodeRegion = 'iran' | 'international';
export type NodeHealthStatus = 'online' | 'degraded' | 'offline';
export type DeviceClass = 'mobile' | 'desktop' | 'unknown';
export type IpVersion = 'IPv4' | 'IPv6' | 'unknown';

export interface TestNode {
  id: string;
  nameFa: string;
  nameEn: string;
  region: NodeRegion;
  cityFa: string;
  cityEn: string;
  countryCode: string;
  endpointBaseUrl: string;
  protocols: string[];
  isPrimaryHost: boolean;
  isActive: boolean;
  healthStatus: NodeHealthStatus;
  lastHealthCheckAt: string | null;
  lastHealthRttMs: number | null;
}

export interface SizeBucketStat {
  direction: 'download' | 'upload';
  sizeLabel: string;
  sizeBytes: number;
  samplesMbps: number[];
  minMbps: number;
  p25Mbps: number;
  medianMbps: number;
  p75Mbps: number;
  p90Mbps: number;
  maxMbps: number;
}

export interface NetworkQualitySummary {
  isExperimental: true;
  streaming: QualityRating;
  gaming: QualityRating;
  videoCalls: QualityRating;
}

export interface SpeedTestResult {
  id: string;
  nodeId: string;
  downloadMbps: number;
  uploadMbps: number;
  latencyIdleMedianMs: number;
  latencyIdleMinMs: number;
  latencyIdleMaxMs: number;
  jitterMs: number;
  latencyLoadedDlMs: number | null;
  latencyLoadedUlMs: number | null;
  packetLossPct: number | null; // Always null in Phase 1 (deferred to WebRTC/UDP Phase 3)
  ipVersion: IpVersion;
  asn: number | null;
  ispName: string | null;
  countryCode: string | null;
  approxCity: string | null;
  deviceClass: DeviceClass;
  networkQuality: NetworkQualitySummary;
  bucketMetrics: SizeBucketStat[];
  createdAt: string;
}

export interface CreateSpeedTestResultInput {
  id: string;
  nodeId: string;
  downloadMbps: number;
  uploadMbps: number;
  latencyIdleMedianMs: number;
  latencyIdleMinMs: number;
  latencyIdleMaxMs: number;
  jitterMs: number;
  latencyLoadedDlMs: number | null;
  latencyLoadedUlMs: number | null;
  ipVersion: IpVersion;
  asn: number | null;
  ispName: string | null;
  countryCode: string | null;
  approxCity: string | null;
  deviceClass: DeviceClass;
  networkQuality: NetworkQualitySummary;
  bucketMetrics: SizeBucketStat[];
  dedupHash: string;
}

export interface AggregatedStatsOverview {
  totalTests: number;
  avgDownloadMbps: number | null;
  avgUploadMbps: number | null;
  avgLatencyMs: number | null;
  avgJitterMs: number | null;
  byNode: Array<{
    nodeId: string;
    nodeNameFa: string;
    nodeNameEn: string;
    region: NodeRegion;
    sampleCount: number;
    avgDownloadMbps: number;
    avgUploadMbps: number;
    avgLatencyMs: number;
  }>;
  byIsp: Array<{
    asn: number;
    ispName: string;
    sampleCount: number;
    avgDownloadMbps: number;
    avgUploadMbps: number;
    avgLatencyMs: number;
  }>;
}

export type AdDeviceTarget = 'desktop' | 'mobile' | 'all';
export type AdRenderMode = 'reserved_house' | 'image_link' | 'html_sandbox';

export interface AdSlot {
  slotKey: string;
  titleFa: string;
  titleEn: string;
  enabled: boolean;
  deviceTarget: AdDeviceTarget;
  widthPx: number;
  heightPx: number;
  renderMode: AdRenderMode;
  payloadJson: string;
  updatedAt: string;
}

export interface TestResultRepository {
  create(input: CreateSpeedTestResultInput): SpeedTestResult;
  findById(id: string): SpeedTestResult | null;
  pruneOlderThanDays(days: number): number;
}

export interface NodeRepository {
  listActiveNodes(): TestNode[];
  findById(id: string): TestNode | null;
  updateHealth(id: string, status: NodeHealthStatus, rttMs: number | null, checkedAt: string): void;
}

export interface StatsRepository {
  getOverview(days: number, nodeId?: string | null): AggregatedStatsOverview;
}

export interface AdSlotRepository {
  listSlots(): AdSlot[];
  getByKey(slotKey: string): AdSlot | null;
  recordEvent(slotKey: string, eventType: 'impression' | 'click'): void;
}
