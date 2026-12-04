import {
  SiteCrawler,
  extractLinksFromHtml,
  isCrawlableHttpUrl,
  normalizeCrawlUrl,
  type CrawlEngineAdapter,
  type CrawlProgressEvent,
} from '../site-crawler';
import type { Finding, ProfileResult, TestReport } from '../../types/profiles';

function makeFinding(overrides: Partial<Finding> & { id: string; message: string }): Finding {
  return {
    profileId: 'desktop',
    severity: 'warning',
    category: 'resilience',
    timestamp: Date.now(),
    isClassified: true,
    evidence: [
      {
        kind: 'dom',
        selector: 'body',
        snippet: { untrusted: true, text: 'Captured DOM evidence' },
      },
    ],
    ...overrides,
  };
}

function makeReport(url: string, findings: Finding[]): TestReport {
  const now = Date.now();
  const profileResult: ProfileResult = {
    profileId: 'desktop',
    profileName: 'Desktop',
    success: true,
    startTime: now,
    endTime: now + 50,
    duration: 50,
    findings,
    screenshots: [],
    metadata: {
      browserEngine: 'chromium',
      browserVersion: '130.0',
      nodeVersion: process.version,
    },
  };
  return {
    id: `rep-${Math.random().toString(36).slice(2, 8)}`,
    url,
    startTime: now,
    endTime: now + 50,
    duration: 50,
    profileResults: [profileResult],
    summary: {
      totalProfiles: 1,
      successfulProfiles: 1,
      failedProfiles: 0,
      totalFindings: findings.length,
      findingsBySeverity: {
        error: findings.filter((f) => f.severity === 'error').length,
        warning: findings.filter((f) => f.severity === 'warning').length,
        info: findings.filter((f) => f.severity === 'info').length,
      },
      findingsByCategory: {},
      canonicalizedFindings: findings.length,
    },
  };
}

describe('SiteCrawler URL helpers', () => {
  it('normalizes relative and absolute URLs while stripping hashes and default query params', () => {
    expect(normalizeCrawlUrl('/about/#team', 'https://example.com/home')).toBe(
      'https://example.com/about'
    );
    expect(normalizeCrawlUrl('/search?q=ghosts#top', 'https://example.com/')).toBe(
      'https://example.com/search'
    );
    expect(
      normalizeCrawlUrl('/search?q=ghosts#top', 'https://example.com/', {
        respectQueryParams: true,
      })
    ).toBe('https://example.com/search?q=ghosts');
    expect(normalizeCrawlUrl('mailto:hello@example.com', 'https://example.com')).toBeNull();
    expect(normalizeCrawlUrl('javascript:void(0)', 'https://example.com')).toBeNull();
    expect(normalizeCrawlUrl('#section-1', 'https://example.com')).toBeNull();
  });

  it('enforces same-origin, asset extension skips, include/exclude patterns, and SSRF protection', () => {
    const origin = 'https://example.com';
    expect(isCrawlableHttpUrl('https://example.com/pricing', origin)).toBe(true);
    expect(isCrawlableHttpUrl('https://other.com/pricing', origin)).toBe(false);
    expect(isCrawlableHttpUrl('https://example.com/brochure.pdf', origin)).toBe(false);
    expect(isCrawlableHttpUrl('https://example.com/hero.webp', origin)).toBe(false);
    expect(isCrawlableHttpUrl('https://example.com/app.js', origin)).toBe(false);
    expect(
      isCrawlableHttpUrl('https://example.com/blog/post-1', origin, ['/blog/'], ['/private/'])
    ).toBe(true);
    expect(
      isCrawlableHttpUrl(
        'https://example.com/blog/private/draft',
        origin,
        ['/blog/'],
        ['/private/']
      )
    ).toBe(false);
    expect(isCrawlableHttpUrl('http://169.254.169.254/latest', 'http://169.254.169.254')).toBe(
      false
    );
  });

  it('extracts deduplicated HTML anchor and area links in discovery order', () => {
    const html = `
      <nav>
        <a href="/about">About</a>
        <a href="/pricing/?plan=pro&amp;ref=nav#top">Pricing</a>
        <a href="/about/">About Duplicate</a>
        <a href="https://external.example.org/docs">External</a>
        <area href="/contact" />
      </nav>
    `;
    const links = extractLinksFromHtml(html, 'https://example.com/');
    expect(links).toEqual([
      'https://example.com/about',
      'https://example.com/pricing',
      'https://external.example.org/docs',
      'https://example.com/contact',
    ]);
  });
});

describe('SiteCrawler BFS & aggregation', () => {
  const htmlByUrl: Record<string, string> = {
    'https://example.com/': `
      <a href="/about">About</a>
      <a href="/checkout">Checkout</a>
      <a href="/report.pdf">PDF</a>
      <a href="https://thirdparty.invalid/evil">External</a>
    `,
    'https://example.com/about': `
      <a href="/team">Team</a>
      <a href="/admin/secret">Admin</a>
    `,
    'https://example.com/checkout': `
      <a href="/checkout/confirm">Confirm</a>
    `,
    'https://example.com/team': `<a href="/team/deep">Deep</a>`,
    'https://example.com/checkout/confirm': '',
  };

  const mockEngine: CrawlEngineAdapter = {
    async executeTests(options) {
      if (options.url.endsWith('/checkout')) {
        return makeReport(options.url, [
          makeFinding({
            id: 'f-checkout-err',
            severity: 'error',
            category: 'accessibility',
            canonicalHash: 'hash-checkout-err',
            message: 'Checkout submit button lacks accessible name',
          }),
          makeFinding({
            id: 'f-shared-csp',
            severity: 'warning',
            category: 'security',
            canonicalHash: 'hash-shared-csp',
            message: 'Missing Content-Security-Policy header',
          }),
        ]);
      }
      return makeReport(options.url, [
        makeFinding({
          id: 'f-shared-csp',
          severity: 'warning',
          category: 'security',
          canonicalHash: 'hash-shared-csp',
          message: 'Missing Content-Security-Policy header',
        }),
      ]);
    },
  };

  it('rejects unsafe SSRF seed URLs', async () => {
    const crawler = new SiteCrawler({ engine: mockEngine, linkFetcher: async () => '' });
    await expect(
      crawler.crawl({ seedUrl: 'http://169.254.169.254/latest/meta-data' })
    ).rejects.toThrow(/Invalid or unsafe crawl seed URL/);
  });

  it('respects maxPages, maxDepth, excludePatterns, and deduplicates site-wide findings', async () => {
    const events: CrawlProgressEvent[] = [];
    const crawler = new SiteCrawler({
      engine: mockEngine,
      linkFetcher: async (url) => htmlByUrl[url] ?? '',
    });

    const report = await crawler.crawl({
      seedUrl: 'https://example.com/',
      maxPages: 4,
      maxDepth: 2,
      excludePatterns: ['/admin/'],
      onPageProgress: (ev) => events.push(ev),
    });

    expect(report.pagesAudited).toBe(4);
    expect(report.pages.map((p) => p.url)).toEqual([
      'https://example.com/',
      'https://example.com/about',
      'https://example.com/checkout',
      'https://example.com/team',
    ]);
    expect(report.discoveredUrls).not.toContain('https://example.com/admin/secret');
    expect(report.discoveredUrls).not.toContain('https://example.com/report.pdf');
    expect(report.discoveredUrls).not.toContain('https://thirdparty.invalid/evil');

    // Shared CSP warning across 4 pages should deduplicate to 1 + 1 checkout error = 2 total findings
    expect(report.deduplicatedFindings).toHaveLength(2);
    expect(report.summary.findingsBySeverity.error).toBe(1);
    expect(report.summary.findingsBySeverity.warning).toBe(1);
    expect(report.worstPages[0].url).toBe('https://example.com/checkout');
    expect(events.some((e) => e.phase === 'completed')).toBe(true);
  });

  it('honors maxDepth: 0 and AbortSignal cancellation', async () => {
    const crawler = new SiteCrawler({
      engine: mockEngine,
      linkFetcher: async (url) => htmlByUrl[url] ?? '',
    });

    const depthZero = await crawler.crawl({
      seedUrl: 'https://example.com/',
      maxPages: 10,
      maxDepth: 0,
    });
    expect(depthZero.pagesAudited).toBe(1);

    const controller = new AbortController();
    controller.abort();
    const abortedReport = await crawler.crawl({
      seedUrl: 'https://example.com/',
      maxPages: 10,
      maxDepth: 2,
      signal: controller.signal,
    });
    expect(abortedReport.aborted).toBe(true);
    expect(abortedReport.pagesAudited).toBe(0);
  });
});
