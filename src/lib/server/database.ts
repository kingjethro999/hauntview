/**
 * SQLite Local Storage Layer for HauntView runs, findings, and metadata.
 * Uses better-sqlite3 with synchronous local persistence and parameterized statements.
 */

import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { Finding, TestReport } from '../../types';

export interface StoredRun {
  id: string;
  targetUrl: string;
  status: string;
  startedAt: number;
  completedAt?: number;
  durationMs?: number;
  selectedProfiles: string[];
  totalFindings: number;
  errorCount: number;
  warningCount: number;
  infoCount: number;
  htmlReportPath?: string;
  markdownReportPath?: string;
  healthScore?: number;
  grade?: string;
  createdAt: string;
}

export interface RunComparison {
  run1: StoredRun;
  run2: StoredRun;
  scoreDelta?: number;
  findingDiff: {
    newFindings: number;
    fixedFindings: number;
    persistingFindings: number;
  };
  details?: {
    newFindings: Finding[];
    fixedFindings: Finding[];
    persistingFindings: Finding[];
  };
}

let dbInstance: Database.Database | null = null;

function ensureColumn(
  db: Database.Database,
  tableName: string,
  columnName: string,
  definition: string
): void {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
  }
}

export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

export function getDatabasePath(): string {
  if (process.env.HAUNT_DB_PATH) {
    const custom = path.resolve(process.env.HAUNT_DB_PATH);
    const parent = path.dirname(custom);
    if (!fs.existsSync(parent)) {
      fs.mkdirSync(parent, { recursive: true });
    }
    return custom;
  }
  const dataDir = process.env.HAUNT_DATA_DIR
    ? path.resolve(process.env.HAUNT_DATA_DIR)
    : path.join(process.cwd(), '.hauntview', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return path.join(dataDir, 'hauntview.db');
}

export function initDatabase(dbPath?: string): Database.Database {
  if (dbInstance && !dbPath) {
    return dbInstance;
  }

  const resolvedPath = dbPath || getDatabasePath();

  // Ensure parent directory exists
  const parentDir = path.dirname(resolvedPath);
  if (!fs.existsSync(parentDir)) {
    fs.mkdirSync(parentDir, { recursive: true });
  }

  const db = new Database(resolvedPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Schema creation
  db.exec(`
    CREATE TABLE IF NOT EXISTS runs (
      id TEXT PRIMARY KEY,
      target_url TEXT NOT NULL,
      status TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      completed_at INTEGER,
      duration_ms INTEGER,
      selected_profiles TEXT NOT NULL,
      total_findings INTEGER NOT NULL DEFAULT 0,
      error_count INTEGER NOT NULL DEFAULT 0,
      warning_count INTEGER NOT NULL DEFAULT 0,
      info_count INTEGER NOT NULL DEFAULT 0,
      html_report_path TEXT,
      markdown_report_path TEXT,
      health_score REAL,
      grade TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS findings (
      id TEXT PRIMARY KEY,
      run_id TEXT NOT NULL,
      profile_id TEXT NOT NULL,
      severity TEXT NOT NULL,
      category TEXT NOT NULL,
      message TEXT NOT NULL,
      location TEXT,
      evidence TEXT,
      canonical_hash TEXT,
      timestamp INTEGER NOT NULL,
      FOREIGN KEY (run_id) REFERENCES runs(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS screenshots (
      id TEXT PRIMARY KEY,
      run_id TEXT NOT NULL,
      profile_id TEXT NOT NULL,
      file_name TEXT NOT NULL,
      hash TEXT NOT NULL,
      viewport_width INTEGER NOT NULL,
      viewport_height INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (run_id) REFERENCES runs(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_findings_run_id ON findings(run_id);
    CREATE INDEX IF NOT EXISTS idx_screenshots_run_id ON screenshots(run_id);
    CREATE INDEX IF NOT EXISTS idx_runs_created_at ON runs(created_at DESC);
  `);

  ensureColumn(db, 'runs', 'health_score', 'REAL');
  ensureColumn(db, 'runs', 'grade', 'TEXT');
  ensureColumn(db, 'findings', 'canonical_hash', 'TEXT');

  if (!dbPath) {
    dbInstance = db;
  }
  return db;
}

function rowToStoredRun(row: Record<string, unknown>): StoredRun {
  return {
    id: String(row.id),
    targetUrl: String(row.target_url),
    status: String(row.status),
    startedAt: Number(row.started_at),
    completedAt:
      row.completed_at !== null && row.completed_at !== undefined
        ? Number(row.completed_at)
        : undefined,
    durationMs:
      row.duration_ms !== null && row.duration_ms !== undefined
        ? Number(row.duration_ms)
        : undefined,
    selectedProfiles: JSON.parse(String(row.selected_profiles || '[]')),
    totalFindings: Number(row.total_findings),
    errorCount: Number(row.error_count),
    warningCount: Number(row.warning_count),
    infoCount: Number(row.info_count),
    htmlReportPath: row.html_report_path ? String(row.html_report_path) : undefined,
    markdownReportPath: row.markdown_report_path ? String(row.markdown_report_path) : undefined,
    healthScore:
      row.health_score !== null && row.health_score !== undefined
        ? Number(row.health_score)
        : undefined,
    grade: row.grade ? String(row.grade) : undefined,
    createdAt: String(row.created_at),
  };
}

/**
 * Persist a completed or in-progress TestReport into SQLite
 */
export function saveTestReportToDb(
  report: TestReport,
  paths?: { html?: string; markdown?: string },
  db?: Database.Database
): void {
  const database = db || initDatabase();

  const insertRun = database.prepare(`
    INSERT OR REPLACE INTO runs (
      id, target_url, status, started_at, completed_at, duration_ms,
      selected_profiles, total_findings, error_count, warning_count, info_count,
      html_report_path, markdown_report_path, health_score, grade
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?
    )
  `);

  const selectedProfiles = report.profileResults.map((r) => r.profileId);
  const status = report.summary.failedProfiles > 0 ? 'completed_with_findings' : 'completed';

  const transaction = database.transaction(() => {
    insertRun.run(
      report.id,
      report.url,
      status,
      report.startTime,
      report.endTime,
      report.duration,
      JSON.stringify(selectedProfiles),
      report.summary.totalFindings,
      report.summary.findingsBySeverity.error,
      report.summary.findingsBySeverity.warning,
      report.summary.findingsBySeverity.info,
      paths?.html || null,
      paths?.markdown || null,
      report.summary.resilienceScore ?? null,
      report.summary.grade ?? null
    );

    const insertFinding = database.prepare(`
      INSERT OR REPLACE INTO findings (
        id, run_id, profile_id, severity, category, message, location, evidence, canonical_hash, timestamp
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertScreenshot = database.prepare(`
      INSERT OR REPLACE INTO screenshots (
        id, run_id, profile_id, file_name, hash, viewport_width, viewport_height, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const profileResult of report.profileResults) {
      if (profileResult.screenshots) {
        for (const s of profileResult.screenshots) {
          insertScreenshot.run(
            `${report.id}-${s.fileName}`,
            report.id,
            s.profileId,
            s.fileName,
            s.hash,
            s.viewport.width,
            s.viewport.height,
            s.timestamp
          );
        }
      }

      for (const finding of profileResult.findings) {
        insertFinding.run(
          finding.id,
          report.id,
          finding.profileId,
          finding.severity,
          finding.category,
          finding.message,
          finding.location ? JSON.stringify(finding.location) : null,
          JSON.stringify({ details: finding.details ?? null, evidence: finding.evidence }),
          finding.canonicalHash ?? null,
          finding.timestamp
        );
      }
    }
  });

  transaction();
}

/**
 * Retrieve a stored run by ID
 */
export function getRunById(
  runId: string,
  db?: Database.Database
): { run: StoredRun; findings: Finding[] } | null {
  const database = db || initDatabase();

  const row = database.prepare('SELECT * FROM runs WHERE id = ?').get(runId) as
    Record<string, unknown> | undefined;

  if (!row) {
    return null;
  }

  const storedRun = rowToStoredRun(row);

  const findingRows = database
    .prepare('SELECT * FROM findings WHERE run_id = ?')
    .all(runId) as Array<Record<string, unknown>>;

  const findings: Finding[] = findingRows.map((f) => {
    // The `evidence` column stores { details, evidence } for new rows.
    // Legacy rows stored the raw details object directly.
    let details: Record<string, unknown> | undefined;
    let evidence: Finding['evidence'] = [];

    if (f.evidence) {
      const parsed = JSON.parse(String(f.evidence)) as Record<string, unknown> | null;
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.evidence)) {
        details = (parsed.details as Record<string, unknown>) ?? undefined;
        evidence = parsed.evidence as Finding['evidence'];
      } else if (parsed && typeof parsed === 'object') {
        details = parsed;
        const canonical = details.canonicalFinding as
          { evidence?: Finding['evidence'] } | undefined;
        evidence = canonical?.evidence ?? [];
      }
    }

    return {
      id: String(f.id),
      profileId: String(f.profile_id),
      severity: f.severity as Finding['severity'],
      category: String(f.category),
      message: String(f.message),
      timestamp: Number(f.timestamp),
      isClassified: true,
      ...(f.canonical_hash ? { canonicalHash: String(f.canonical_hash) } : {}),
      location: f.location ? JSON.parse(String(f.location)) : undefined,
      ...(details !== undefined ? { details } : {}),
      evidence,
    };
  });

  return { run: storedRun, findings };
}

/**
 * List historical runs ordered newest first
 */
export function listStoredRuns(limit = 50, db?: Database.Database): StoredRun[] {
  const database = db || initDatabase();
  const rows = database
    .prepare('SELECT * FROM runs ORDER BY started_at DESC LIMIT ?')
    .all(limit) as Array<Record<string, unknown>>;

  return rows.map(rowToStoredRun);
}

/**
 * List historical runs filtered by URL substring and/or status with pagination
 */
export function listStoredRunsFiltered(
  options: {
    urlContains?: string;
    status?: string;
    limit?: number;
    offset?: number;
  } = {},
  db?: Database.Database
): StoredRun[] {
  const database = db || initDatabase();
  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (options.urlContains) {
    clauses.push('target_url LIKE ?');
    params.push(`%${options.urlContains}%`);
  }
  if (options.status) {
    clauses.push('status = ?');
    params.push(options.status);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const limit = Math.max(1, options.limit ?? 50);
  const offset = Math.max(0, options.offset ?? 0);

  const rows = database
    .prepare(`SELECT * FROM runs ${where} ORDER BY started_at DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset) as Array<Record<string, unknown>>;

  return rows.map(rowToStoredRun);
}

/**
 * Delete a stored run (cascades to findings and screenshots)
 */
export function deleteRun(runId: string, db?: Database.Database): boolean {
  const database = db || initDatabase();
  const res = database.prepare('DELETE FROM runs WHERE id = ?').run(runId);
  return res.changes > 0;
}

/**
 * Get the latest completed run
 */
export function getLatestRun(db?: Database.Database): StoredRun | null {
  const runs = listStoredRuns(1, db);
  return runs.length > 0 ? runs[0] : null;
}

function findingComparisonKey(f: Finding): string {
  return f.canonicalHash || `${f.profileId}:${f.message}`;
}

/**
 * Compare two runs using canonical hash fallback to profileId:message
 */
export function compareStoredRuns(
  runId1: string,
  runId2: string,
  db?: Database.Database
): RunComparison | null {
  const r1 = getRunById(runId1, db);
  const r2 = getRunById(runId2, db);

  if (!r1 || !r2) return null;

  const r1ByKey = new Map<string, Finding>();
  for (const f of r1.findings) {
    r1ByKey.set(findingComparisonKey(f), f);
  }

  const r2Keys = new Set<string>();
  const newFindings: Finding[] = [];
  const persistingFindings: Finding[] = [];
  const fixedFindings: Finding[] = [];

  for (const f of r2.findings) {
    const key = findingComparisonKey(f);
    r2Keys.add(key);
    if (r1ByKey.has(key)) {
      persistingFindings.push(f);
    } else {
      newFindings.push(f);
    }
  }

  for (const [key, f] of r1ByKey.entries()) {
    if (!r2Keys.has(key)) {
      fixedFindings.push(f);
    }
  }

  const scoreDelta =
    r1.run.healthScore !== undefined && r2.run.healthScore !== undefined
      ? r2.run.healthScore - r1.run.healthScore
      : undefined;

  return {
    run1: r1.run,
    run2: r2.run,
    ...(scoreDelta !== undefined ? { scoreDelta } : {}),
    findingDiff: {
      newFindings: newFindings.length,
      fixedFindings: fixedFindings.length,
      persistingFindings: persistingFindings.length,
    },
    details: {
      newFindings,
      fixedFindings,
      persistingFindings,
    },
  };
}
