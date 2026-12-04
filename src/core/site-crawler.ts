/**
 * SiteCrawler ("The Prowl") — URL normalization, safe same-origin link extraction,
 * and multi-page BFS resilience auditing.
 */

import { z } from 'zod';
import { validateTargetUrl } from '../lib/server/url-safety';
import { Finding, ProfileResult, ResilienceGrade, TestReport } from '../types/profiles';
import { TestExecutionOptions } from '../types';
import { FindingClassifier } from './finding-classifier';
import { calculateResilienceScore } from './resilience-scorer';
import { ReportStore } from './report-store';

export const CrawlOptionsSchema = z.object({
  seedUrl: z.string().min(1),
  maxPages: z.number().int().min(1).max(50).optional(),
  maxDepth: z.number().int().min(0).max(5).optional(),
  profiles: z.array(z.string().min(1)).optional(),
  includePatterns: z.array(z.string().min(1)).optional(),
  excludePatterns: z.array(z.string().min(1)).optional(),
  concurrency: z.number().int().min(1).max(8).optional(),
  respectQueryParams: z.boolean().optional(),
  timeoutPerPageMs: z.number().int().min(1000).max(180_000).optional(),
  saveToStore: z.boolean().optional(),
});

export type CrawlOptions = z.infer<typeof CrawlOptionsSchema> & {
  signal?: AbortSignal;
  onPageProgress?: (event: CrawlProgressEvent) => void;
};

export interface CrawlProgressEvent {
  phase: 'discovering' | 'testing' | 'completed' | 'skipped' | 'error';
  url: string;
  depth: number;
  index: number;
  discoveredTotal: number;
  maxPages: number;
  resilienceScore?: number;
  grade?: ResilienceGrade;
  error?: string;
}

export interface CrawlPageEntry {
  url: string;
  depth: number;
  parentUrl?: string;
  discoveredLinks: string[];
  report?: TestReport;
  resilienceScore: number;
  grade: ResilienceGrade;
  findingCounts: {
    error: number;
    warning: number;
    info: number;
  };
  durationMs: number;
  error?: string;
}

export interface CrawlWorstPage {
  url: string;
  depth: number;
  resilienceScore: number;
  grade: ResilienceGrade;
  errors: number;
  warnings: number;
  info: number;
}

export interface CrawlReport {
  id: string;
  seedUrl: string;
  startTime: number;
  endTime: number;
  duration: number;
  maxPages: number;
  maxDepth: number;
  profiles: string[];
  pagesAudited: number;
  pagesFailed: number;
  discoveredUrls: string[];
  pages: CrawlPageEntry[];
  deduplicatedFindings: Finding[];
  worstPages: CrawlWorstPage[];
  summary: TestReport['summary'];
  aborted: boolean;
}

const SKIPPED_EXTENSIONS = new Set([
  '.pdf',
  '.zip',
  '.tar',
  '.gz',
  '.tgz',
  '.7z',
  '.rar',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.avif',
  '.svg',
  '.ico',
  '.bmp',
  '.tiff',
  '.mp4',
  '.webm',
  '.mov',
  '.avi',
  '.mp3',
  '.wav',
  '.ogg',
  '.m4a',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.eot',
  '.css',
  '.js',
  '.mjs',
  '.cjs',
  '.map',
  '.xml',
  '.json',
  '.csv',
  '.txt',
  '.wasm',
]);

/**
 * Resolve a raw URL against a base URL, stripping hash fragments, normalizing
 * trailing slashes (preserving root `/`), and optionally dropping query strings.
 */
export function normalizeCrawlUrl(
  rawUrl: string,
  baseUrl: string,
  options: { respectQueryParams?: boolean } = {}
): string | null {
  const trimmed = rawUrl.trim();
  if (
    !trimmed ||
    trimmed.startsWith('#') ||
    /^(mailto|tel|javascript|data|blob|about|sms|file):/i.test(trimmed)
  ) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed, baseUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  parsed.hash = '';
  if (!options.respectQueryParams) {
    parsed.search = '';
  }

  // Collapse redundant trailing slash for non-root paths
  if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
    parsed.pathname = parsed.pathname.slice(0, -1);
  }

  return parsed.toString();
}

function matchesPatternList(url: string, patterns?: string[]): boolean {
  if (!patterns || patterns.length === 0) return false;
  return patterns.some((raw) => {
    try {
      const re = new RegExp(raw);
      return re.test(url);
    } catch {
      return url.includes(raw);
    }
  });
}

function hasSkippedExtension(pathname: string): boolean {
  const clean = pathname.toLowerCase();
  const lastSegment = clean.split('/').pop() ?? '';
  const dotIdx = lastSegment.lastIndexOf('.');
  if (dotIdx <= 0) return false;
  return SKIPPED_EXTENSIONS.has(lastSegment.slice(dotIdx));
}

/**
 * Determine whether a normalized URL stays within the seed origin, avoids
 * binary/static asset extensions, satisfies include/exclude filters, and passes
 * HauntView's SSRF guard (`validateTargetUrl`).
 */
export function isCrawlableHttpUrl(
  url: string,
  seedOrigin: string,
  includePatterns?: string[],
  excludePatterns?: string[],
  options: { allowLocal?: boolean } = {}
): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }

  if (parsed.origin !== seedOrigin) {
    return false;
  }

  if (hasSkippedExtension(parsed.pathname)) {
    return false;
  }

  if (excludePatterns && excludePatterns.length > 0 && matchesPatternList(url, excludePatterns)) {
    return false;
  }

  if (includePatterns && includePatterns.length > 0 && !matchesPatternList(url, includePatterns)) {
    return false;
  }

  const safety = validateTargetUrl(url, { allowLocal: options.allowLocal ?? true });
  return safety.valid;
}

/**
 * Extract normalized candidate links from raw HTML (`<a href="...">` and `<area href="...">`).
 * Decodes common HTML entities (`&amp;`) and deduplicates preserving discovery order.
 */
export function extractLinksFromHtml(
  html: string,
  baseUrl: string,
  options: { respectQueryParams?: boolean } = {}
): string[] {
  const seen = new Set<string>();
  const results: string[] = [];

  const anchorPattern = /<(?:a|area)\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi;
  let match: RegExpExecArray | null;
  while ((match = anchorPattern.exec(html)) !== null) {
    const raw = (match[1] ?? match[2] ?? match[3] ?? '').replace(/&amp;/gi, '&').trim();
    const normalized = normalizeCrawlUrl(raw, baseUrl, options);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      results.push(normalized);
    }
  }

  return results;
}

export interface CrawlEngineAdapter {
  executeTests(options: TestExecutionOptions): Promise<TestReport>;
  cleanup?: () => Promise<void>;
}

export type CrawlLinkFetcher = (url: string, timeoutMs: number) => Promise<string>;

export interface SiteCrawlerDeps {
  engine?: CrawlEngineAdapter;
  linkFetcher?: CrawlLinkFetcher;
  saveReport?: (report: TestReport) => Promise<void> | void;
}

async function defaultLinkFetcher(url: string, timeoutMs: number): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  if (typeof timer.unref === 'function') {
    timer.unref();
  }
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
    });
    if (response.url) {
      const redirectedSafety = validateTargetUrl(response.url, { allowLocal: true });
      if (!redirectedSafety.valid) {
        return '';
      }
    }
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType && !/html|xhtml/i.test(contentType)) {
      return '';
    }
    return await response.text();
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

function countFindings(findings: Finding[]): { error: number; warning: number; info: number } {
  const counts = { error: 0, warning: 0, info: 0 };
  for (const finding of findings) {
    if (finding.severity === 'error') counts.error++;
    else if (finding.severity === 'warning') counts.warning++;
    else counts.info++;
  }
  return counts;
}

/**
 * Breadth-first same-origin site crawler ("The Prowl") that discovers routes,
 * runs HauntView testing profiles across each page, and aggregates findings
 * and resilience scores across the site.
 */
export class SiteCrawler {
  private readonly injectedEngine?: CrawlEngineAdapter;
  private readonly linkFetcher: CrawlLinkFetcher;
  private readonly saveReport?: (report: TestReport) => Promise<void> | void;

  constructor(deps: SiteCrawlerDeps = {}) {
    this.injectedEngine = deps.engine;
    this.linkFetcher = deps.linkFetcher ?? defaultLinkFetcher;
    this.saveReport = deps.saveReport;
  }

  async crawl(rawOptions: CrawlOptions): Promise<CrawlReport> {
    const parsed = CrawlOptionsSchema.parse(rawOptions);
    const seedCheck = validateTargetUrl(parsed.seedUrl, { allowLocal: true });
    if (!seedCheck.valid || !seedCheck.normalizedUrl) {
      throw new Error(`Invalid or unsafe crawl seed URL: ${seedCheck.error ?? parsed.seedUrl}`);
    }

    const respectQueryParams = parsed.respectQueryParams ?? false;
    const normalizedSeed =
      normalizeCrawlUrl(seedCheck.normalizedUrl, seedCheck.normalizedUrl, {
        respectQueryParams,
      }) ?? seedCheck.normalizedUrl;

    const seedOrigin = new URL(normalizedSeed).origin;
    const maxPages = Math.min(Math.max(parsed.maxPages ?? 10, 1), 50);
    const maxDepth = Math.min(Math.max(parsed.maxDepth ?? 2, 0), 5);
    const timeoutPerPageMs = parsed.timeoutPerPageMs ?? 30_000;
    const profiles =
      parsed.profiles && parsed.profiles.length > 0
        ? parsed.profiles
        : ['desktop', 'mobile', 'console-errors', 'accessibility-visual'];

    let ownedEngine: CrawlEngineAdapter | undefined;
    let engine = this.injectedEngine;
    if (!engine) {
      const { HauntViewEngine } = await import('../engine');
      ownedEngine = new HauntViewEngine();
      engine = ownedEngine;
    }

    const startTime = Date.now();
    const pages: CrawlPageEntry[] = [];
    const visited = new Set<string>();
    const queued = new Set<string>([normalizedSeed]);
    const discoveredUrls: string[] = [normalizedSeed];
    const queue: Array<{ url: string; depth: number; parentUrl?: string }> = [
      { url: normalizedSeed, depth: 0 },
    ];
    let aborted = false;

    try {
      while (queue.length > 0 && pages.length < maxPages) {
        if (rawOptions.signal?.aborted) {
          aborted = true;
          break;
        }

        const current = queue.shift()!;
        if (visited.has(current.url)) {
          continue;
        }
        visited.add(current.url);

        const pageIndex = pages.length + 1;
        rawOptions.onPageProgress?.({
          phase: 'testing',
          url: current.url,
          depth: current.depth,
          index: pageIndex,
          discoveredTotal: discoveredUrls.length,
          maxPages,
        });

        const pageStart = Date.now();
        let pageReport: TestReport | undefined;
        let pageError: string | undefined;

        try {
          pageReport = await engine.executeTests({
            url: current.url,
            profiles,
            concurrency: (parsed.concurrency ?? 1) > 1,
            concurrencyAmount: parsed.concurrency ?? 1,
            timeout: timeoutPerPageMs,
            signal: rawOptions.signal,
          });
          if (parsed.saveToStore) {
            if (this.saveReport) {
              await this.saveReport(pageReport);
            } else {
              await ReportStore.saveReport(pageReport);
            }
          }
        } catch (err) {
          pageError = err instanceof Error ? err.message : String(err);
        }

        const pageFindings = pageReport
          ? pageReport.profileResults.flatMap((pr) => pr.findings)
          : [];
        const pageScoreResult = calculateResilienceScore(
          pageReport?.profileResults ?? [],
          pageFindings
        );
        const pageCounts = countFindings(pageFindings);

        let newlyDiscoveredLinks: string[] = [];
        if (
          current.depth < maxDepth &&
          pages.length + 1 < maxPages &&
          !rawOptions.signal?.aborted
        ) {
          rawOptions.onPageProgress?.({
            phase: 'discovering',
            url: current.url,
            depth: current.depth,
            index: pageIndex,
            discoveredTotal: discoveredUrls.length,
            maxPages,
          });

          const html = await this.linkFetcher(current.url, Math.min(timeoutPerPageMs, 15_000));
          if (html) {
            const candidates = extractLinksFromHtml(html, current.url, { respectQueryParams });
            newlyDiscoveredLinks = candidates.filter((candidate) =>
              isCrawlableHttpUrl(
                candidate,
                seedOrigin,
                parsed.includePatterns,
                parsed.excludePatterns,
                { allowLocal: true }
              )
            );
            for (const link of newlyDiscoveredLinks) {
              if (!visited.has(link) && !queued.has(link) && discoveredUrls.length < maxPages * 4) {
                queued.add(link);
                discoveredUrls.push(link);
                queue.push({
                  url: link,
                  depth: current.depth + 1,
                  parentUrl: current.url,
                });
              }
            }
          }
        }

        const entry: CrawlPageEntry = {
          url: current.url,
          depth: current.depth,
          parentUrl: current.parentUrl,
          discoveredLinks: newlyDiscoveredLinks,
          report: pageReport,
          resilienceScore: pageError ? 0 : pageScoreResult.score,
          grade: pageError ? 'F' : pageScoreResult.grade,
          findingCounts: pageCounts,
          durationMs: Date.now() - pageStart,
          error: pageError,
        };
        pages.push(entry);

        rawOptions.onPageProgress?.({
          phase: pageError ? 'error' : 'completed',
          url: current.url,
          depth: current.depth,
          index: pages.length,
          discoveredTotal: discoveredUrls.length,
          maxPages,
          resilienceScore: entry.resilienceScore,
          grade: entry.grade,
          error: pageError,
        });
      }
    } finally {
      if (ownedEngine?.cleanup) {
        await ownedEngine.cleanup();
      }
    }

    const classifier = new FindingClassifier();
    const allProfileResults: ProfileResult[] = [];
    const allFindings: Finding[] = [];

    for (const page of pages) {
      if (!page.report) continue;
      for (const pr of page.report.profileResults) {
        allProfileResults.push(pr);
        for (const f of pr.findings) {
          allFindings.push({
            ...f,
            location: f.location ?? { file: page.url },
            details: {
              ...(f.details ?? {}),
              pageUrl: page.url,
            },
          });
        }
      }
    }

    const deduplicatedFindings = classifier.deduplicateFindings(allFindings);
    const siteCounts = countFindings(deduplicatedFindings);
    const findingsByCategory: Record<string, number> = {};
    for (const finding of deduplicatedFindings) {
      const cat = finding.category || 'general';
      findingsByCategory[cat] = (findingsByCategory[cat] ?? 0) + 1;
    }

    const scoreResult = calculateResilienceScore(allProfileResults, deduplicatedFindings);
    const worstPages: CrawlWorstPage[] = [...pages]
      .sort(
        (a, b) =>
          a.resilienceScore - b.resilienceScore || b.findingCounts.error - a.findingCounts.error
      )
      .map((page) => ({
        url: page.url,
        depth: page.depth,
        resilienceScore: page.resilienceScore,
        grade: page.grade,
        errors: page.findingCounts.error,
        warnings: page.findingCounts.warning,
        info: page.findingCounts.info,
      }));

    const endTime = Date.now();
    const pagesFailed = pages.filter((p) => Boolean(p.error)).length;
    const totalProfiles = allProfileResults.length;
    const successfulProfiles = allProfileResults.filter((pr) => pr.success).length;

    return {
      id: `crawl-${startTime}`,
      seedUrl: normalizedSeed,
      startTime,
      endTime,
      duration: endTime - startTime,
      maxPages,
      maxDepth,
      profiles,
      pagesAudited: pages.length,
      pagesFailed,
      discoveredUrls,
      pages,
      deduplicatedFindings,
      worstPages,
      summary: {
        totalProfiles,
        successfulProfiles,
        failedProfiles: totalProfiles - successfulProfiles,
        totalFindings: deduplicatedFindings.length,
        findingsBySeverity: siteCounts,
        findingsByCategory,
        canonicalizedFindings: deduplicatedFindings.length,
        resilienceScore: scoreResult.score,
        grade: scoreResult.grade,
        categoryScores: scoreResult.categoryScores,
      },
      aborted,
    };
  }
}
