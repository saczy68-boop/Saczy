import {
  SqliteAdSlotRepository,
  SqliteNodeRepository,
  SqliteStatsRepository,
  SqliteTestResultRepository,
} from './sqlite-repository';

// Single swap point for future PostgreSQL migration (Phase 2/3)
export const testResultRepo = new SqliteTestResultRepository();
export const nodeRepo = new SqliteNodeRepository();
export const statsRepo = new SqliteStatsRepository();
export const adSlotRepo = new SqliteAdSlotRepository();
