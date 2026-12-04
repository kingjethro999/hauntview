import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import type { McpServer } from '@modelcontextprotocol/server';
import { closeAllMcpSneakSessions, registerHauntViewTools } from '../mcp/register-tools';
import { closeDatabase, saveTestReportToDb } from '../lib/server/database';
import { ReportStore } from '../core/report-store';
import type { TestReport } from '../types';

type ToolHandler = (args: Record<string, unknown>) => Promise<{
  isError?: boolean;
  content: Array<{ type: string; text: string }>;
}>;

describe('MCP tool registrations', () => {
  let tmpDir: string;
  let prevDbPath: string | undefined;
  const tools = new Map<string, ToolHandler>();

  beforeAll(() => {
    prevDbPath = process.env.HAUNT_DB_PATH;
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hauntview-mcp-test-'));
    process.env.HAUNT_DB_PATH = path.join(tmpDir, 'test.db');

    const fakeServer = {
      registerTool: jest.fn((name: string, _schema: unknown, handler: ToolHandler) => {
        tools.set(name, handler);
      }),
    } as unknown as McpServer;

    registerHauntViewTools(fakeServer);
  });

  afterAll(async () => {
    await closeAllMcpSneakSessions();
    closeDatabase();
    await ReportStore.deleteReport('mcp-run-1');
    if (prevDbPath === undefined) {
      delete process.env.HAUNT_DB_PATH;
    } else {
      process.env.HAUNT_DB_PATH = prevDbPath;
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('registers all 14 HauntView MCP tools', () => {
    expect(Array.from(tools.keys())).toEqual([
      'list-test-profiles',
      'run-test-profile',
      'get-run-status',
      'get-latest-report',
      'compare-runs',
      'export-report',
      'list-runs',
      'get-run-findings',
      'crawl-site',
      'sneak-start',
      'sneak-act',
      'sneak-inspect',
      'sneak-audit',
      'sneak-close',
    ]);
  });

  it('lists all 36 profiles including console-errors, browser-webkit, and new browser compatibility checks', async () => {
    const res = await tools.get('list-test-profiles')!({});
    const payload = JSON.parse(res.content[0].text);
    const ids = payload.data.profiles.map((p: { id: string }) => p.id);
    expect(ids.length).toBeGreaterThanOrEqual(36);
    expect(ids).toContain('console-errors');
    expect(ids).toContain('browser-webkit');
    expect(ids).toContain('browser-mobile-safari');
    expect(ids).toContain('browser-dark-mode');
    expect(ids).toContain('browser-forced-colors');
    expect(ids).toContain('browser-zoom-reflow');
    expect(ids).toContain('browser-privacy-strict');
    expect(ids).toContain('browser-print');
  });

  it('rejects private/SSRF URLs in run-test-profile, crawl-site, and sneak-start', async () => {
    for (const toolName of ['run-test-profile', 'crawl-site', 'sneak-start']) {
      const res = await tools.get(toolName)!({
        url: 'http://169.254.169.254/latest/meta-data',
      });
      expect(res.isError).toBe(true);
      const payload = JSON.parse(res.content[0].text);
      expect(payload.error.code).toBe('INVALID_URL');
    }
  });

  it('returns SESSION_NOT_FOUND for unknown sessions across sneak-* tools', async () => {
    for (const [toolName, args] of [
      ['sneak-act', { sessionId: 'missing-1', action: { type: 'snapshot' } }],
      ['sneak-inspect', { sessionId: 'missing-1' }],
      ['sneak-audit', { sessionId: 'missing-1' }],
      ['sneak-close', { sessionId: 'missing-1' }],
    ] as const) {
      const res = await tools.get(toolName)!(args as Record<string, unknown>);
      expect(res.isError).toBe(true);
      const payload = JSON.parse(res.content[0].text);
      expect(payload.error.code).toBe('SESSION_NOT_FOUND');
    }
  });

  it('lists persisted runs, filters get-run-findings with evidence, and exports SARIF', async () => {
    const sampleReport: TestReport = {
      id: 'mcp-run-1',
      url: 'https://mcp-example.com',
      startTime: 5000,
      endTime: 6500,
      duration: 1500,
      summary: {
        totalProfiles: 1,
        successfulProfiles: 0,
        failedProfiles: 1,
        totalFindings: 2,
        findingsBySeverity: { error: 1, warning: 1, info: 0 },
        findingsByCategory: { runtime: 1, security: 1 },
        canonicalizedFindings: 1,
        resilienceScore: 81,
        grade: 'B',
      },
      profileResults: [
        {
          profileId: 'console-errors',
          profileName: 'Console Errors',
          success: false,
          startTime: 5000,
          endTime: 6500,
          duration: 1500,
          findings: [
            {
              id: 'mcp-f-err',
              profileId: 'console-errors',
              severity: 'error',
              category: 'runtime',
              message: 'Unhandled rejection',
              timestamp: 5500,
              isClassified: true,
              canonicalHash: 'hash-mcp-1',
              evidence: [
                { kind: 'console', level: 'error', text: { untrusted: true, text: 'Boom' } },
              ],
            },
            {
              id: 'mcp-f-warn',
              profileId: 'security-hygiene',
              severity: 'warning',
              category: 'security',
              message: 'Missing CSP',
              timestamp: 5600,
              isClassified: true,
              evidence: [{ kind: 'header', name: 'content-security-policy' }],
            },
          ],
          screenshots: [],
          metadata: {
            browserEngine: 'chromium',
            browserVersion: '124.0',
            nodeVersion: '22.12.0',
          },
        },
      ],
    };

    saveTestReportToDb(sampleReport);
    await ReportStore.saveReport(sampleReport);

    const listRes = await tools.get('list-runs')!({ urlContains: 'mcp-example.com' });
    const listPayload = JSON.parse(listRes.content[0].text);
    expect(listPayload.ok).toBe(true);
    expect(listPayload.data.runs.some((r: { id: string }) => r.id === 'mcp-run-1')).toBe(true);

    const findingsRes = await tools.get('get-run-findings')!({
      runId: 'mcp-run-1',
      severity: 'error',
    });
    const findingsPayload = JSON.parse(findingsRes.content[0].text);
    expect(findingsPayload.ok).toBe(true);
    expect(findingsPayload.data.total).toBe(1);
    expect(findingsPayload.data.findings[0].evidence[0].kind).toBe('console');

    const sarifRes = await tools.get('export-report')!({
      runId: 'mcp-run-1',
      format: 'sarif',
    });
    const sarif = JSON.parse(sarifRes.content[0].text);
    expect(sarif.version).toBe('2.1.0');
    expect(sarif.runs[0].results).toHaveLength(2);
  });
});
