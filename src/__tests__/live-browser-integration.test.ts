import * as fs from 'node:fs';
import { chromium, webkit, type Browser } from 'playwright';
import { startFixtureServer, type FixtureServerHandle } from '../../tests/e2e/fixture-server';
import { SiteCrawler } from '../core/site-crawler';
import { SneakSessionManager } from '../core/sneak-session';
import {
  BrowserDarkModeProfile,
  BrowserForcedColorsProfile,
  BrowserMobileSafariProfile,
  BrowserPrintProfile,
  BrowserPrivacyStrictProfile,
  BrowserZoomReflowProfile,
} from '../profiles';
import type { ProfileContext } from '../types';

function browserInstalled(getPath: () => string): boolean {
  try {
    return fs.existsSync(getPath());
  } catch {
    return false;
  }
}

const HAS_CHROMIUM = browserInstalled(() => chromium.executablePath());
const HAS_WEBKIT = browserInstalled(() => webkit.executablePath());

const describeIfChromium = HAS_CHROMIUM ? describe : describe.skip;
const describeIfWebKit = HAS_WEBKIT ? describe : describe.skip;

function baseContext(id: string, name: string): ProfileContext {
  return {
    profileId: id,
    profileName: name,
    viewport: {
      width: 1280,
      height: 800,
      isMobile: false,
      hasTouch: false,
    },
    strictMode: false,
  };
}

describeIfChromium('Live Chromium integration suite', () => {
  jest.setTimeout(45_000);

  let fixture: FixtureServerHandle;
  let browser: Browser;

  beforeAll(async () => {
    fixture = await startFixtureServer();
    browser = await chromium.launch({ headless: true });
  });

  afterAll(async () => {
    await browser?.close().catch(() => undefined);
    await fixture?.close().catch(() => undefined);
  });

  it('BrowserDarkModeProfile detects low contrast under prefers-color-scheme: dark', async () => {
    const profile = new BrowserDarkModeProfile();
    const res = await profile.execute(
      browser,
      `${fixture.url}/dark-broken`,
      baseContext('browser-dark-mode', 'Dark Mode')
    );
    expect(res.findings.length).toBeGreaterThanOrEqual(1);
    for (const f of res.findings) {
      expect(f.evidence.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('BrowserForcedColorsProfile runs cleanly in forced-colors emulation', async () => {
    const profile = new BrowserForcedColorsProfile();
    const res = await profile.execute(
      browser,
      `${fixture.url}/`,
      baseContext('browser-forced-colors', 'Forced Colors')
    );
    expect(res.profileId).toBe('browser-forced-colors');
    for (const f of res.findings) {
      expect(f.evidence.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('BrowserZoomReflowProfile detects horizontal overflow at 320px (WCAG 1.4.10)', async () => {
    const profile = new BrowserZoomReflowProfile();
    const res = await profile.execute(browser, `${fixture.url}/reflow-broken`);
    expect(res.findings.length).toBeGreaterThanOrEqual(1);
    expect(
      res.findings.some(
        (f) =>
          f.message.toLowerCase().includes('overflow') || f.message.toLowerCase().includes('320px')
      )
    ).toBe(true);
    for (const f of res.findings) {
      expect(f.evidence.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('BrowserPrivacyStrictProfile detects uncaught storage crashes when storage is denied', async () => {
    const profile = new BrowserPrivacyStrictProfile();
    const res = await profile.execute(
      browser,
      `${fixture.url}/storage-crash`,
      baseContext('browser-privacy-strict', 'Strict Privacy')
    );
    expect(res.findings.length).toBeGreaterThanOrEqual(1);
    for (const f of res.findings) {
      expect(f.evidence.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('BrowserPrintProfile detects hidden body under @media print', async () => {
    const page = await browser.newPage();
    try {
      const profile = new BrowserPrintProfile();
      const res = await profile.execute(page, `${fixture.url}/print-broken`);
      expect(res.findings.length).toBeGreaterThanOrEqual(1);
      for (const f of res.findings) {
        expect(f.evidence.length).toBeGreaterThanOrEqual(1);
      }
    } finally {
      await page.close().catch(() => undefined);
    }
  });

  it('SiteCrawler executes live multi-page BFS crawl against local fixture server', async () => {
    const crawler = new SiteCrawler();
    const report = await crawler.crawl({
      seedUrl: fixture.url,
      maxPages: 3,
      maxDepth: 1,
      profiles: ['desktop'],
    });

    expect(report.pagesAudited).toBe(3);
    expect(report.discoveredUrls).toContain(`${fixture.url}/about`);
    expect(report.discoveredUrls).toContain(`${fixture.url}/checkout`);
    expect(typeof report.summary.resilienceScore).toBe('number');
  });

  it('SneakSessionManager performs live checkout interaction, telemetry delta capture, and audit', async () => {
    const mgr = new SneakSessionManager();
    try {
      const summary = await mgr.startSession({ url: `${fixture.url}/checkout` });
      const snap = await mgr.inspect(summary.sessionId);
      expect(snap.interactiveElements.some((el) => el.selector === '#pay-btn')).toBe(true);

      await mgr.act(summary.sessionId, {
        type: 'fill',
        selector: '#email',
        value: 'agent@hauntview.dev',
      });
      await mgr.act(summary.sessionId, { type: 'click', selector: '#pay-btn' });

      const statusAssert = await mgr.act(summary.sessionId, {
        type: 'assert',
        assertion: 'textContains',
        selector: '#status',
        expected: 'Order Confirmed for agent@hauntview.dev',
      });
      expect(statusAssert.passed).toBe(true);
      expect(statusAssert.newConsoleErrors).toHaveLength(0);

      const crashClick = await mgr.act(summary.sessionId, {
        type: 'click',
        selector: '#boom-btn',
      });
      expect(crashClick.newConsoleErrors.length).toBeGreaterThanOrEqual(1);
      expect(crashClick.newConsoleErrors[0].text).toContain('Checkout script crash');

      const audit = await mgr.auditCurrentPage(summary.sessionId);
      expect(audit.consoleErrorsTotal).toBeGreaterThanOrEqual(1);
      expect(audit.findings.length).toBeGreaterThanOrEqual(1);
      for (const f of audit.findings) {
        expect(f.evidence.length).toBeGreaterThanOrEqual(1);
      }

      expect(await mgr.closeSession(summary.sessionId)).toBe(true);
    } finally {
      await mgr.closeAll();
    }
  });
});

describeIfWebKit('Live WebKit integration suite', () => {
  jest.setTimeout(30_000);

  let fixture: FixtureServerHandle;
  let browser: Browser;

  beforeAll(async () => {
    fixture = await startFixtureServer();
    browser = await webkit.launch({ headless: true });
  });

  afterAll(async () => {
    await browser?.close().catch(() => undefined);
    await fixture?.close().catch(() => undefined);
  });

  it('BrowserMobileSafariProfile detects disabled pinch-zoom and tiny touch targets in real WebKit', async () => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    try {
      const profile = new BrowserMobileSafariProfile();
      const res = await profile.execute(page, `${fixture.url}/mobile-zoom`);
      expect(res.findings.length).toBeGreaterThanOrEqual(1);
      for (const f of res.findings) {
        expect(f.evidence.length).toBeGreaterThanOrEqual(1);
      }
    } finally {
      await context.close().catch(() => undefined);
    }
  });
});
