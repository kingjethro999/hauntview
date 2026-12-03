import fs from 'fs/promises';
import path from 'path';
import { TestReport } from '../types';

export interface TestReportSummary {
  id: string;
  url: string;
  startTime: number;
  duration: number;
  totalProfiles: number;
  successfulProfiles: number;
  failedProfiles: number;
  totalFindings: number;
  errorCount: number;
  warningCount: number;
}

const RESULTS_DIR = path.join(process.cwd(), '.hauntview', 'results');
const MAX_MEMORY_REPORTS = 100;

// In-memory fallback/cache (insertion-ordered LRU cap)
const memoryStore = new Map<string, TestReport>();

function isValidReportId(id: string): boolean {
  return /^[a-zA-Z0-9._-]{1,128}$/.test(id) && !id.includes('..');
}

function resolveReportPath(id: string): string {
  if (!isValidReportId(id)) {
    throw new Error(`Invalid report ID: "${id}"`);
  }
  const baseDir = path.resolve(RESULTS_DIR);
  const resolved = path.resolve(baseDir, `${id}.json`);
  if (!resolved.startsWith(`${baseDir}${path.sep}`)) {
    throw new Error(`Report path escapes storage directory: "${id}"`);
  }
  return resolved;
}

function cacheInMemory(report: TestReport): void {
  if (memoryStore.has(report.id)) {
    memoryStore.delete(report.id);
  }
  memoryStore.set(report.id, report);
  while (memoryStore.size > MAX_MEMORY_REPORTS) {
    const oldestKey = memoryStore.keys().next().value;
    if (oldestKey === undefined) break;
    memoryStore.delete(oldestKey);
  }
}

export class ReportStore {
  private static async ensureDir(): Promise<void> {
    try {
      await fs.mkdir(RESULTS_DIR, { recursive: true });
    } catch {
      // Ignore if exists
    }
  }

  static async saveReport(report: TestReport): Promise<void> {
    const filePath = resolveReportPath(report.id);
    cacheInMemory(report);
    try {
      await this.ensureDir();
      await fs.writeFile(filePath, JSON.stringify(report, null, 2), 'utf8');
    } catch (err) {
      console.warn('Failed to persist report to disk, saved in memory only:', err);
    }
  }

  static async getReport(id: string): Promise<TestReport | null> {
    if (!isValidReportId(id)) {
      return null;
    }

    if (memoryStore.has(id)) {
      const existing = memoryStore.get(id)!;
      // Refresh LRU position
      memoryStore.delete(id);
      memoryStore.set(id, existing);
      return existing;
    }

    try {
      const filePath = resolveReportPath(id);
      const data = await fs.readFile(filePath, 'utf8');
      const parsed = JSON.parse(data) as TestReport;
      cacheInMemory(parsed);
      return parsed;
    } catch {
      return null;
    }
  }

  static async deleteReport(id: string): Promise<boolean> {
    if (!isValidReportId(id)) {
      return false;
    }
    const existedInMemory = memoryStore.delete(id);
    let existedOnDisk = false;
    try {
      const filePath = resolveReportPath(id);
      await fs.unlink(filePath);
      existedOnDisk = true;
    } catch {
      // File may not exist on disk
    }
    return existedInMemory || existedOnDisk;
  }

  static async pruneReports(maxReports: number): Promise<number> {
    const keep = Math.max(0, Math.floor(maxReports));
    const all = await this.listReports();
    if (all.length <= keep) {
      return 0;
    }
    const toRemove = all.slice(keep);
    let removed = 0;
    for (const summary of toRemove) {
      if (await this.deleteReport(summary.id)) {
        removed++;
      }
    }
    return removed;
  }

  static async listReports(): Promise<TestReportSummary[]> {
    const summaries: TestReportSummary[] = [];
    const seenIds = new Set<string>();

    // Load from memory first
    for (const report of memoryStore.values()) {
      seenIds.add(report.id);
      summaries.push({
        id: report.id,
        url: report.url,
        startTime: report.startTime,
        duration: report.duration,
        totalProfiles: report.summary.totalProfiles,
        successfulProfiles: report.summary.successfulProfiles,
        failedProfiles: report.summary.failedProfiles,
        totalFindings: report.summary.totalFindings,
        errorCount: report.summary.findingsBySeverity.error,
        warningCount: report.summary.findingsBySeverity.warning,
      });
    }

    // Load from disk
    try {
      await this.ensureDir();
      const files = await fs.readdir(RESULTS_DIR);
      for (const file of files) {
        if (!file.endsWith('.json')) continue;
        const id = file.replace('.json', '');
        if (seenIds.has(id)) continue;

        try {
          const filePath = path.join(RESULTS_DIR, file);
          const data = await fs.readFile(filePath, 'utf8');
          const report = JSON.parse(data) as TestReport;
          summaries.push({
            id: report.id,
            url: report.url,
            startTime: report.startTime,
            duration: report.duration,
            totalProfiles: report.summary.totalProfiles,
            successfulProfiles: report.summary.successfulProfiles,
            failedProfiles: report.summary.failedProfiles,
            totalFindings: report.summary.totalFindings,
            errorCount: report.summary.findingsBySeverity.error,
            warningCount: report.summary.findingsBySeverity.warning,
          });
          seenIds.add(id);
        } catch {
          // Skip corrupt files
        }
      }
    } catch {
      // Ignore if dir read fails
    }

    // Sort descending by start time
    return summaries.sort((a, b) => b.startTime - a.startTime);
  }
}
