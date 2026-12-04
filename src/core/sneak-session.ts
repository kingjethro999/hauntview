/**
 * SneakSessionManager ("The Sneak") — Interactive stateful Playwright session
 * manager with SSRF URL validation, bounded live console/network telemetry,
 * deterministic browser actions, and live DOM auditing.
 */

import * as crypto from 'node:crypto';
import {
  Browser,
  BrowserContext,
  chromium,
  ConsoleMessage,
  firefox,
  Page,
  Request as PlaywrightRequest,
  Response as PlaywrightResponse,
  webkit,
} from 'playwright';
import { validateTargetUrl } from '../lib/server/url-safety';
import { navigateResilient } from '../profiles/navigation';
import { sanitizeUntrusted } from '../types/contracts';
import { getChromiumLaunchOptions } from './browser-launch';
import { ScreenshotManager } from './screenshot-manager';
import {
  SneakConsoleEntry,
  SneakFailedRequest,
  SneakSessionSummary,
  SneakStartOptions,
  SneakStartOptionsSchema,
} from './sneak-types';

export type SneakBrowserName = 'chromium' | 'webkit' | 'firefox' | 'edge';

export interface SneakSessionManagerOptions {
  maxSessions?: number;
  idleTtlMs?: number;
  screenshotDir?: string;
  launchBrowser?: (browserName: SneakBrowserName) => Promise<Browser>;
}

interface ActiveSession {
  sessionId: string;
  browserName: SneakBrowserName;
  browser: Browser;
  context: BrowserContext;
  page: Page;
  viewport: { width: number; height: number };
  initialUrl: string;
  currentUrl: string;
  title: string;
  createdAt: number;
  lastActiveAt: number;
  stepCount: number;
  consoleEntries: SneakConsoleEntry[];
  failedRequests: SneakFailedRequest[];
  saveScreenshots: boolean;
  detachListeners: () => void;
}

const MAX_TELEMETRY_BUFFER = 200;

async function defaultLaunchBrowser(browserName: SneakBrowserName): Promise<Browser> {
  if (browserName === 'webkit') {
    return webkit.launch({ headless: true });
  }
  if (browserName === 'firefox') {
    return firefox.launch({ headless: true });
  }
  if (browserName === 'edge') {
    try {
      return await chromium.launch({ channel: 'msedge', headless: true });
    } catch {
      const opts = await getChromiumLaunchOptions();
      return chromium.launch({
        headless: true,
        executablePath: opts.executablePath,
        args: opts.args,
      });
    }
  }
  const opts = await getChromiumLaunchOptions();
  return chromium.launch({
    headless: true,
    executablePath: opts.executablePath,
    args: opts.args,
  });
}

function pushBounded<T>(buffer: T[], item: T, cap = MAX_TELEMETRY_BUFFER): void {
  buffer.push(item);
  if (buffer.length > cap) {
    buffer.splice(0, buffer.length - cap);
  }
}

export class SneakSessionManager {
  private readonly maxSessions: number;
  private readonly idleTtlMs: number;
  private readonly screenshotManager: ScreenshotManager;
  private readonly launchBrowser: (browserName: SneakBrowserName) => Promise<Browser>;
  protected readonly sessions: Map<string, ActiveSession> = new Map();
  private reaperTimer: ReturnType<typeof setInterval> | null = null;

  constructor(options: SneakSessionManagerOptions = {}) {
    this.maxSessions = Math.max(1, options.maxSessions ?? 4);
    this.idleTtlMs = Math.max(10_000, options.idleTtlMs ?? 5 * 60_000);
    this.screenshotManager = new ScreenshotManager(
      options.screenshotDir ?? '.hauntview/screenshots'
    );
    this.launchBrowser = options.launchBrowser ?? defaultLaunchBrowser;
  }

  protected getScreenshotManager(): ScreenshotManager {
    return this.screenshotManager;
  }

  private ensureReaperRunning(): void {
    if (this.reaperTimer || this.sessions.size === 0) {
      return;
    }
    const intervalMs = Math.min(this.idleTtlMs, 30_000);
    this.reaperTimer = setInterval(() => {
      void this.reapExpiredSessions();
    }, intervalMs);
    if (typeof this.reaperTimer.unref === 'function') {
      this.reaperTimer.unref();
    }
  }

  private stopReaperIfEmpty(): void {
    if (this.sessions.size === 0 && this.reaperTimer) {
      clearInterval(this.reaperTimer);
      this.reaperTimer = null;
    }
  }

  async reapExpiredSessions(): Promise<number> {
    const now = Date.now();
    const expiredIds: string[] = [];
    for (const [id, session] of this.sessions.entries()) {
      if (now - session.lastActiveAt >= this.idleTtlMs) {
        expiredIds.push(id);
      }
    }
    for (const id of expiredIds) {
      await this.closeSession(id);
    }
    this.stopReaperIfEmpty();
    return expiredIds.length;
  }

  private toSummary(session: ActiveSession): SneakSessionSummary {
    return {
      sessionId: session.sessionId,
      initialUrl: session.initialUrl,
      currentUrl: session.currentUrl,
      title: session.title,
      browser: session.browserName,
      createdAt: new Date(session.createdAt).toISOString(),
      lastActiveAt: new Date(session.lastActiveAt).toISOString(),
      stepCount: session.stepCount,
      consoleErrorCount: session.consoleEntries.filter((e) => e.level !== 'warning').length,
      failedRequestCount: session.failedRequests.length,
    };
  }

  protected requireSession(sessionId: string): ActiveSession {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Sneak session not found: ${sessionId}`);
    }
    return session;
  }

  async startSession(rawOptions: SneakStartOptions): Promise<SneakSessionSummary> {
    const parsed = SneakStartOptionsSchema.parse(rawOptions);
    const urlCheck = validateTargetUrl(parsed.url, { allowLocal: true });
    if (!urlCheck.valid || !urlCheck.normalizedUrl) {
      throw new Error(`Invalid or unsafe sneak target URL: ${urlCheck.error ?? parsed.url}`);
    }

    await this.reapExpiredSessions();
    if (this.sessions.size >= this.maxSessions) {
      throw new Error(
        `Maximum concurrent sneak sessions reached (${this.maxSessions}). Close an active session first.`
      );
    }

    const browserName: SneakBrowserName = parsed.browser ?? 'chromium';
    const viewport = parsed.viewport ?? { width: 1280, height: 800 };
    const browser = await this.launchBrowser(browserName);
    let context: BrowserContext | null = null;
    let page: Page | null = null;

    const consoleEntries: SneakConsoleEntry[] = [];
    const failedRequests: SneakFailedRequest[] = [];
    const sessionId = `sneak-${crypto.randomUUID().slice(0, 8)}`;

    try {
      context = await browser.newContext({
        viewport,
        colorScheme: parsed.colorScheme,
        reducedMotion: parsed.reducedMotion,
        locale: parsed.locale,
      });
      page = await context.newPage();

      const onConsole = (msg: ConsoleMessage): void => {
        const msgType = msg.type();
        if (msgType === 'error' || msgType === 'warning') {
          const text = sanitizeUntrusted(msg.text()).text;
          pushBounded(consoleEntries, {
            level: msgType,
            text,
            timestamp: new Date().toISOString(),
            url: typeof page?.url === 'function' ? page.url() : urlCheck.normalizedUrl!,
          });
        }
      };

      const onPageError = (err: Error): void => {
        const text = sanitizeUntrusted(err.message || String(err)).text;
        pushBounded(consoleEntries, {
          level: 'pageerror',
          text,
          timestamp: new Date().toISOString(),
          url: typeof page?.url === 'function' ? page.url() : urlCheck.normalizedUrl!,
        });
      };

      const onResponse = (res: PlaywrightResponse): void => {
        const status = res.status();
        if (status >= 400) {
          const req = res.request();
          pushBounded(failedRequests, {
            url: sanitizeUntrusted(res.url()).text,
            method: req.method(),
            status,
            resourceType: req.resourceType(),
            timestamp: new Date().toISOString(),
          });
        }
      };

      const onRequestFailed = (req: PlaywrightRequest): void => {
        pushBounded(failedRequests, {
          url: sanitizeUntrusted(req.url()).text,
          method: req.method(),
          errorText: sanitizeUntrusted(req.failure()?.errorText ?? 'Request failed').text,
          resourceType: req.resourceType(),
          timestamp: new Date().toISOString(),
        });
      };

      page.on('console', onConsole);
      page.on('pageerror', onPageError);
      page.on('response', onResponse);
      page.on('requestfailed', onRequestFailed);

      const detachListeners = (): void => {
        if (page && typeof page.off === 'function') {
          page.off('console', onConsole);
          page.off('pageerror', onPageError);
          page.off('response', onResponse);
          page.off('requestfailed', onRequestFailed);
        }
      };

      await navigateResilient(page, urlCheck.normalizedUrl, {
        timeout: parsed.timeoutMs ?? 20_000,
      });

      const title = await page.title().catch(() => '');
      const currentUrl = typeof page.url === 'function' ? page.url() : urlCheck.normalizedUrl;
      const now = Date.now();

      const session: ActiveSession = {
        sessionId,
        browserName,
        browser,
        context,
        page,
        viewport,
        initialUrl: urlCheck.normalizedUrl,
        currentUrl,
        title,
        createdAt: now,
        lastActiveAt: now,
        stepCount: 0,
        consoleEntries,
        failedRequests,
        saveScreenshots: parsed.saveScreenshots ?? false,
        detachListeners,
      };

      this.sessions.set(sessionId, session);
      this.ensureReaperRunning();
      return this.toSummary(session);
    } catch (err) {
      await context?.close().catch(() => undefined);
      await browser.close().catch(() => undefined);
      throw err;
    }
  }

  listSessions(): SneakSessionSummary[] {
    return Array.from(this.sessions.values()).map((s) => this.toSummary(s));
  }

  getSessionSummary(sessionId: string): SneakSessionSummary | null {
    const session = this.sessions.get(sessionId);
    return session ? this.toSummary(session) : null;
  }

  async closeSession(sessionId: string): Promise<boolean> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return false;
    }
    this.sessions.delete(sessionId);
    try {
      session.detachListeners();
    } catch {
      // Ignore cleanup listener errors on already-closed page
    }
    await session.context.close().catch(() => undefined);
    await session.browser.close().catch(() => undefined);
    this.stopReaperIfEmpty();
    return true;
  }

  async closeAll(): Promise<void> {
    const ids = Array.from(this.sessions.keys());
    for (const id of ids) {
      await this.closeSession(id);
    }
    if (this.reaperTimer) {
      clearInterval(this.reaperTimer);
      this.reaperTimer = null;
    }
  }
}
