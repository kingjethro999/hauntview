import { expect, test } from '@playwright/test';
import { HauntViewEngine } from '../../src/engine';
import { SiteCrawler } from '../../src/core/site-crawler';
import { SneakSessionManager } from '../../src/core/sneak-session';
import { startFixtureServer, type FixtureServerHandle } from './fixture-server';

test.describe('HauntView Live Browser Engine E2E', () => {
  let fixture: FixtureServerHandle;

  test.beforeAll(async () => {
    fixture = await startFixtureServer();
  });

  test.afterAll(async () => {
    await fixture.close();
  });

  test('HauntViewEngine detects browser-zoom-reflow, browser-privacy-strict, and browser-print defects with evidence', async () => {
    const engine = new HauntViewEngine();
    await engine.initialize();

    try {
      const reflowReport = await engine.executeTests({
        url: `${fixture.url}/reflow-broken`,
        profiles: ['browser-zoom-reflow'],
      });
      const reflowFindings = reflowReport.profileResults.flatMap((pr) => pr.findings);
      expect(reflowFindings.length).toBeGreaterThanOrEqual(1);
      for (const finding of reflowFindings) {
        expect(finding.evidence.length).toBeGreaterThanOrEqual(1);
      }

      const privacyReport = await engine.executeTests({
        url: `${fixture.url}/storage-crash`,
        profiles: ['browser-privacy-strict'],
      });
      const privacyFindings = privacyReport.profileResults.flatMap((pr) => pr.findings);
      expect(privacyFindings.length).toBeGreaterThanOrEqual(1);

      const printReport = await engine.executeTests({
        url: `${fixture.url}/print-broken`,
        profiles: ['browser-print'],
      });
      const printFindings = printReport.profileResults.flatMap((pr) => pr.findings);
      expect(printFindings.length).toBeGreaterThanOrEqual(1);
    } finally {
      await engine.cleanup();
    }
  });

  test('SiteCrawler discovers multi-page routes and computes aggregated site resilience score', async () => {
    const crawler = new SiteCrawler();
    const crawlReport = await crawler.crawl({
      seedUrl: fixture.url,
      maxPages: 3,
      maxDepth: 1,
      profiles: ['desktop'],
    });

    expect(crawlReport.pagesAudited).toBe(3);
    expect(crawlReport.discoveredUrls).toContain(`${fixture.url}/about`);
    expect(crawlReport.discoveredUrls).toContain(`${fixture.url}/checkout`);
    expect(typeof crawlReport.summary.resilienceScore).toBe('number');
    expect(crawlReport.worstPages.length).toBe(3);
  });

  test('SneakSessionManager interacts with checkout form, captures delta errors, and audits live DOM', async () => {
    const sneak = new SneakSessionManager();
    try {
      const session = await sneak.startSession({ url: `${fixture.url}/checkout` });
      expect(session.currentUrl).toContain('/checkout');

      const fillStep = await sneak.act(session.sessionId, {
        type: 'fill',
        selector: '#email',
        value: 'witch@haunt.dev',
      });
      expect(fillStep.passed).toBe(true);
      expect(fillStep.newConsoleErrors).toHaveLength(0);

      await sneak.act(session.sessionId, { type: 'click', selector: '#pay-btn' });
      const confirmAssert = await sneak.act(session.sessionId, {
        type: 'assert',
        assertion: 'textContains',
        selector: '#status',
        expected: 'Order Confirmed for witch@haunt.dev',
      });
      expect(confirmAssert.passed).toBe(true);

      const crashStep = await sneak.act(session.sessionId, {
        type: 'click',
        selector: '#boom-btn',
      });
      expect(crashStep.newConsoleErrors.length).toBeGreaterThanOrEqual(1);
      expect(crashStep.newConsoleErrors[0].text).toContain('Checkout script crash');

      const liveAudit = await sneak.auditCurrentPage(session.sessionId);
      expect(liveAudit.consoleErrorsTotal).toBeGreaterThanOrEqual(1);
      expect(liveAudit.findings.length).toBeGreaterThanOrEqual(1);
      for (const finding of liveAudit.findings) {
        expect(finding.evidence.length).toBeGreaterThanOrEqual(1);
      }

      expect(await sneak.closeSession(session.sessionId)).toBe(true);
    } finally {
      await sneak.closeAll();
    }
  });
});
