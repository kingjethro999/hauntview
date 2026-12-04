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
import { buildProfileFinding } from '../types/finding-utils';
import type { Finding, ProfileResult } from '../types/profiles';
import { getChromiumLaunchOptions } from './browser-launch';
import { calculateResilienceScore } from './resilience-scorer';
import { ScreenshotManager } from './screenshot-manager';
import {
  SneakAction,
  SneakActionSchema,
  SneakAuditResult,
  SneakConsoleEntry,
  SneakDomElement,
  SneakDomSnapshot,
  SneakFailedRequest,
  SneakSessionSummary,
  SneakStartOptions,
  SneakStartOptionsSchema,
  SneakStepFeedback,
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
  consoleSeq: number;
  failedRequestSeq: number;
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
    const sessionCounters = { consoleSeq: 0, failedRequestSeq: 0 };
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
          sessionCounters.consoleSeq++;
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
        sessionCounters.consoleSeq++;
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
          sessionCounters.failedRequestSeq++;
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
        sessionCounters.failedRequestSeq++;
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
        get consoleSeq() {
          return sessionCounters.consoleSeq;
        },
        set consoleSeq(val: number) {
          sessionCounters.consoleSeq = val;
        },
        get failedRequestSeq() {
          return sessionCounters.failedRequestSeq;
        },
        set failedRequestSeq(val: number) {
          sessionCounters.failedRequestSeq = val;
        },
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

  private async captureSessionScreenshot(
    session: ActiveSession,
    label: string,
    fullPage = false
  ): Promise<string | undefined> {
    try {
      const mgr = this.getScreenshotManager();
      await mgr.initialize();
      const safeLabel = label.replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 48) || 'step';
      const meta = await mgr.captureScreenshot(
        session.page,
        `sneak-${session.sessionId}-${safeLabel}`,
        session.currentUrl,
        {
          width: session.viewport.width,
          height: session.viewport.height,
          isMobile: session.viewport.width <= 500,
          hasTouch: session.viewport.width <= 768,
        },
        { fullPage }
      );
      return meta.fileName;
    } catch {
      return undefined;
    }
  }

  async inspect(
    sessionId: string,
    options: { captureScreenshot?: boolean; fullPage?: boolean; includeText?: boolean } = {}
  ): Promise<SneakDomSnapshot> {
    const session = this.requireSession(sessionId);
    const { page } = session;
    session.lastActiveAt = Date.now();

    const includeText = options.includeText ?? true;
    const extracted = await page.evaluate((withText: boolean) => {
      const vw = window.innerWidth || document.documentElement.clientWidth || 0;
      const scrollHeight =
        document.documentElement.scrollHeight || document.body?.scrollHeight || 0;
      const scrollWidth = document.documentElement.scrollWidth || document.body?.scrollWidth || 0;
      const horizontalOverflowPx = Math.max(0, Math.round(scrollWidth - vw));

      const isVisible = (el: Element): boolean => {
        const htmlEl = el as HTMLElement;
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
          return false;
        }
        if (htmlEl.offsetWidth === 0 && htmlEl.offsetHeight === 0 && style.position !== 'fixed') {
          return false;
        }
        return true;
      };

      const buildSelector = (el: Element): string => {
        const htmlEl = el as HTMLElement;
        const tag = el.tagName.toLowerCase();
        if (htmlEl.id) {
          return `#${htmlEl.id}`;
        }
        const testId = el.getAttribute('data-testid');
        if (testId) {
          return `${tag}[data-testid="${testId}"]`;
        }
        const nameAttr = el.getAttribute('name');
        if (nameAttr) {
          return `${tag}[name="${nameAttr}"]`;
        }
        let nth = 1;
        let sibling = el.previousElementSibling;
        while (sibling) {
          if (sibling.tagName === el.tagName) {
            nth++;
          }
          sibling = sibling.previousElementSibling;
        }
        return `${tag}:nth-of-type(${nth})`;
      };

      const landmarkSelector =
        'header, nav, main, footer, aside, [role="banner"], [role="navigation"], [role="main"], [role="contentinfo"]';
      const landmarks = Array.from(document.querySelectorAll(landmarkSelector))
        .slice(0, 25)
        .map((el) => ({
          tag: el.tagName.toLowerCase(),
          role: el.getAttribute('role') || undefined,
          label: el.getAttribute('aria-label') || undefined,
        }));

      const interactiveSelector =
        'a[href], button, input, select, textarea, [role="button"], [role="link"], [tabindex]';
      const interactiveElements: Array<{
        tag: string;
        role?: string;
        id?: string;
        name?: string;
        type?: string;
        text: string;
        ariaLabel?: string;
        href?: string;
        selector: string;
        disabled?: boolean;
      }> = [];

      for (const el of Array.from(document.querySelectorAll(interactiveSelector))) {
        if (interactiveElements.length >= 60) break;
        if (!isVisible(el)) continue;
        const htmlEl = el as HTMLElement & { disabled?: boolean; type?: string; value?: string };
        const rawText = (
          el.textContent ||
          el.getAttribute('aria-label') ||
          el.getAttribute('placeholder') ||
          htmlEl.value ||
          ''
        )
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 120);

        interactiveElements.push({
          tag: el.tagName.toLowerCase(),
          role: el.getAttribute('role') || undefined,
          id: htmlEl.id || undefined,
          name: el.getAttribute('name') || undefined,
          type: htmlEl.type || undefined,
          text: rawText,
          ariaLabel: el.getAttribute('aria-label') || undefined,
          href: el.getAttribute('href') || undefined,
          selector: buildSelector(el),
          disabled: Boolean(htmlEl.disabled || el.getAttribute('aria-disabled') === 'true'),
        });
      }

      const rawBodyText = withText
        ? (document.body?.innerText || document.body?.textContent || '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 1500)
        : '';

      return {
        scrollHeight,
        scrollWidth,
        horizontalOverflowPx,
        landmarks,
        interactiveElements,
        rawBodyText,
      };
    }, includeText);

    const title = await page.title().catch(() => session.title);
    const currentUrl = typeof page.url === 'function' ? page.url() : session.currentUrl;
    session.currentUrl = currentUrl;
    session.title = title;

    let screenshotPath: string | undefined;
    if (options.captureScreenshot) {
      screenshotPath = await this.captureSessionScreenshot(
        session,
        'inspect',
        options.fullPage ?? false
      );
    }

    const interactiveElements: SneakDomElement[] = extracted.interactiveElements.map((el) => ({
      ...el,
      text: sanitizeUntrusted(el.text).text,
      ariaLabel: el.ariaLabel ? sanitizeUntrusted(el.ariaLabel).text : undefined,
    }));

    return {
      url: currentUrl,
      title: sanitizeUntrusted(title).text,
      viewport: session.viewport,
      scrollHeight: extracted.scrollHeight,
      scrollWidth: extracted.scrollWidth,
      horizontalOverflowPx: extracted.horizontalOverflowPx,
      landmarks: extracted.landmarks,
      interactiveElements,
      textPreview: extracted.rawBodyText.slice(0, 1500),
      screenshotPath,
    };
  }

  async act(sessionId: string, rawAction: SneakAction): Promise<SneakStepFeedback> {
    const session = this.requireSession(sessionId);
    const action = SneakActionSchema.parse(rawAction);
    const { page } = session;

    const consoleStartSeq = session.consoleSeq;
    const failedReqStartSeq = session.failedRequestSeq;
    const startedAt = Date.now();
    session.lastActiveAt = startedAt;
    session.stepCount++;

    let passed = true;
    let message = `Executed ${action.type}`;
    let snapshot: SneakDomSnapshot | undefined;
    let screenshotPath: string | undefined;

    switch (action.type) {
      case 'goto': {
        const targetCheck = validateTargetUrl(action.url, { allowLocal: true });
        if (!targetCheck.valid || !targetCheck.normalizedUrl) {
          throw new Error(`Invalid or unsafe sneak goto URL: ${targetCheck.error ?? action.url}`);
        }
        await navigateResilient(page, targetCheck.normalizedUrl, {
          timeout: action.timeoutMs ?? 20_000,
        });
        message = `Navigated to ${targetCheck.normalizedUrl}`;
        break;
      }
      case 'click': {
        await page
          .locator(action.selector)
          .first()
          .click({
            button: action.button,
            clickCount: action.clickCount,
            timeout: action.timeoutMs ?? 10_000,
          });
        message = `Clicked ${action.selector}`;
        break;
      }
      case 'fill': {
        await page
          .locator(action.selector)
          .first()
          .fill(action.value, {
            timeout: action.timeoutMs ?? 10_000,
          });
        message = `Filled ${action.selector}`;
        break;
      }
      case 'type': {
        const locator = page.locator(action.selector).first();
        if (typeof locator.pressSequentially === 'function') {
          await locator.pressSequentially(action.text, {
            delay: action.delayMs ?? 0,
            timeout: action.timeoutMs ?? 10_000,
          });
        } else {
          await page.type(action.selector, action.text, { delay: action.delayMs ?? 0 });
        }
        message = `Typed into ${action.selector}`;
        break;
      }
      case 'press': {
        if (action.selector) {
          await page
            .locator(action.selector)
            .first()
            .press(action.key, {
              timeout: action.timeoutMs ?? 10_000,
            });
          message = `Pressed ${action.key} on ${action.selector}`;
        } else {
          await page.keyboard.press(action.key);
          message = `Pressed ${action.key}`;
        }
        break;
      }
      case 'select': {
        await page
          .locator(action.selector)
          .first()
          .selectOption(action.values, {
            timeout: action.timeoutMs ?? 10_000,
          });
        message = `Selected option on ${action.selector}`;
        break;
      }
      case 'hover': {
        await page
          .locator(action.selector)
          .first()
          .hover({
            timeout: action.timeoutMs ?? 10_000,
          });
        message = `Hovered ${action.selector}`;
        break;
      }
      case 'scroll': {
        if (action.selector) {
          await page.locator(action.selector).first().scrollIntoViewIfNeeded();
          message = `Scrolled ${action.selector} into view`;
        } else {
          await page.evaluate(
            (scrollArgs: {
              x?: number;
              y?: number;
              direction?: 'up' | 'down' | 'top' | 'bottom';
              amount: number;
            }) => {
              if (scrollArgs.x !== undefined || scrollArgs.y !== undefined) {
                window.scrollTo(scrollArgs.x ?? window.scrollX, scrollArgs.y ?? window.scrollY);
              } else if (scrollArgs.direction === 'top') {
                window.scrollTo(0, 0);
              } else if (scrollArgs.direction === 'bottom') {
                window.scrollTo(0, document.documentElement.scrollHeight || 0);
              } else if (scrollArgs.direction === 'up') {
                window.scrollBy(0, -scrollArgs.amount);
              } else {
                window.scrollBy(0, scrollArgs.amount);
              }
            },
            {
              x: action.x,
              y: action.y,
              direction: action.direction,
              amount: action.amount ?? 500,
            }
          );
          message = `Scrolled ${action.direction ?? 'page'}`;
        }
        break;
      }
      case 'wait': {
        if (action.selector) {
          await page
            .locator(action.selector)
            .first()
            .waitFor({
              state: action.state ?? 'visible',
              timeout: action.timeoutMs ?? 10_000,
            });
          message = `Waited for ${action.selector} (${action.state ?? 'visible'})`;
        } else {
          await page.waitForTimeout(action.ms ?? 250);
          message = `Waited ${action.ms ?? 250}ms`;
        }
        break;
      }
      case 'screenshot': {
        screenshotPath = await this.captureSessionScreenshot(
          session,
          action.label ?? `step-${session.stepCount}`,
          action.fullPage ?? false
        );
        passed = Boolean(screenshotPath);
        message = screenshotPath
          ? `Captured screenshot ${screenshotPath}`
          : 'Failed to capture screenshot';
        break;
      }
      case 'snapshot': {
        snapshot = await this.inspect(sessionId, {
          includeText: action.includeText ?? true,
        });
        message = `Captured DOM snapshot (${snapshot.interactiveElements.length} interactive elements)`;
        break;
      }
      case 'assert': {
        const assertOutcome = await this.evaluateAssertion(session, action);
        passed = assertOutcome.passed;
        message = assertOutcome.message;
        break;
      }
    }

    const consoleAdded = Math.min(
      session.consoleSeq - consoleStartSeq,
      session.consoleEntries.length
    );
    const reqAdded = Math.min(
      session.failedRequestSeq - failedReqStartSeq,
      session.failedRequests.length
    );
    const newConsoleErrors =
      consoleAdded > 0
        ? session.consoleEntries.slice(session.consoleEntries.length - consoleAdded)
        : [];
    const newFailedRequests =
      reqAdded > 0 ? session.failedRequests.slice(session.failedRequests.length - reqAdded) : [];

    const title = await page.title().catch(() => session.title);
    const currentUrl = typeof page.url === 'function' ? page.url() : session.currentUrl;
    session.currentUrl = currentUrl;
    session.title = title;
    session.lastActiveAt = Date.now();

    if (!screenshotPath && session.saveScreenshots && action.type !== 'screenshot') {
      screenshotPath = await this.captureSessionScreenshot(
        session,
        `step-${session.stepCount}-${action.type}`,
        false
      );
    }

    return {
      sessionId,
      stepIndex: session.stepCount,
      action,
      passed,
      message,
      url: currentUrl,
      title: sanitizeUntrusted(title).text,
      durationMs: Date.now() - startedAt,
      newConsoleErrors,
      newFailedRequests,
      snapshot,
      screenshotPath,
    };
  }

  private async evaluateAssertion(
    session: ActiveSession,
    action: Extract<SneakAction, { type: 'assert' }>
  ): Promise<{ passed: boolean; message: string }> {
    const { page } = session;
    switch (action.assertion) {
      case 'visible': {
        if (!action.selector) {
          return { passed: false, message: 'Assertion "visible" requires a selector' };
        }
        const isVis = await page
          .locator(action.selector)
          .first()
          .isVisible({ timeout: action.timeoutMs ?? 2000 })
          .catch(() => false);
        return isVis
          ? { passed: true, message: `Element ${action.selector} is visible` }
          : { passed: false, message: `Expected ${action.selector} to be visible` };
      }
      case 'hidden': {
        if (!action.selector) {
          return { passed: false, message: 'Assertion "hidden" requires a selector' };
        }
        const isHid = await page
          .locator(action.selector)
          .first()
          .isHidden({ timeout: action.timeoutMs ?? 2000 })
          .catch(() => true);
        return isHid
          ? { passed: true, message: `Element ${action.selector} is hidden` }
          : { passed: false, message: `Expected ${action.selector} to be hidden` };
      }
      case 'textContains': {
        const expected = action.expected ?? '';
        const actual = action.selector
          ? await page
              .locator(action.selector)
              .first()
              .innerText({ timeout: action.timeoutMs ?? 2000 })
              .catch(() => '')
          : await page.evaluate(() => document.body?.innerText || '');
        const ok = actual.includes(expected);
        return ok
          ? { passed: true, message: `Text matched "${expected}"` }
          : {
              passed: false,
              message: `Expected ${action.selector ?? 'document body'} to contain "${expected}"`,
            };
      }
      case 'urlMatches': {
        const expected = action.expected ?? '';
        const currentUrl = typeof page.url === 'function' ? page.url() : session.currentUrl;
        let ok = false;
        try {
          ok = new RegExp(expected).test(currentUrl);
        } catch {
          ok = currentUrl.includes(expected);
        }
        return ok
          ? { passed: true, message: `URL ${currentUrl} matches ${expected}` }
          : { passed: false, message: `Expected URL "${currentUrl}" to match "${expected}"` };
      }
      case 'noConsoleErrors': {
        const errors = session.consoleEntries.filter((e) => e.level !== 'warning');
        return errors.length === 0
          ? { passed: true, message: 'No console or page errors recorded' }
          : {
              passed: false,
              message: `Recorded ${errors.length} console/page error(s): ${errors[0].text}`,
            };
      }
      case 'noFailedRequests': {
        return session.failedRequests.length === 0
          ? { passed: true, message: 'No failed network requests recorded' }
          : {
              passed: false,
              message: `Recorded ${session.failedRequests.length} failed request(s): ${session.failedRequests[0].url}`,
            };
      }
    }
  }

  async auditCurrentPage(
    sessionId: string,
    options: {
      checks?: Array<'console' | 'network' | 'overflow' | 'a11y' | 'security' | 'touch'>;
    } = {}
  ): Promise<SneakAuditResult> {
    const session = this.requireSession(sessionId);
    const startedAt = Date.now();
    session.lastActiveAt = startedAt;

    const enabledChecks = new Set(
      options.checks && options.checks.length > 0
        ? options.checks
        : ['console', 'network', 'overflow', 'a11y', 'security', 'touch']
    );

    const { page } = session;
    const currentUrl = typeof page.url === 'function' ? page.url() : session.currentUrl;
    const title = await page.title().catch(() => session.title);
    session.currentUrl = currentUrl;
    session.title = title;

    const findings: Finding[] = [];

    if (enabledChecks.has('console')) {
      const consoleErrors = session.consoleEntries.filter((e) => e.level !== 'warning');
      for (let i = 0; i < Math.min(consoleErrors.length, 15); i++) {
        const entry = consoleErrors[i];
        findings.push(
          buildProfileFinding({
            id: `sneak-console-${i}-${startedAt}`,
            profileId: 'sneak-live-audit',
            severity: 'error',
            category: 'runtime',
            message: `Live ${entry.level}: ${entry.text}`,
            evidence: [
              {
                kind: 'console',
                level: entry.level,
                text: sanitizeUntrusted(entry.text),
              },
            ],
            location: { file: entry.url },
          })
        );
      }
    }

    if (enabledChecks.has('network')) {
      for (let i = 0; i < Math.min(session.failedRequests.length, 15); i++) {
        const req = session.failedRequests[i];
        const isServerOrTransportFailure = !req.status || req.status >= 500;
        findings.push(
          buildProfileFinding({
            id: `sneak-network-${i}-${startedAt}`,
            profileId: 'sneak-live-audit',
            severity: isServerOrTransportFailure ? 'error' : 'warning',
            category: 'resilience',
            message: req.status
              ? `Live request failed with HTTP ${req.status}: ${req.url}`
              : `Live request aborted/failed (${req.errorText ?? 'network error'}): ${req.url}`,
            evidence: [
              {
                kind: 'request',
                url: req.url,
                method: req.method,
                ...(req.status !== undefined ? { status: req.status } : {}),
                ...(req.errorText ? { failure: req.errorText } : {}),
              },
            ],
            location: { file: req.url },
          })
        );
      }
    }

    const domAudit = await page.evaluate(() => {
      const vw = window.innerWidth || document.documentElement.clientWidth || 0;
      const scrollWidth = document.documentElement.scrollWidth || document.body?.scrollWidth || 0;
      const overflowPx = Math.max(0, Math.round(scrollWidth - vw));

      const missingAltImages: Array<{ selector: string; snippet: string }> = [];
      for (const img of Array.from(document.querySelectorAll('img')).slice(0, 100)) {
        if (!img.hasAttribute('alt') && img.getAttribute('aria-hidden') !== 'true') {
          missingAltImages.push({
            selector: img.id ? `#${img.id}` : 'img',
            snippet: img.outerHTML.slice(0, 180),
          });
        }
      }

      const unlabeledInputs: Array<{ selector: string; snippet: string }> = [];
      for (const input of Array.from(
        document.querySelectorAll('input:not([type="hidden"]), select, textarea')
      ).slice(0, 100)) {
        const htmlInput = input as HTMLInputElement;
        const id = htmlInput.id;
        const hasForLabel = id ? Boolean(document.querySelector(`label[for="${id}"]`)) : false;
        const hasParentLabel = Boolean(input.closest('label'));
        const hasAria = Boolean(
          input.getAttribute('aria-label') || input.getAttribute('aria-labelledby')
        );
        if (!hasForLabel && !hasParentLabel && !hasAria) {
          unlabeledInputs.push({
            selector: id ? `#${id}` : input.tagName.toLowerCase(),
            snippet: input.outerHTML.slice(0, 180),
          });
        }
      }

      const emptyInteractive: Array<{ selector: string; snippet: string }> = [];
      for (const el of Array.from(document.querySelectorAll('button, a[href]')).slice(0, 100)) {
        const text = (el.textContent || '').trim();
        const ariaLabel = (el.getAttribute('aria-label') || '').trim();
        const titleAttr = (el.getAttribute('title') || '').trim();
        const imgAlt = (el.querySelector('img[alt]')?.getAttribute('alt') || '').trim();
        if (!text && !ariaLabel && !titleAttr && !imgAlt) {
          emptyInteractive.push({
            selector: (el as HTMLElement).id
              ? `#${(el as HTMLElement).id}`
              : el.tagName.toLowerCase(),
            snippet: el.outerHTML.slice(0, 180),
          });
        }
      }

      const smallTouchTargets: Array<{ selector: string; width: number; height: number }> = [];
      if (vw > 0 && vw <= 500) {
        for (const el of Array.from(
          document.querySelectorAll('a[href], button, input:not([type="hidden"]), select')
        ).slice(0, 100)) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44)) {
            smallTouchTargets.push({
              selector: (el as HTMLElement).id
                ? `#${(el as HTMLElement).id}`
                : el.tagName.toLowerCase(),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
            });
          }
        }
      }

      const unsafeBlankLinks: Array<{ selector: string; snippet: string }> = [];
      for (const link of Array.from(document.querySelectorAll('a[target="_blank"]')).slice(
        0,
        100
      )) {
        const rel = (link.getAttribute('rel') || '').toLowerCase();
        if (!rel.includes('noopener')) {
          unsafeBlankLinks.push({
            selector: (link as HTMLElement).id
              ? `#${(link as HTMLElement).id}`
              : 'a[target="_blank"]',
            snippet: link.outerHTML.slice(0, 180),
          });
        }
      }

      return {
        overflowPx,
        missingAltImages,
        unlabeledInputs,
        emptyInteractive,
        smallTouchTargets,
        unsafeBlankLinks,
      };
    });

    if (enabledChecks.has('overflow') && domAudit.overflowPx > 2) {
      findings.push(
        buildProfileFinding({
          id: `sneak-overflow-${startedAt}`,
          profileId: 'sneak-live-audit',
          severity: 'warning',
          category: 'responsive',
          message: `Horizontal overflow of ${domAudit.overflowPx}px detected on current view`,
          evidence: [
            {
              kind: 'metric',
              name: 'horizontal-overflow',
              value: domAudit.overflowPx,
              unit: 'px',
              threshold: 2,
            },
          ],
          location: { file: currentUrl },
        })
      );
    }

    if (enabledChecks.has('a11y')) {
      for (let i = 0; i < Math.min(domAudit.missingAltImages.length, 10); i++) {
        const item = domAudit.missingAltImages[i];
        findings.push(
          buildProfileFinding({
            id: `sneak-a11y-alt-${i}-${startedAt}`,
            profileId: 'sneak-live-audit',
            severity: 'warning',
            category: 'accessibility',
            message: `Image element missing alt attribute on live view (${item.selector})`,
            evidence: [
              {
                kind: 'dom',
                selector: item.selector,
                snippet: sanitizeUntrusted(item.snippet),
              },
            ],
            location: { file: currentUrl, selector: item.selector },
          })
        );
      }

      for (let i = 0; i < Math.min(domAudit.unlabeledInputs.length, 10); i++) {
        const item = domAudit.unlabeledInputs[i];
        findings.push(
          buildProfileFinding({
            id: `sneak-a11y-input-${i}-${startedAt}`,
            profileId: 'sneak-live-audit',
            severity: 'warning',
            category: 'accessibility',
            message: `Form control lacks an associated label or aria-label (${item.selector})`,
            evidence: [
              {
                kind: 'dom',
                selector: item.selector,
                snippet: sanitizeUntrusted(item.snippet),
              },
            ],
            location: { file: currentUrl, selector: item.selector },
          })
        );
      }

      for (let i = 0; i < Math.min(domAudit.emptyInteractive.length, 10); i++) {
        const item = domAudit.emptyInteractive[i];
        findings.push(
          buildProfileFinding({
            id: `sneak-a11y-empty-${i}-${startedAt}`,
            profileId: 'sneak-live-audit',
            severity: 'warning',
            category: 'accessibility',
            message: `Interactive control has an empty accessible name (${item.selector})`,
            evidence: [
              {
                kind: 'dom',
                selector: item.selector,
                snippet: sanitizeUntrusted(item.snippet),
              },
            ],
            location: { file: currentUrl, selector: item.selector },
          })
        );
      }
    }

    if (enabledChecks.has('touch') && domAudit.smallTouchTargets.length > 0) {
      const sample = domAudit.smallTouchTargets[0];
      findings.push(
        buildProfileFinding({
          id: `sneak-touch-targets-${startedAt}`,
          profileId: 'sneak-live-audit',
          severity: 'warning',
          category: 'accessibility',
          message: `Found ${domAudit.smallTouchTargets.length} mobile touch target(s) smaller than 44x44px (smallest sample: ${sample.width}x${sample.height}px)`,
          evidence: [
            {
              kind: 'metric',
              name: 'touch-target-count-below-44px',
              value: domAudit.smallTouchTargets.length,
              unit: 'elements',
              threshold: 0,
            },
          ],
          location: { file: currentUrl, selector: sample.selector },
        })
      );
    }

    if (enabledChecks.has('security') && domAudit.unsafeBlankLinks.length > 0) {
      const sample = domAudit.unsafeBlankLinks[0];
      findings.push(
        buildProfileFinding({
          id: `sneak-security-tabnab-${startedAt}`,
          profileId: 'sneak-live-audit',
          severity: 'info',
          category: 'security',
          message: `Found ${domAudit.unsafeBlankLinks.length} target="_blank" link(s) missing rel="noopener"`,
          evidence: [
            {
              kind: 'dom',
              selector: sample.selector,
              snippet: sanitizeUntrusted(sample.snippet),
            },
          ],
          location: { file: currentUrl, selector: sample.selector },
        })
      );
    }

    const endTime = Date.now();
    const syntheticProfile: ProfileResult = {
      profileId: 'sneak-live-audit',
      profileName: 'Sneak Live DOM Audit',
      success: findings.every((f) => f.severity !== 'error'),
      startTime: startedAt,
      endTime,
      duration: endTime - startedAt,
      findings,
      screenshots: [],
      metadata: {
        browserEngine: session.browserName,
        browserVersion: 'live-session',
        nodeVersion: process.version,
      },
    };
    const scoreResult = calculateResilienceScore([syntheticProfile], findings);

    return {
      sessionId,
      url: currentUrl,
      title: sanitizeUntrusted(title).text,
      auditedAt: new Date(endTime).toISOString(),
      findings,
      resilienceScore: scoreResult.score,
      grade: scoreResult.grade,
      consoleErrorsTotal: session.consoleEntries.filter((e) => e.level !== 'warning').length,
      failedRequestsTotal: session.failedRequests.length,
    };
  }

  async runScript(
    sessionId: string,
    actions: SneakAction[],
    options: { stopOnFailure?: boolean } = {}
  ): Promise<{
    sessionId: string;
    steps: SneakStepFeedback[];
    allPassed: boolean;
    stoppedEarly: boolean;
  }> {
    this.requireSession(sessionId);
    const stopOnFailure = options.stopOnFailure ?? true;
    const steps: SneakStepFeedback[] = [];
    let stoppedEarly = false;

    for (const action of actions) {
      const stepFeedback = await this.act(sessionId, action);
      steps.push(stepFeedback);
      if (!stepFeedback.passed && stopOnFailure) {
        stoppedEarly = true;
        break;
      }
    }

    return {
      sessionId,
      steps,
      allPassed: steps.every((s) => s.passed),
      stoppedEarly,
    };
  }
}
