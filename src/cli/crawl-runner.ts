/**
 * CLI runner for `haunt crawl <url>` (alias `haunt prowl <url>`).
 */

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { SiteCrawler, type CrawlReport } from '../core/site-crawler';
import { evaluateQualityGate, type FailOnLevel } from '../core/quality-gate';
import type { TestReport } from '../types/profiles';
import { TAG_GROUPS } from './profile-flags';

export interface CrawlCliOptions {
  maxPages?: string | number;
  maxDepth?: string | number;
  profiles?: string;
  include?: string[];
  exclude?: string[];
  concurrency?: string | number;
  failOn?: FailOnLevel;
  minScore?: string | number;
  out?: string;
  json?: boolean;
}

export function resolveCrawlProfiles(raw?: string): string[] | undefined {
  if (!raw || !raw.trim()) return undefined;
  const resolved: string[] = [];
  const seen = new Set<string>();
  for (const part of raw.split(',')) {
    const token = part.trim();
    if (!token) continue;
    const expanded = TAG_GROUPS[token] ?? [token];
    for (const id of expanded) {
      if (!seen.has(id)) {
        seen.add(id);
        resolved.push(id);
      }
    }
  }
  return resolved.length > 0 ? resolved : undefined;
}

function toMarkdownCrawlSummary(report: CrawlReport): string {
  const lines: string[] = [
    `# HauntView Site Crawl Report ("The Prowl")`,
    ``,
    `- **Seed URL**: ${report.seedUrl}`,
    `- **Pages Audited**: ${report.pagesAudited} (${report.pagesFailed} failed)`,
    `- **Site Score**: ${report.summary.resilienceScore ?? 'N/A'}/100 (Grade ${report.summary.grade ?? 'N/A'})`,
    `- **Findings**: ${report.summary.findingsBySeverity.error} errors, ${report.summary.findingsBySeverity.warning} warnings, ${report.summary.findingsBySeverity.info} info`,
    ``,
    `## Worst Pages`,
    ``,
    `| URL | Depth | Score | Grade | Errors | Warnings |`,
    `| --- | ---: | ---: | :---: | ---: | ---: |`,
  ];
  for (const p of report.worstPages) {
    lines.push(
      `| ${p.url} | ${p.depth} | ${p.resilienceScore} | ${p.grade} | ${p.errors} | ${p.warnings} |`
    );
  }
  if (report.deduplicatedFindings.length > 0) {
    lines.push('', '## Site-Wide Deduplicated Findings', '');
    for (const f of report.deduplicatedFindings) {
      lines.push(`- **[${f.severity.toUpperCase()}]** (${f.profileId}) ${f.message}`);
    }
  }
  return `${lines.join('\n')}\n`;
}

export async function runCrawl(url: string, options: CrawlCliOptions = {}): Promise<void> {
  const maxPages = options.maxPages !== undefined ? Number(options.maxPages) : undefined;
  const maxDepth = options.maxDepth !== undefined ? Number(options.maxDepth) : undefined;
  const concurrency = options.concurrency !== undefined ? Number(options.concurrency) : undefined;
  const minScore = options.minScore !== undefined ? Number(options.minScore) : undefined;
  const profiles = resolveCrawlProfiles(options.profiles);

  if (!options.json) {
    console.log(`\n🕷️  HauntView Prowl starting on ${url}`);
  }

  const crawler = new SiteCrawler();
  const report = await crawler.crawl({
    seedUrl: url,
    maxPages: Number.isFinite(maxPages) ? maxPages : undefined,
    maxDepth: Number.isFinite(maxDepth) ? maxDepth : undefined,
    profiles,
    includePatterns: options.include,
    excludePatterns: options.exclude,
    concurrency: Number.isFinite(concurrency) ? concurrency : undefined,
    saveToStore: true,
    onPageProgress: (ev) => {
      if (options.json) return;
      if (ev.phase === 'testing') {
        console.log(`   [${ev.index}/${ev.maxPages}] Testing (depth ${ev.depth}): ${ev.url}`);
      } else if (ev.phase === 'completed') {
        console.log(
          `   ✓ ${ev.url} — Score ${ev.resilienceScore ?? '?'}/100 (Grade ${ev.grade ?? '?'})`
        );
      } else if (ev.phase === 'error') {
        console.error(`   ✗ ${ev.url} — Failed: ${ev.error ?? 'Unknown error'}`);
      }
    },
  });

  const syntheticReport: TestReport = {
    id: report.id,
    url: report.seedUrl,
    startTime: report.startTime,
    endTime: report.endTime,
    duration: report.duration,
    profileResults: report.pages.flatMap((p) => p.report?.profileResults ?? []),
    summary: report.summary,
  };

  const hasGate = options.failOn !== undefined || minScore !== undefined;
  const gateResult = hasGate
    ? evaluateQualityGate(syntheticReport, {
        failOn: options.failOn ?? 'error',
        minScore: Number.isFinite(minScore) ? minScore : undefined,
      })
    : undefined;

  if (options.out) {
    const resolvedOut = path.resolve(options.out);
    await fs.mkdir(path.dirname(resolvedOut), { recursive: true });
    const content = resolvedOut.toLowerCase().endsWith('.md')
      ? toMarkdownCrawlSummary(report)
      : JSON.stringify({ ...report, qualityGate: gateResult }, null, 2);
    await fs.writeFile(resolvedOut, content, 'utf8');
    if (!options.json) {
      console.log(`\n📄 Crawl report written to ${resolvedOut}`);
    }
  }

  if (options.json) {
    console.log(JSON.stringify({ report, qualityGate: gateResult }, null, 2));
  } else {
    console.log(
      `\n🕸️  Prowl Complete — Audited ${report.pagesAudited} page(s) in ${(report.duration / 1000).toFixed(1)}s`
    );
    console.log(
      `   Site Score: ${report.summary.resilienceScore ?? 'N/A'}/100 (Grade ${report.summary.grade ?? 'N/A'})`
    );
    console.log(
      `   Site Findings: ${report.summary.findingsBySeverity.error} error(s), ${report.summary.findingsBySeverity.warning} warning(s), ${report.summary.findingsBySeverity.info} info`
    );
    if (report.worstPages.length > 0) {
      console.log('\n   Worst Pages:');
      for (const page of report.worstPages.slice(0, 5)) {
        console.log(
          `   - ${page.grade} (${page.resilienceScore}/100) ${page.url} [${page.errors} err, ${page.warnings} warn]`
        );
      }
    }
  }

  if (report.pagesFailed > 0 || (gateResult && !gateResult.passed)) {
    if (!options.json && gateResult && !gateResult.passed) {
      console.error(`\n✗ Quality gate failed: ${gateResult.reasons.join('; ')}`);
    }
    process.exitCode = 1;
  }
}
