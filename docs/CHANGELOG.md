# Project Changelog — Iran Internet Lab

## [Phase 1 MVP] — 2026-12-01

### Stage 1–5 Completed
- **Created/Updated Configuration**:
  - `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `.env.example`, `.gitignore`, `metadata.json`
  - Removed initial empty Vite placeholder files (`index.html`, `vite.config.ts`, `src/App.tsx`, `src/main.tsx`, `src/index.css`)
- **Database & Repository Layer**:
  - `src/lib/db/types.ts`, `src/lib/db/sqlite.ts`, `src/lib/db/sqlite-repository.ts`, `src/lib/db/index.ts`
  - Configured SQLite WAL mode, 90-day automatic retention cleanup, daily aggregates, real primary host node seed, and `AD-01`..`AD-05` slots.
- **Security, GeoIP & Speed Test Engine**:
  - `src/lib/config.ts`, `src/lib/security/session.ts`, `src/lib/network/geoip.ts`, `src/lib/speedtest/scoring.ts`, `src/lib/speedtest/engine.ts`
  - Added API routes: `/api/health`, `/api/network`, `/api/nodes`, `/api/speedtest/session`, `/api/speedtest/ping`, `/api/speedtest/download`, `/api/speedtest/upload`, `/api/results`, `/api/results/[id]`, `/api/stats`, `/api/ads`, `/api/ads/event`.
- **UI, Cloudflare-Modeled Lab & Bilingual SEO Pages**:
  - `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`
  - `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/results/[id]/page.tsx`, `src/app/[locale]/stats/page.tsx`, `src/app/[locale]/guides/page.tsx`, `src/app/[locale]/guides/[slug]/page.tsx`, `src/app/[locale]/methodology/page.tsx`, `src/app/[locale]/privacy/page.tsx`
  - `src/components/layout/SiteHeader.tsx`, `SiteFooter.tsx`, `src/components/ads/AdSlot.tsx`, `src/components/speedtest/SpeedTestLab.tsx`, `Charts.tsx`, `NetworkQualityPanel.tsx`, `NodeInspectorModal.tsx`, `src/components/stats/StatsClientView.tsx`
- **Documentation**:
  - `docs/PROJECT_MASTER_REFERENCE.md`, `docs/CHANGELOG.md`

### Verified Tests & Checks
- `next build` (`compile_applet`): Passed cleanly with App Router SSR & API route compilation.
- `tsc --noEmit` (`lint_applet`): Passed with 0 TypeScript errors.
- `bun audit`: 0 vulnerabilities across 314 packages.
- Live HTTP & Database Integration Check:
  - `/`, `/fa`, `/en`, `/fa/stats`, `/fa/guides`, `/fa/guides/ping-jitter-bufferbloat-explained`, `/fa/methodology`, `/fa/privacy`, `/sitemap.xml`, `/robots.txt` all returned expected HTTP 200/307.
  - `/api/speedtest/download` without signed session token properly rejected with HTTP `403`.
  - Signed session flow (`/api/speedtest/session` -> `/ping` `204` -> `/download` `102400 bytes` `no-store, no-transform` -> `/upload` `65536 bytes`) passed.
  - SQLite confirmed running in `wal` journal mode (`data/iran-internet-lab.db`).

### Technical Notes & Limitations
- `.env.example` simplified to essential local setting (`APP_URL`, with `SQLITE_DB_PATH` and optional `GEOIP_*` commented out using safe local defaults in `src/lib/config.ts`); unused `GEMINI_API_KEY` removed.
- Added `scripts/dev-server.mjs` wrapper for `npm run dev` so runtime `--port` / `--host` CLI arguments injected by the preview controller map cleanly to Next.js `-p` / `-H` flags instead of triggering `unknown option '--host'`.
- Packet Loss intentionally returns `null` / Unavailable until Phase 3 WebRTC/UDP probe support is added.
- GeoLite2 MMDB databases are optional and configured via `.env`; without them or on loopback IPs, ISP/ASN cleanly reports `Unknown`.
- Only real active nodes are listed (`primary-host-node`); external Iran/Europe probe nodes are ready for Phase 2 connection.

## [Phase 1 Revision — Real Execution, UX Redesign & Persian Localization] — 2026-12-01

### Root-Cause Diagnostics & Engine Fixes
- **`next.config.ts`**: Added `allowedDevOrigins` (`localhost`, `127.0.0.1`, `**.run.app`, `**.europe-west2.run.app`, `**.googleusercontent.com`, `**.proxy.googlers.com`, plus parsed `APP_URL`/`NG_ALLOWED_HOSTS` hostnames) to resolve Next.js 16 blocking cross-origin `/_next/hmr` & chunk requests with `403`, which previously prevented React client hydration behind the preview Nginx proxy.
- **`src/lib/security/session.ts` & `src/app/api/speedtest/session/route.ts`**: Moved `SIGNING_SECRET`, `DAILY_SALT_SEED`, `activeSessions`, and `rateLimitBuckets` onto a `globalThis.__iilSessionStore` singleton so App Router endpoints share consistent state across module bundles, and added `DELETE /api/speedtest/session` to release concurrency slots immediately upon user stop/abort.
- **`src/lib/speedtest/engine.ts`**: Added `SpeedTestError` propagation and sample-count validation so non-2xx HTTP responses (`403`/`429`/`503`) and network failures are never masked; discarded 2 warm-up pings before 12 measured idle pings; added continuous progress tracking and `saveFailed` surfacing.

### UX, Persian Copy, Ad Slots & Layout Alignment
- **`src/components/speedtest/SpeedTestLab.tsx`, `src/app/[locale]/page.tsx`, `Charts.tsx`, `NetworkQualityPanel.tsx`, `NodeInspectorModal.tsx`**: Redesigned into a single focused Cloudflare Speed Test–inspired Tester Stage above the fold with two-tier KPI telemetry, 4-step live indicator, progressive chart & quality disclosure once measurements start/complete, and localized chart axes/legends.
- **`src/components/ads/AdSlot.tsx`**: Removed all internal `CLS = 0`, slot-ID, and paused-script developer notices; empty or paused slots now render quiet fixed-height reserved space.
- **`src/lib/i18n/dictionaries.ts`, `src/lib/config.ts`, `src/components/stats/StatsClientView.tsx`, `src/app/[locale]/results/[id]/page.tsx`, `src/lib/content/guides.ts`, `methodology/page.tsx`, `privacy/page.tsx`, `layout.tsx`**: Completed natural Persian network terminology overhaul, removed duplicated `<title>` brand suffix, aligned page widths to `max-w-5xl`, and enlarged mobile touch targets.
