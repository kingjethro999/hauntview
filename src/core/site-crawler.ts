/**
 * SiteCrawler ("The Prowl") — URL normalization, safe same-origin link extraction,
 * and multi-page BFS resilience auditing.
 */

import { z } from 'zod';
import { validateTargetUrl } from '../lib/server/url-safety';
import { Finding, ResilienceGrade, TestReport } from '../types/profiles';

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
