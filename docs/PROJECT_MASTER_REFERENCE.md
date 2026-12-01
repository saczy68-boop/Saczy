# Project Master Reference — Iran Internet Lab

**Last Updated**: 2026-12-01  
**Project Status**: Phase 1 (MVP) Verified & Revised

---

## 1. Master UX & Product Reference (Permanent Requirement)

- **Primary UX Reference**: `https://speed.cloudflare.com/` (Cloudflare Speed Test)
- **Non-Negotiable Benchmark**:
  - Recreate the observable UX, clarity, progressive measurement progression, breakdown charts, metric hierarchy, and simplicity of `speed.cloudflare.com` with **Iran Internet Lab's** own independent visual identity (never copying Cloudflare logos, brand assets, or proprietary copy).
  - Never simplify the application into a generic speedometer/3-number widget, and never clutter above-the-fold with empty dashboard cards before a test begins.
  - Unified Tester Stage above the fold: dominant Download & Upload `Mbps` telemetry, secondary 4-column Idle Latency / Jitter / Loaded Latency (with Bufferbloat delta) / Packet Loss strip, 4-phase live stepper + progress bar, integrated connection/privacy footer bar, and progressive disclosure of live/bucket/latency charts + experimental quality assessment as tests run or complete.
  - Maintain progressive payload size sampling (`100 KB` → `1 MB` → `5 MB` → `10 MB`), 90th percentile (`p90`) reporting, distribution charts (`min / p25 / median / p75 / p90 / max`), Idle vs. Loaded Latency (Bufferbloat visibility), Connection/Node Inspector, and experimental scenario readiness scores (Streaming, Gaming, Video Calls).

---

## 2. Project Goal & Target Market

- **Target Audience**: Iranian internet users (fixed broadband & mobile carriers) plus international telemetry access.
- **Core Objectives**:
  1. High-intent organic search traffic (SEO) in Persian (`RTL`) and English (`LTR`).
  2. Real, trustworthy speed & responsiveness measurements with zero fabricated data.
  3. Non-intrusive banner monetization (`AD-01`..`AD-05`) with fixed-height reserved containers (`CLS = 0`), zero measurement interference, and zero technical/debug labels exposed to end users.

---

## 3. Architecture & Technology Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript (`strict: true`), with `allowedDevOrigins` configured in `next.config.ts` so reverse-proxied preview origins hydrate properly without cross-origin `/_next/*` 403 errors.
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`) with `@custom-variant dark`.
- **Charts**: Chart.js (`chart.js` + `react-chartjs-2`).
- **Database**: SQLite (`better-sqlite3`) in **WAL Mode** behind a PostgreSQL-portable `Repository Layer` (`src/lib/db/types.ts`, `src/lib/db/sqlite-repository.ts`, `src/lib/db/index.ts`).
- **GeoIP / ASN**: Optional offline MaxMind GeoLite2 MMDB (`maxmind` package) configured via `GEOIP_CITY_DB_PATH` and `GEOIP_ASN_DB_PATH`.
- **Standard Execution**: Pure Next.js (`next dev -p 3000 -H 0.0.0.0` via `scripts/dev-server.mjs` / `next start -p 3000 -H 0.0.0.0`) without custom Express server complexity in Phase 1.

---

## 4. Implemented Features (Phase 1)

- **Bilingual Localized Routing**: `/fa/*` (`RTL`, `Vazirmatn`, natural Persian network terminology) and `/en/*` (`LTR`, `Plus Jakarta Sans`), numeric telemetry in `JetBrains Mono` (`tabular-nums`).
- **Real Measurement Engine (`src/lib/speedtest/engine.ts`)**:
  - Signed session initialization (`POST /api/speedtest/session`) and explicit cancellation cleanup (`DELETE /api/speedtest/session`) when stopped or aborted.
  - Idle Latency & Jitter (`GET /api/speedtest/ping`, 2 warm-up probes discarded + 12 measured probes).
  - Progressive Download (`GET /api/speedtest/download`) with pre-allocated 1MB incompressible `crypto.randomBytes` pool, concurrent Loaded Latency probes, `p90` calculation, and per-size IQR/min/max breakdown.
  - Progressive Upload (`POST /api/speedtest/upload`) with zero-buffer stream drain, `XMLHttpRequest` upload progress tracking, concurrent Loaded Latency probes, and `p90` calculation.
  - Strict `SpeedTestError` surface validation (non-2xx HTTP errors and missing samples are never silently swallowed).
- **Real Active Nodes Only**: Only verified active nodes are displayed (`primary-host-node`), with inspectable technical modal (`NodeInspectorModal`). Zero fake nodes.
- **Experimental Network Quality Score**: Evaluates Streaming, Gaming, Video Calls from measured metrics (rendered only once real measurements exist) with explicit experimental/no-packet-loss disclosure.
- **SEO & Content**:
  - `/[locale]` (Main Speed Test Lab)
  - `/[locale]/results/[id]` (Shareable anonymized report)
  - `/[locale]/stats` (Real DB aggregates with sample-size threshold guardrails)
  - `/[locale]/guides` & `/[locale]/guides/[slug]` (3 original technical articles + `Article` & `FAQPage` JSON-LD)
  - `/[locale]/methodology` & `/[locale]/privacy`
  - Dynamic `sitemap.xml` & `robots.txt`, `canonical`, `hreflang`.
- **Ad Slot Infrastructure (`AD-01`..`AD-05`)**:
  - Quiet fixed reserved dimensions (`CLS = 0`), mobile/desktop targeting, measurement-safe pause while a test is active, and non-PII daily impression/click counters (`ad_slot_daily_stats`). Zero debug/CLS/slot-ID strings shown to users.

---

## 5. Security, Resource Protection & Privacy

- **Signed Test Sessions & Cross-Route State**: HMAC-SHA256 tokens (`SPEEDTEST_SIGNING_SECRET` from env with process-wide `globalThis` ephemeral fallback in dev), verified via `crypto.timingSafeEqual`. `activeSessions` and `rateLimitBuckets` are stored on `globalThis.__iilSessionStore` so all Next.js App Router route bundles share consistent session/concurrency state.
- **VPS Resource Caps** (configurable via `.env`):
  - `MAX_CONCURRENT_TESTS` (default `12`)
  - `RATE_LIMIT_SESSIONS_PER_10M` (default `8`)
  - `MAX_DOWNLOAD_CHUNK_BYTES` (default `10 MB`), `MAX_SESSION_DOWNLOAD_BYTES` (default `120 MB`)
  - `MAX_UPLOAD_CHUNK_BYTES` (default `10 MB`), `MAX_SESSION_UPLOAD_BYTES` (default `60 MB`)
  - `MAX_PHASE_DURATION_MS` (default `15000` ms)
- **Strict Privacy**:
  - Full client IP is processed strictly in RAM and **never stored** in `speed_test_results`.
  - Only daily-salted HMAC `dedup_hash`, optional ASN/ISP/country/approx city, and device class (`mobile`/`desktop`/`unknown`) are saved.
  - Automated 90-day retention pruning (`DATA_RETENTION_DAYS=90`), keeping only non-PII `daily_aggregates`.

---

## 6. Known Phase 1 Technical Boundaries & Roadmap

- **Packet Loss**: Deferred to **Phase 3** (requires WebRTC DataChannel over UDP + Echo server). Shown transparently as Unavailable (`ناموجود` / `Unavailable` — unsupported in current version).
- **Multi-Node Iran vs. International**: Architecture & `test_nodes` table are ready; Phase 2 will deploy lightweight probe agents to Iranian (Tehran/etc.) and European (Frankfurt/Istanbul) VPS servers + add side-by-side comparison mode & ISP pages (`/operators/[slug]`).
- **Admin Dashboard**: Phase 2 will add authenticated management UI for ad campaigns, node registry, and guide articles.
- **Database Migration**: Implement `PostgresRepository` against `src/lib/db/types.ts` interfaces when scaling beyond single-VPS SQLite.

---

## 7. Local Run, VPS Deployment & Backup

- **Local Development**:
  1. `npm install`
  2. `npm run dev` (serves on `http://0.0.0.0:3000`; works out of the box with zero required manual env vars)
- **Production Linux VPS Deployment**:
  1. `npm ci && npm run build`
  2. Run `npm run start` under `systemd` or `pm2` on port `3000`.
  3. Place **Nginx** or **Caddy** in front with TLS, `proxy_buffering off;`, `proxy_request_buffering off;`, and `gzip off;` specifically on `/api/speedtest/*` so non-compressible streams are never buffered or CPU-compressed.
- **Backup Strategy**:
  - Use SQLite online backup (`sqlite3 data/iran-internet-lab.db ".backup 'backup-$(date +%F).db'"`) via daily `cron` so WAL transactions are safely checkpointed without stopping the app.
