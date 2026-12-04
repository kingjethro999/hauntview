/**
 * Shared HauntView Model Context Protocol (MCP) Tool Registrations
 * Used by both stdio transport (CLI/agent subprocess) and HTTP transport (Next.js route).
 */

import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import pLimit from 'p-limit';
import { HauntViewEngine } from '../engine';
import { TestReport } from '../types';
import { ProfileManager } from '../core/profile-manager';
import { ReportStore } from '../core/report-store';
import { SiteCrawler } from '../core/site-crawler';
import { SneakSessionManager } from '../core/sneak-session';
import { SneakActionSchema } from '../core/sneak-types';
import { ReportFactory } from '../reports/factory';
import { validateTargetUrl } from '../lib/server/url-safety';
import {
  saveTestReportToDb,
  getRunById,
  getLatestRun,
  listStoredRunsFiltered,
  compareStoredRuns,
} from '../lib/server/database';

const limit = pLimit(1); // One active test run at a time to prevent resource exhaustion
let engineInstance: HauntViewEngine | null = null;
const profileManager = new ProfileManager();
const sneakManager = new SneakSessionManager();

export async function closeAllMcpSneakSessions(): Promise<void> {
  await sneakManager.closeAll();
}

function sessionNotFoundResult(sessionId: string) {
  return {
    isError: true,
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(
          {
            ok: false,
            error: {
              code: 'SESSION_NOT_FOUND',
              message: `Sneak session not found: ${sessionId}`,
              hint: 'Start an interactive browser session first with sneak-start.',
            },
          },
          null,
          2
        ),
      },
    ],
  };
}

async function getEngine(): Promise<HauntViewEngine> {
  if (!engineInstance) {
    engineInstance = new HauntViewEngine();
    await engineInstance.initialize();
  }
  return engineInstance;
}

export function registerHauntViewTools(server: McpServer): void {
  // Tool 1: list-test-profiles
  server.registerTool(
    'list-test-profiles',
    {
      description: 'Returns supported HauntView test profiles and their descriptions.',
      inputSchema: {},
    },
    async () => {
      const profiles = profileManager.getAllProfiles().map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        viewport: p.viewport,
        timeout: p.timeout,
      }));

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(
              {
                ok: true,
                data: {
                  total: profiles.length,
                  profiles,
                },
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // Tool 2: run-test-profile
  server.registerTool(
    'run-test-profile',
    {
      description:
        'Validates target URL and profile, starts a test run, and returns its run identifier and results.',
      inputSchema: {
        url: z.string().describe('Target website URL to test (must be http:// or https://)'),
        profileId: z
          .string()
          .optional()
          .describe('Single profile ID or composite alias ("full", "accessibility")'),
        profiles: z
          .array(z.string())
          .optional()
          .describe(
            'Multiple profile IDs or aliases ("full", "accessibility") to execute; takes precedence over profileId'
          ),
        concurrency: z
          .boolean()
          .optional()
          .describe(
            'Enable parallel profile execution (recommended only on capable local machines)'
          ),
        concurrencyAmount: z
          .number()
          .int()
          .min(1)
          .optional()
          .describe('Max profiles running at once when concurrency is true (default: 2)'),
      },
    },
    async (args) => {
      const urlValidation = validateTargetUrl(args.url, { allowLocal: true });
      if (!urlValidation.valid) {
        return {
          isError: true,
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: false,
                  error: {
                    code: 'INVALID_URL',
                    message: `URL rejected: ${urlValidation.error}`,
                    hint: 'Provide a valid http:// or https:// URL that is not a private/internal address.',
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      const targetUrl = urlValidation.normalizedUrl || args.url;
      const rawRequested =
        args.profiles && args.profiles.length > 0
          ? args.profiles
          : args.profileId
            ? [args.profileId]
            : ['mobile-iphone15', 'console-errors'];
      const requestedProfiles = profileManager.resolveProfileIds(rawRequested).map((p) => p.id);

      try {
        console.error(
          `[HauntView MCP] Starting run for ${targetUrl} with profiles:`,
          requestedProfiles
        );

        const report: TestReport = await limit(async (): Promise<TestReport> => {
          const remoteUrl =
            process.env.HAUNT_API_URL ||
            (process.env.HAUNT_USE_REMOTE === '1' ? 'https://hauntview.onrender.com' : '');

          if (remoteUrl) {
            try {
              console.error(
                `[HauntView MCP] Routing test request to hosted instance: ${remoteUrl}...`
              );
              const res = await fetch(`${remoteUrl}/api/test`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  url: targetUrl,
                  profiles: requestedProfiles,
                  concurrency: args.concurrency,
                  concurrencyAmount: args.concurrencyAmount,
                }),
              });
              if (res.ok) {
                const data = await res.json();
                if (data.success && data.report) {
                  return data.report as TestReport;
                }
              }
              console.error(
                '[HauntView MCP] Hosted instance failed, falling back to local engine...'
              );
            } catch (netErr) {
              console.error(
                '[HauntView MCP] Hosted instance unreachable, falling back to local engine:',
                netErr
              );
            }
          }

          const engine = await getEngine();
          return await engine.executeTests({
            url: targetUrl,
            profiles: requestedProfiles,
            concurrency: args.concurrency,
            concurrencyAmount: args.concurrencyAmount,
          });
        });

        // Persist report to report store & SQLite
        await ReportStore.saveReport(report);
        try {
          saveTestReportToDb(report);
        } catch (dbErr) {
          console.error('[HauntView MCP] Warning: failed to save to SQLite:', dbErr);
        }

        const summary = {
          runId: report.id,
          url: report.url,
          durationMs: report.duration,
          profilesCount: report.profileResults.length,
          resilienceScore: report.summary.resilienceScore,
          grade: report.summary.grade,
          totalFindings: report.summary.totalFindings,
          findingsBySeverity: report.summary.findingsBySeverity,
          findings: report.profileResults.flatMap((r) =>
            r.findings.map((f) => ({
              id: f.id,
              profileId: f.profileId,
              severity: f.severity,
              category: f.category,
              message: f.message,
              location: f.location,
            }))
          ),
        };

        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ ok: true, data: summary }, null, 2),
            },
          ],
        };
      } catch (err) {
        console.error('[HauntView MCP] Test execution error:', err);
        return {
          isError: true,
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: false,
                  error: {
                    code: 'EXECUTION_FAILED',
                    message:
                      'Test execution failed. Check that the URL is reachable and try again.',
                    hint: 'Verify the target URL loads in a browser, then retry with a smaller profile set.',
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }
    }
  );

  // Tool 3: get-run-status
  server.registerTool(
    'get-run-status',
    {
      description: 'Returns progress and the current state of a run by ID.',
      inputSchema: {
        runId: z.string().describe('Run identifier'),
      },
    },
    async (args) => {
      // Check SQLite first
      const dbRecord = getRunById(args.runId);
      if (dbRecord) {
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: true,
                  data: {
                    id: dbRecord.run.id,
                    url: dbRecord.run.targetUrl,
                    status: dbRecord.run.status,
                    startedAt: dbRecord.run.startedAt,
                    durationMs: dbRecord.run.durationMs,
                    totalFindings: dbRecord.run.totalFindings,
                    severitySummary: {
                      error: dbRecord.run.errorCount,
                      warning: dbRecord.run.warningCount,
                      info: dbRecord.run.infoCount,
                    },
                    findingsCount: dbRecord.findings.length,
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      // Check memory / json report store
      const fileReport = await ReportStore.getReport(args.runId);
      if (fileReport) {
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: true,
                  data: {
                    id: fileReport.id,
                    url: fileReport.url,
                    status: 'completed',
                    durationMs: fileReport.duration,
                    totalFindings: fileReport.summary.totalFindings,
                    severitySummary: fileReport.summary.findingsBySeverity,
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      return {
        isError: true,
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(
              {
                ok: false,
                error: {
                  code: 'RUN_NOT_FOUND',
                  message: `Run not found: ${args.runId}`,
                  hint: 'Use get-latest-report or list-runs to find valid run IDs.',
                },
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // Tool 4: get-latest-report
  server.registerTool(
    'get-latest-report',
    {
      description: 'Returns a structured summary of the latest completed run.',
      inputSchema: {},
    },
    async () => {
      const latestDbRun = getLatestRun();
      if (latestDbRun) {
        const details = getRunById(latestDbRun.id);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: true,
                  data: {
                    run: latestDbRun,
                    findings: details?.findings || [],
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      // Fallback to report store
      const reports = await ReportStore.listReports();
      if (reports.length > 0) {
        const fullReport = await ReportStore.getReport(reports[0].id);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ ok: true, data: fullReport }, null, 2),
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ ok: true, data: { message: 'No completed runs found' } }),
          },
        ],
      };
    }
  );

  // Tool 5: compare-runs
  server.registerTool(
    'compare-runs',
    {
      description: 'Compares results from two stored runs to identify regressions and fixes.',
      inputSchema: {
        runId1: z.string().describe('Baseline run ID'),
        runId2: z.string().describe('Comparison run ID'),
      },
    },
    async (args) => {
      const comparison = compareStoredRuns(args.runId1, args.runId2);
      if (!comparison) {
        return {
          isError: true,
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: false,
                  error: {
                    code: 'COMPARE_FAILED',
                    message: `Could not compare runs ${args.runId1} and ${args.runId2}`,
                    hint: 'Ensure both run IDs exist; use get-run-status to verify each run.',
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ ok: true, data: comparison }, null, 2),
          },
        ],
      };
    }
  );

  // Tool 6: export-report
  server.registerTool(
    'export-report',
    {
      description:
        'Generates or retrieves a report in the requested format (html, markdown, json, or sarif).',
      inputSchema: {
        runId: z.string().describe('Run identifier'),
        format: z.enum(['html', 'markdown', 'json', 'sarif']).describe('Desired export format'),
      },
    },
    async (args) => {
      const report = await ReportStore.getReport(args.runId);
      if (!report) {
        return {
          isError: true,
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: false,
                  error: {
                    code: 'RUN_NOT_FOUND',
                    message: `Run not found: ${args.runId}`,
                    hint: 'Use get-latest-report or list-runs to find valid run IDs.',
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      if (args.format === 'json') {
        return {
          content: [
            { type: 'text' as const, text: JSON.stringify({ ok: true, data: report }, null, 2) },
          ],
        };
      }

      const generator = ReportFactory.createGenerator(args.format);
      const generated = await generator.generate(report, {
        format: args.format,
        includeScreenshots: false,
      });

      const contentText =
        typeof generated.content === 'string'
          ? generated.content
          : generated.content.toString('utf-8');

      return {
        content: [{ type: 'text' as const, text: contentText }],
      };
    }
  );

  // Tool 7: list-runs
  server.registerTool(
    'list-runs',
    {
      description:
        'Lists historical test runs from local SQLite storage or report cache with optional URL/status filtering.',
      inputSchema: {
        limit: z.number().int().min(1).max(200).optional().describe('Maximum runs to return'),
        urlContains: z.string().optional().describe('Substring filter on target URL'),
        status: z.string().optional().describe('Filter by run status'),
      },
    },
    async (args) => {
      const dbRuns = listStoredRunsFiltered({
        limit: args.limit ?? 20,
        urlContains: args.urlContains,
        status: args.status,
      });

      if (dbRuns.length > 0) {
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: true,
                  data: {
                    total: dbRuns.length,
                    runs: dbRuns,
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      let reports = await ReportStore.listReports();
      if (args.urlContains) {
        const needle = args.urlContains.toLowerCase();
        reports = reports.filter((r) => r.url.toLowerCase().includes(needle));
      }
      const sliced = reports.slice(0, args.limit ?? 20);

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(
              {
                ok: true,
                data: {
                  total: sliced.length,
                  runs: sliced,
                },
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // Tool 8: get-run-findings
  server.registerTool(
    'get-run-findings',
    {
      description:
        'Returns full finding records (including captured evidence) for a run ID, with optional severity, category, or profile filters.',
      inputSchema: {
        runId: z.string().describe('Run identifier'),
        severity: z.enum(['error', 'warning', 'info']).optional().describe('Filter by severity'),
        category: z.string().optional().describe('Filter by category'),
        profileId: z.string().optional().describe('Filter by profileId'),
      },
    },
    async (args) => {
      let findings = getRunById(args.runId)?.findings;
      if (!findings) {
        const report = await ReportStore.getReport(args.runId);
        if (report) {
          findings = report.profileResults.flatMap((pr) => pr.findings);
        }
      }

      if (!findings) {
        return {
          isError: true,
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: false,
                  error: {
                    code: 'RUN_NOT_FOUND',
                    message: `Run not found: ${args.runId}`,
                    hint: 'Use list-runs or get-latest-report to find valid run IDs.',
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      const filtered = findings.filter((f) => {
        if (args.severity && f.severity !== args.severity) return false;
        if (args.category && f.category !== args.category) return false;
        if (args.profileId && f.profileId !== args.profileId) return false;
        return true;
      });

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(
              {
                ok: true,
                data: {
                  runId: args.runId,
                  total: filtered.length,
                  findings: filtered,
                },
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // Tool 9: crawl-site ("The Prowl")
  server.registerTool(
    'crawl-site',
    {
      description:
        'Multi-page same-origin crawler ("The Prowl") that discovers routes via BFS, runs HauntView profiles per page, deduplicates findings site-wide, and ranks worst pages.',
      inputSchema: {
        url: z.string().describe('Seed http:// or https:// URL to crawl'),
        maxPages: z
          .number()
          .int()
          .min(1)
          .max(50)
          .optional()
          .describe('Maximum number of pages to audit (1-50, default: 10)'),
        maxDepth: z
          .number()
          .int()
          .min(0)
          .max(5)
          .optional()
          .describe('Maximum link depth from seed URL (0-5, default: 2)'),
        profiles: z
          .array(z.string())
          .optional()
          .describe(
            'Profiles to run on each discovered page (defaults to core desktop/mobile/a11y/console checks)'
          ),
        includePatterns: z
          .array(z.string())
          .optional()
          .describe('Optional regex or substring URL filters to include'),
        excludePatterns: z
          .array(z.string())
          .optional()
          .describe('Optional regex or substring URL filters to exclude'),
        concurrency: z
          .number()
          .int()
          .min(1)
          .max(8)
          .optional()
          .describe('Profiles executed concurrently per page (default: 1)'),
      },
    },
    async (args) => {
      const urlValidation = validateTargetUrl(args.url, { allowLocal: true });
      if (!urlValidation.valid || !urlValidation.normalizedUrl) {
        return {
          isError: true,
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: false,
                  error: {
                    code: 'INVALID_URL',
                    message: urlValidation.error ?? 'Target URL failed validation.',
                    hint: 'Provide a valid public or local http:// or https:// URL.',
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      const crawlReport = await limit(async () => {
        const engine = await getEngine();
        const crawler = new SiteCrawler({
          engine,
          saveReport: async (pageReport) => {
            saveTestReportToDb(pageReport);
            await ReportStore.saveReport(pageReport);
          },
        });
        return crawler.crawl({
          seedUrl: urlValidation.normalizedUrl!,
          maxPages: args.maxPages,
          maxDepth: args.maxDepth,
          profiles: args.profiles,
          includePatterns: args.includePatterns,
          excludePatterns: args.excludePatterns,
          concurrency: args.concurrency,
          saveToStore: true,
        });
      });

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(
              {
                ok: true,
                data: {
                  id: crawlReport.id,
                  seedUrl: crawlReport.seedUrl,
                  pagesAudited: crawlReport.pagesAudited,
                  pagesFailed: crawlReport.pagesFailed,
                  discoveredUrls: crawlReport.discoveredUrls,
                  resilienceScore: crawlReport.summary.resilienceScore,
                  grade: crawlReport.summary.grade,
                  summary: crawlReport.summary,
                  worstPages: crawlReport.worstPages,
                  deduplicatedFindings: crawlReport.deduplicatedFindings,
                },
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // Tool 10: sneak-start
  server.registerTool(
    'sneak-start',
    {
      description:
        'Open an interactive stateful Playwright browser session ("The Sneak") with live console/network monitoring so an AI agent can click, fill, inspect, and audit user flows step by step.',
      inputSchema: {
        url: z.string().describe('Initial http:// or https:// URL to open'),
        browser: z
          .enum(['chromium', 'webkit', 'firefox', 'edge'])
          .optional()
          .describe('Browser engine to launch (default: chromium)'),
        viewport: z
          .object({
            width: z.number().int().min(200).max(4096),
            height: z.number().int().min(200).max(4096),
          })
          .optional()
          .describe('Optional viewport dimensions (default: 1280x800)'),
        colorScheme: z
          .enum(['light', 'dark', 'no-preference'])
          .optional()
          .describe('Emulate prefers-color-scheme'),
        reducedMotion: z
          .enum(['reduce', 'no-preference'])
          .optional()
          .describe('Emulate prefers-reduced-motion'),
        locale: z.string().optional().describe('BCP-47 locale override (e.g. en-US, ar-EG)'),
        timeoutMs: z
          .number()
          .int()
          .min(1000)
          .max(60_000)
          .optional()
          .describe('Navigation timeout in milliseconds'),
      },
    },
    async (args) => {
      const urlValidation = validateTargetUrl(args.url, { allowLocal: true });
      if (!urlValidation.valid || !urlValidation.normalizedUrl) {
        return {
          isError: true,
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: false,
                  error: {
                    code: 'INVALID_URL',
                    message: urlValidation.error ?? 'Target URL failed validation.',
                    hint: 'Provide a valid public or local http:// or https:// URL.',
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      const summary = await sneakManager.startSession({
        url: urlValidation.normalizedUrl,
        browser: args.browser,
        viewport: args.viewport,
        colorScheme: args.colorScheme,
        reducedMotion: args.reducedMotion,
        locale: args.locale,
        timeoutMs: args.timeoutMs,
      });

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ ok: true, data: summary }, null, 2),
          },
        ],
      };
    }
  );

  // Tool 11: sneak-act
  server.registerTool(
    'sneak-act',
    {
      description:
        'Execute one deterministic action or an ordered sequence of actions (goto, click, fill, type, press, select, hover, scroll, wait, assert, screenshot, snapshot) inside an active Sneak session with per-step console/network delta feedback.',
      inputSchema: {
        sessionId: z.string().min(1).describe('Active Sneak session ID returned by sneak-start'),
        action: SneakActionSchema.optional().describe('Single deterministic action to perform'),
        actions: z
          .array(SneakActionSchema)
          .optional()
          .describe('Ordered list of actions to run sequentially'),
        stopOnFailure: z
          .boolean()
          .optional()
          .describe(
            'Stop immediately if an action or assertion fails when running actions[] (default: true)'
          ),
      },
    },
    async (args) => {
      if (!sneakManager.getSessionSummary(args.sessionId)) {
        return sessionNotFoundResult(args.sessionId);
      }

      if (args.actions && args.actions.length > 0) {
        const result = await sneakManager.runScript(args.sessionId, args.actions, {
          stopOnFailure: args.stopOnFailure,
        });
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ ok: true, data: result }, null, 2),
            },
          ],
        };
      }

      if (!args.action) {
        return {
          isError: true,
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: false,
                  error: {
                    code: 'INVALID_ACTION',
                    message: 'Provide either action or actions[] to sneak-act.',
                    hint: 'Pass { type: "click", selector: "#btn" } or an actions array.',
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      const stepFeedback = await sneakManager.act(args.sessionId, args.action);
      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ ok: true, data: stepFeedback }, null, 2),
          },
        ],
      };
    }
  );

  // Tool 12: sneak-inspect
  server.registerTool(
    'sneak-inspect',
    {
      description:
        'Inspect the live DOM inside an active Sneak session: returns URL, title, viewport overflow, semantic landmarks, visible interactive elements with CSS selectors, sanitized text preview, and optional screenshot.',
      inputSchema: {
        sessionId: z.string().min(1).describe('Active Sneak session ID'),
        captureScreenshot: z.boolean().optional().describe('Also save a screenshot artifact'),
        fullPage: z.boolean().optional().describe('Capture full scrollable page screenshot'),
        includeText: z
          .boolean()
          .optional()
          .describe('Include sanitized body textPreview (default: true)'),
      },
    },
    async (args) => {
      if (!sneakManager.getSessionSummary(args.sessionId)) {
        return sessionNotFoundResult(args.sessionId);
      }
      const snapshot = await sneakManager.inspect(args.sessionId, {
        captureScreenshot: args.captureScreenshot,
        fullPage: args.fullPage,
        includeText: args.includeText,
      });
      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ ok: true, data: snapshot }, null, 2),
          },
        ],
      };
    }
  );

  // Tool 13: sneak-audit
  server.registerTool(
    'sneak-audit',
    {
      description:
        'Audit the CURRENT live DOM state of an active Sneak session without reloading — checks captured console errors, failed network requests, horizontal overflow, a11y basics, mobile touch targets, and tabnabbing links with evidence and resilience score.',
      inputSchema: {
        sessionId: z.string().min(1).describe('Active Sneak session ID'),
        checks: z
          .array(z.enum(['console', 'network', 'overflow', 'a11y', 'security', 'touch']))
          .optional()
          .describe('Optional subset of live checks to run (defaults to all)'),
      },
    },
    async (args) => {
      if (!sneakManager.getSessionSummary(args.sessionId)) {
        return sessionNotFoundResult(args.sessionId);
      }
      const auditResult = await sneakManager.auditCurrentPage(args.sessionId, {
        checks: args.checks,
      });
      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ ok: true, data: auditResult }, null, 2),
          },
        ],
      };
    }
  );

  // Tool 14: sneak-close
  server.registerTool(
    'sneak-close',
    {
      description: 'Close a specific active Sneak browser session or all open Sneak sessions.',
      inputSchema: {
        sessionId: z.string().optional().describe('Session ID to close'),
        closeAll: z.boolean().optional().describe('Close all active Sneak sessions'),
      },
    },
    async (args) => {
      if (args.closeAll) {
        await sneakManager.closeAll();
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  ok: true,
                  data: { closedAll: true, activeSessions: sneakManager.listSessions() },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      if (!args.sessionId) {
        return sessionNotFoundResult('(missing)');
      }

      const closed = await sneakManager.closeSession(args.sessionId);
      if (!closed) {
        return sessionNotFoundResult(args.sessionId);
      }

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(
              {
                ok: true,
                data: {
                  sessionId: args.sessionId,
                  closed: true,
                  activeSessions: sneakManager.listSessions(),
                },
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );
}
