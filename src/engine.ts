/**
 * HauntView Testing Engine - Main orchestrator
 * Coordinates browser pool, profile execution, and result collection
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { chromium, webkit, firefox, Browser, Page } from 'playwright';
import { getChromiumLaunchOptions } from './core/browser-launch';
import { ProfileManager } from './core/profile-manager';
import { BrowserPool } from './core/browser-pool';
import { FindingClassifier } from './core/finding-classifier';
import { ScreenshotManager } from './core/screenshot-manager';
import { computeDiff } from './core/visual-diff';
import { applySuppressions, type SuppressionRule } from './core/suppression-engine';
import { calculateResilienceScore } from './core/resilience-scorer';
import {
  TestExecutionOptions,
  TestReport,
  ProfileResult,
  ReportGenerationOptions,
  ProfileContext,
} from './types';
import { ReportFactory } from './reports/factory';
import { resolveConcurrency, executeWithConcurrency } from './core/concurrency-resolver';
import { MobileProfile } from './profiles/mobile';
import { DesktopProfile } from './profiles/desktop';
import { Desktop4KProfile } from './profiles/desktop-4k';
import { ConsoleErrorsProfile } from './profiles/console-errors';
import { TabletProfile } from './profiles/tablet';
import { PerformanceProfile } from './profiles/performance';
import { AccessibilityScreenReaderProfile } from './profiles/accessibility-screenreader';
import { AccessibilityKeyboardProfile } from './profiles/accessibility-keyboard';
import { AccessibilityVisualProfile } from './profiles/accessibility-visual';
import { AccessibilityCognitiveProfile } from './profiles/accessibility-cognitive';
import { I18nRTLProfile } from './profiles/i18n-rtl';
import { I18nCJKProfile } from './profiles/i18n-cjk';
import { I18nMixedProfile } from './profiles/i18n-mixed';
import { BrowserFirefoxProfile } from './profiles/browser-firefox';
import { BrowserEdgeProfile } from './profiles/browser-edge';
import { BrowserLegacyProfile } from './profiles/browser-legacy';
import { BrowserWebKitProfile } from './profiles/browser-webkit';
import { BrowserMobileSafariProfile } from './profiles/browser-mobile-safari';
import { BrowserDarkModeProfile } from './profiles/browser-dark-mode';
import { BrowserForcedColorsProfile } from './profiles/browser-forced-colors';
import { BrowserZoomReflowProfile } from './profiles/browser-zoom-reflow';
import { BrowserPrivacyStrictProfile } from './profiles/browser-privacy-strict';
import { BrowserPrintProfile } from './profiles/browser-print';
import { ImageFailureProfile } from './profiles/image-failure';
import { FontFailureProfile } from './profiles/font-failure';
import { JsDisabledProfile } from './profiles/js-disabled';
import { ReducedMotionProfile } from './profiles/reduced-motion';
import { OfflineProfile } from './profiles/offline';
import { BrokenLinksProfile } from './profiles/broken-links';
import { NetworkResilienceProfile } from './profiles/network-resilience';
import { SecurityHygieneProfile } from './profiles/security-hygiene';
import { FormResilienceProfile } from './profiles/form-resilience';

interface ExecutableProfile {
  execute(page: Page, url: string, context?: ProfileContext): Promise<ProfileResult>;
}

const BROWSER_BASED_PROFILES = new Set([
  'js-disabled',
  'reduced-motion',
  'offline',
  'network-resilience',
  'form-resilience',
  'browser-dark-mode',
  'browser-forced-colors',
  'browser-zoom-reflow',
  'browser-privacy-strict',
]);

const VISUAL_DIFF_APPARITIONS = new Set([
  'image-failure',
  'font-failure',
  'js-disabled',
  'reduced-motion',
  'offline',
  'network-resilience',
  'browser-firefox',
  'browser-webkit',
  'browser-edge',
  'browser-dark-mode',
  'browser-forced-colors',
]);

/** Profiles that manage their own BrowserContext and accept a Browser instance. */
export interface BrowserExecutableProfile {
  execute(
    browser: Browser,
    url: string,
    context?: ProfileContext,
    screenshotManager?: ScreenshotManager
  ): Promise<ProfileResult>;
}

export class HauntViewEngine {
  private profileManager: ProfileManager;
  private browserPool: BrowserPool;
  private classifier: FindingClassifier;
  private screenshotManager: ScreenshotManager;
  private screenshotDir: string = '.hauntview/screenshots';
  private browsers: Map<string, Browser> = new Map();
  private browserLaunchPromises: Map<string, Promise<Browser>> = new Map();

  constructor() {
    this.profileManager = new ProfileManager();
    this.browserPool = new BrowserPool({
      maxBrowsers: 6,
      maxPagesPerBrowser: 10,
      idleTimeout: 30000,
    });
    this.classifier = new FindingClassifier();
    this.screenshotManager = new ScreenshotManager(this.screenshotDir);
  }

  /**
   * Thread-safe browser launcher/acquirer to avoid race conditions during concurrent runs
   */
  private async getOrLaunchBrowser(browserType: string): Promise<Browser> {
    const existing = this.browsers.get(browserType);
    if (existing && existing.isConnected()) {
      return existing;
    }

    if (this.browserLaunchPromises.has(browserType)) {
      return this.browserLaunchPromises.get(browserType)!;
    }

    const launchPromise = (async () => {
      let launchedBrowser: Browser;
      if (browserType === 'firefox') {
        try {
          launchedBrowser = await firefox.launch({ headless: true });
        } catch {
          const options = await getChromiumLaunchOptions();
          launchedBrowser = await chromium.launch({
            headless: true,
            executablePath: options.executablePath,
            args: options.args,
          });
        }
      } else if (browserType === 'webkit') {
        try {
          launchedBrowser = await webkit.launch({ headless: true });
        } catch {
          const options = await getChromiumLaunchOptions();
          launchedBrowser = await chromium.launch({
            headless: true,
            executablePath: options.executablePath,
            args: options.args,
          });
        }
      } else if (browserType === 'msedge') {
        try {
          launchedBrowser = await chromium.launch({
            channel: 'msedge',
            headless: true,
          });
        } catch {
          console.warn(
            '[engine] Microsoft Edge native channel not available. Falling back to Chromium for Edge profile.'
          );
          const options = await getChromiumLaunchOptions();
          launchedBrowser = await chromium.launch({
            headless: true,
            executablePath: options.executablePath,
            args: options.args,
          });
        }
      } else {
        const options = await getChromiumLaunchOptions();
        launchedBrowser = await chromium.launch({
          headless: true,
          executablePath: options.executablePath,
          args: options.args,
        });
      }

      this.browsers.set(browserType, launchedBrowser);
      this.browserPool.registerBrowser(browserType, launchedBrowser);
      return launchedBrowser;
    })().finally(() => {
      this.browserLaunchPromises.delete(browserType);
    });

    this.browserLaunchPromises.set(browserType, launchPromise);
    return launchPromise;
  }

  /**
   * Initialize the engine
   */
  async initialize(): Promise<void> {
    await this.screenshotManager.initialize();
  }

  /**
   * Execute test suite
   */
  async executeTests(options: TestExecutionOptions): Promise<TestReport> {
    const reportId = `hauntview-${Date.now()}`;
    const startTime = Date.now();

    // Ensure screenshot directory is ready
    await this.screenshotManager.initialize();

    // Determine which profiles to run
    const executionOrder = this.profileManager.resolveProfileIds(options.profiles);

    // Resolve concurrency settings & apply hosted guards
    const resolved = resolveConcurrency(options);
    if (resolved.downgradedDueToHosted) {
      console.warn(
        '[engine] Hosted environment detected (Render / HAUNT_HOSTED); concurrency was requested but downgraded to sequential to protect host resources.'
      );
    }

    const profileResults: ProfileResult[] = [];
    const totalProfiles = executionOrder.length;
    let completedProfiles = 0;

    if (!resolved.concurrency || resolved.concurrencyAmount <= 1) {
      // Sequential execution (original path)
      for (const profile of executionOrder) {
        if (options.signal?.aborted) {
          break;
        }
        options.onProgress?.({
          completed: completedProfiles,
          total: totalProfiles,
          profileId: profile.id,
          profileName: profile.name,
          status: 'start',
        });
        try {
          const context = this.profileManager.createExecutionContext(profile.id);
          if (!context) continue;

          const result = await this.executeProfileWithGuards(profile.id, options.url, context, {
            timeoutMs: options.timeout ?? profile.timeout ?? 30000,
            retries: options.retries ?? 0,
            retryDelayMs: options.retryDelayMs ?? 250,
            signal: options.signal,
          });
          profileResults.push(result);

          // Classify findings
          for (const finding of result.findings) {
            const classified = await this.classifier.classify(finding);
            finding.canonicalHash = classified.canonical.canonicalHash;
            finding.isClassified = true;
          }

          this.profileManager.recordExecution(profile.id, result.duration);
          completedProfiles++;
          options.onProgress?.({
            completed: completedProfiles,
            total: totalProfiles,
            profileId: profile.id,
            profileName: profile.name,
            durationMs: result.duration,
            status: result.success ? 'done' : 'fail',
            findingsCount: result.findings.length,
          });
        } catch (error) {
          console.error(`Error executing profile ${profile.id}:`, error);
          completedProfiles++;
          options.onProgress?.({
            completed: completedProfiles,
            total: totalProfiles,
            profileId: profile.id,
            profileName: profile.name,
            durationMs: 0,
            status: 'fail',
            findingsCount: 0,
            error: error instanceof Error ? error.message : String(error),
          });
          profileResults.push(this.buildFailedProfileResult(profile.id, profile.name, error));
        }
      }
    } else {
      // Concurrent execution with bounded pool and deterministic result ordering
      const tasks = executionOrder.map((profile) => async () => {
        if (options.signal?.aborted) {
          const abortErr = new Error('Execution aborted');
          abortErr.name = 'AbortError';
          throw abortErr;
        }
        options.onProgress?.({
          completed: completedProfiles,
          total: totalProfiles,
          profileId: profile.id,
          profileName: profile.name,
          status: 'start',
        });

        const context = this.profileManager.createExecutionContext(profile.id);
        if (!context) return null;

        const result = await this.executeProfileWithGuards(profile.id, options.url, context, {
          timeoutMs: options.timeout ?? profile.timeout ?? 30000,
          retries: options.retries ?? 0,
          retryDelayMs: options.retryDelayMs ?? 250,
          signal: options.signal,
        });

        for (const finding of result.findings) {
          const classified = await this.classifier.classify(finding);
          finding.canonicalHash = classified.canonical.canonicalHash;
          finding.isClassified = true;
        }

        this.profileManager.recordExecution(profile.id, result.duration);
        completedProfiles++;
        options.onProgress?.({
          completed: completedProfiles,
          total: totalProfiles,
          profileId: profile.id,
          profileName: profile.name,
          durationMs: result.duration,
          status: result.success ? 'done' : 'fail',
          findingsCount: result.findings.length,
        });
        return result;
      });

      const rawResults = await executeWithConcurrency(tasks, resolved.concurrencyAmount, {
        onFailure: (index, error) => {
          const profile = executionOrder[index];
          console.error(`Error executing profile ${profile.id}:`, error);
          completedProfiles++;
          options.onProgress?.({
            completed: completedProfiles,
            total: totalProfiles,
            profileId: profile.id,
            profileName: profile.name,
            durationMs: 0,
            status: 'fail',
            findingsCount: 0,
            error: error instanceof Error ? error.message : String(error),
          });
          return this.buildFailedProfileResult(profile.id, profile.name, error);
        },
      });

      for (const res of rawResults) {
        if (res) {
          profileResults.push(res);
        }
      }
    }

    if (options.computeVisualDiffs !== false) {
      await this.attachVisualDiffs(profileResults);
    }

    const endTime = Date.now();

    // Aggregate results
    const testReport = this.aggregateResults(
      reportId,
      options.url,
      startTime,
      endTime,
      profileResults,
      options.suppressions
    );

    return testReport;
  }

  private buildFailedProfileResult(
    profileId: string,
    profileName: string,
    error: unknown
  ): ProfileResult {
    const now = Date.now();
    return {
      profileId,
      profileName,
      success: false,
      startTime: now,
      endTime: now,
      duration: 0,
      findings: [],
      screenshots: [],
      error: {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      },
      metadata: {
        browserEngine: 'playwright',
        browserVersion: 'unknown',
        nodeVersion: process.version,
      },
    };
  }

  private async runWithTimeoutAndAbort(
    profileId: string,
    url: string,
    context: ProfileContext,
    timeoutMs: number,
    signal?: AbortSignal
  ): Promise<ProfileResult> {
    if (signal?.aborted) {
      const abortErr = new Error('Execution aborted');
      abortErr.name = 'AbortError';
      throw abortErr;
    }

    let timeoutHandle: NodeJS.Timeout | undefined;
    let onAbort: (() => void) | undefined;

    const guards: Promise<never>[] = [
      new Promise<never>((_, reject) => {
        timeoutHandle = setTimeout(() => {
          reject(new Error(`Profile ${profileId} timed out after ${timeoutMs}ms`));
        }, timeoutMs);
      }),
    ];

    if (signal) {
      guards.push(
        new Promise<never>((_, reject) => {
          onAbort = () => {
            const abortErr = new Error('Execution aborted');
            abortErr.name = 'AbortError';
            reject(abortErr);
          };
          signal.addEventListener('abort', onAbort, { once: true });
        })
      );
    }

    try {
      return await Promise.race([this.executeProfile(profileId, url, context), ...guards]);
    } finally {
      if (timeoutHandle !== undefined) {
        clearTimeout(timeoutHandle);
      }
      if (signal && onAbort) {
        signal.removeEventListener('abort', onAbort);
      }
    }
  }

  private async waitRetryDelay(ms: number, signal?: AbortSignal): Promise<void> {
    if (ms <= 0) return;
    if (signal?.aborted) {
      const abortErr = new Error('Execution aborted');
      abortErr.name = 'AbortError';
      throw abortErr;
    }

    await new Promise<void>((resolve, reject) => {
      const cleanup = () => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', onAbort);
      };
      const onAbort = () => {
        cleanup();
        const abortErr = new Error('Execution aborted');
        abortErr.name = 'AbortError';
        reject(abortErr);
      };
      const timer = setTimeout(() => {
        cleanup();
        resolve();
      }, ms);
      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }

  private async executeProfileWithGuards(
    profileId: string,
    url: string,
    context: ProfileContext,
    guardOptions: {
      timeoutMs?: number;
      retries?: number;
      retryDelayMs?: number;
      signal?: AbortSignal;
    }
  ): Promise<ProfileResult> {
    const maxRetries = Math.max(0, guardOptions.retries ?? 0);
    const timeoutMs = Math.max(1, guardOptions.timeoutMs ?? 30000);
    const retryDelayMs = guardOptions.retryDelayMs ?? 250;

    let lastError: unknown;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      if (guardOptions.signal?.aborted) {
        const abortErr = new Error('Execution aborted');
        abortErr.name = 'AbortError';
        throw abortErr;
      }

      try {
        return await this.runWithTimeoutAndAbort(
          profileId,
          url,
          context,
          timeoutMs,
          guardOptions.signal
        );
      } catch (error) {
        lastError = error;
        if (
          guardOptions.signal?.aborted ||
          (error instanceof Error && error.name === 'AbortError')
        ) {
          throw error;
        }
        if (attempt < maxRetries) {
          await this.waitRetryDelay(retryDelayMs, guardOptions.signal);
        }
      }
    }

    throw lastError;
  }

  /**
   * Execute a single profile
   */
  private async executeProfile(
    profileId: string,
    url: string,
    context: ProfileContext
  ): Promise<ProfileResult> {
    let browserType = 'chromium';
    if (profileId === 'browser-webkit' || profileId === 'browser-mobile-safari') {
      browserType = 'webkit';
    } else if (profileId === 'browser-firefox') {
      browserType = 'firefox';
    } else if (profileId === 'browser-edge') {
      browserType = 'msedge';
    }

    const browser = await this.getOrLaunchBrowser(browserType);

    if (BROWSER_BASED_PROFILES.has(profileId)) {
      if (profileId === 'js-disabled') {
        return new JsDisabledProfile(profileId, 'JS Disabled').execute(
          browser,
          url,
          context,
          this.screenshotManager
        );
      }
      if (profileId === 'reduced-motion') {
        return new ReducedMotionProfile(profileId, 'Reduced Motion').execute(
          browser,
          url,
          context,
          this.screenshotManager
        );
      }
      if (profileId === 'offline') {
        return new OfflineProfile(profileId, 'Offline').execute(
          browser,
          url,
          context,
          this.screenshotManager
        );
      }
      if (profileId === 'network-resilience') {
        return new NetworkResilienceProfile(profileId, 'Network Resilience').execute(
          browser,
          url,
          context,
          this.screenshotManager
        );
      }
      if (profileId === 'browser-dark-mode') {
        return new BrowserDarkModeProfile(profileId, 'Browser - Dark Mode').execute(
          browser,
          url,
          context,
          this.screenshotManager
        );
      }
      if (profileId === 'browser-forced-colors') {
        return new BrowserForcedColorsProfile(profileId, 'Browser - Forced Colors').execute(
          browser,
          url,
          context,
          this.screenshotManager
        );
      }
      if (profileId === 'browser-zoom-reflow') {
        return new BrowserZoomReflowProfile(profileId, 'Browser - 200% Zoom & Reflow').execute(
          browser,
          url,
          context,
          this.screenshotManager
        );
      }
      if (profileId === 'browser-privacy-strict') {
        return new BrowserPrivacyStrictProfile(profileId, 'Browser - Strict Privacy').execute(
          browser,
          url,
          context,
          this.screenshotManager
        );
      }
      return new FormResilienceProfile(profileId, 'Form Resilience').execute(
        browser,
        url,
        context,
        this.screenshotManager
      );
    }

    const page = await this.browserPool.acquirePage(browserType, context, browser);

    try {
      let profile: ExecutableProfile;

      // Device profiles
      if (
        profileId === 'mobile-iphone15' ||
        profileId === 'mobile-android' ||
        profileId === 'mobile'
      ) {
        profile = new MobileProfile(profileId, 'Mobile');
      } else if (profileId === 'tablet-ipad' || profileId === 'tablet') {
        profile = new TabletProfile(profileId, 'Tablet');
      } else if (profileId === 'desktop-4k') {
        profile = new Desktop4KProfile(profileId, 'Desktop - 4K');
      } else if (profileId === 'desktop-1080p' || profileId === 'desktop') {
        profile = new DesktopProfile(profileId, 'Desktop');

        // Console errors profile
      } else if (profileId === 'console-errors') {
        profile = new ConsoleErrorsProfile(profileId, 'Console Errors');

        // Performance profile
      } else if (profileId === 'performance') {
        profile = new PerformanceProfile(profileId, 'Performance');

        // Accessibility profiles
      } else if (profileId === 'a11y-screenreader') {
        profile = new AccessibilityScreenReaderProfile(profileId, 'Accessibility - Screen Reader');
      } else if (profileId === 'a11y-keyboard') {
        profile = new AccessibilityKeyboardProfile(profileId, 'Accessibility - Keyboard');
      } else if (profileId === 'a11y-visual') {
        profile = new AccessibilityVisualProfile(profileId, 'Accessibility - Visual');
      } else if (profileId === 'a11y-cognitive') {
        profile = new AccessibilityCognitiveProfile(profileId, 'Accessibility - Cognitive');

        // Internationalization profiles
      } else if (profileId === 'i18n-rtl') {
        profile = new I18nRTLProfile(profileId, 'I18N - RTL (Arabic)');
      } else if (profileId === 'i18n-cjk') {
        profile = new I18nCJKProfile(profileId, 'I18N - CJK (Japanese)');
      } else if (profileId === 'i18n-mixed') {
        profile = new I18nMixedProfile(profileId, 'I18N - Mixed Scripts');

        // Browser compatibility profiles
      } else if (profileId === 'browser-firefox') {
        profile = new BrowserFirefoxProfile(profileId, 'Browser - Firefox');
      } else if (profileId === 'browser-edge') {
        profile = new BrowserEdgeProfile(profileId, 'Browser - Edge');
      } else if (profileId === 'browser-legacy') {
        profile = new BrowserLegacyProfile(profileId, 'Browser - Legacy');
      } else if (profileId === 'browser-webkit') {
        profile = new BrowserWebKitProfile(profileId, 'Browser - WebKit');
      } else if (profileId === 'browser-mobile-safari') {
        profile = new BrowserMobileSafariProfile(profileId, 'Browser - Mobile Safari');
      } else if (profileId === 'browser-print') {
        profile = new BrowserPrintProfile(profileId, 'Browser - Print Media');
      } else if (profileId.startsWith('browser-')) {
        profile = new ConsoleErrorsProfile(profileId, `Browser - ${profileId}`);

        // Canonical rites — Page-based
      } else if (profileId === 'image-failure') {
        profile = new ImageFailureProfile(profileId, 'Image Failure');
      } else if (profileId === 'font-failure') {
        profile = new FontFailureProfile(profileId, 'Font Failure');
      } else if (profileId === 'broken-links') {
        profile = new BrokenLinksProfile(profileId, 'Broken Links');
      } else if (profileId === 'security-hygiene') {
        profile = new SecurityHygieneProfile(profileId, 'Security Hygiene');
      } else {
        // Default fallback
        profile = new ConsoleErrorsProfile(profileId, profileId);
      }

      const result = await profile.execute(page, url, context);

      // Capture actual apparition screenshot plate
      try {
        const screenshotMeta = await this.screenshotManager.captureScreenshot(
          page,
          profileId,
          url,
          context.viewport,
          { fullPage: false }
        );
        result.screenshots = [screenshotMeta];

        // Attach visual evidence to findings
        for (const finding of result.findings) {
          if (!finding.details) finding.details = {};
          finding.details.screenshot = screenshotMeta.fileName;
          if (!Array.isArray(finding.evidence)) {
            finding.evidence = [];
          }
          finding.evidence.push({ kind: 'screenshot', captureId: screenshotMeta.fileName });
          const canonical = finding.details.canonicalFinding as
            { evidence?: unknown[] } | undefined;
          if (canonical && Array.isArray(canonical.evidence)) {
            canonical.evidence.push({
              kind: 'screenshot',
              captureId: screenshotMeta.fileName,
            });
          }
        }
      } catch (screenshotErr) {
        console.warn(`Could not capture screenshot for profile ${profileId}:`, screenshotErr);
      }

      return result;
    } finally {
      this.browserPool.releasePage(page);
    }
  }

  /**
   * Compute baseline-vs-apparition pixel diffs when both baseline and apparition PNG plates exist on disk.
   */
  private async attachVisualDiffs(profileResults: ProfileResult[]): Promise<void> {
    const baselineResult = profileResults.find(
      (r) =>
        (r.profileId === 'desktop' || r.profileId === 'desktop-1080p') &&
        r.screenshots.length > 0 &&
        Boolean(r.screenshots[0]?.fileName)
    );
    const baselineFileName = baselineResult?.screenshots[0]?.fileName;
    if (!baselineFileName) return;

    const baseDir = path.resolve(this.screenshotDir);
    const baselinePath = path.resolve(baseDir, baselineFileName);
    if (!baselinePath.startsWith(`${baseDir}${path.sep}`) || !fs.existsSync(baselinePath)) {
      return;
    }

    const diffsDir = path.join(baseDir, 'diffs');
    for (const result of profileResults) {
      if (!VISUAL_DIFF_APPARITIONS.has(result.profileId)) continue;
      const appFileName = result.screenshots[0]?.fileName;
      if (!appFileName) continue;

      const apparitionPath = path.resolve(baseDir, appFileName);
      if (!apparitionPath.startsWith(`${baseDir}${path.sep}`) || !fs.existsSync(apparitionPath)) {
        continue;
      }

      try {
        await fs.promises.mkdir(diffsDir, { recursive: true });
        const outputPath = path.join(diffsDir, `${result.profileId}-vs-baseline-${Date.now()}.png`);
        result.visualDiff = await computeDiff(baselinePath, apparitionPath, outputPath);
      } catch (err) {
        console.warn(`Could not compute visual diff for ${result.profileId}:`, err);
      }
    }
  }

  /**
   * Aggregate profile results into test report
   */
  private aggregateResults(
    reportId: string,
    url: string,
    startTime: number,
    endTime: number,
    profileResults: ProfileResult[],
    suppressions?: SuppressionRule[]
  ): TestReport {
    // Deduplicate findings
    const allFindings = profileResults.flatMap((r) => r.findings);
    const deduplicatedFindings = this.classifier.deduplicateFindings(allFindings);

    let activeFindings = deduplicatedFindings;
    let suppressedCount = 0;

    if (suppressions && suppressions.length > 0) {
      const suppressionResult = applySuppressions(deduplicatedFindings, suppressions);
      activeFindings = suppressionResult.active;
      suppressedCount = suppressionResult.suppressed.length;
    }

    // Calculate summary
    const findingsBySeverity = {
      error: activeFindings.filter((f) => f.severity === 'error').length,
      warning: activeFindings.filter((f) => f.severity === 'warning').length,
      info: activeFindings.filter((f) => f.severity === 'info').length,
    };

    const findingsByCategory = new Map<string, number>();
    for (const finding of activeFindings) {
      const category = finding.category || 'uncategorized';
      findingsByCategory.set(category, (findingsByCategory.get(category) || 0) + 1);
    }

    const resilience = calculateResilienceScore(profileResults, activeFindings);

    return {
      id: reportId,
      url,
      startTime,
      endTime,
      duration: endTime - startTime,
      profileResults,
      summary: {
        totalProfiles: profileResults.length,
        successfulProfiles: profileResults.filter((r) => r.success).length,
        failedProfiles: profileResults.filter((r) => !r.success).length,
        totalFindings: activeFindings.length,
        findingsBySeverity,
        findingsByCategory: Object.fromEntries(findingsByCategory),
        canonicalizedFindings: activeFindings.filter((f) => f.canonicalHash).length,
        resilienceScore: resilience.score,
        grade: resilience.grade,
        categoryScores: resilience.categoryScores,
        suppressedFindings: suppressedCount,
      },
    };
  }

  /**
   * Clean up resources
   */
  async cleanup(): Promise<void> {
    await this.browserPool.closeAll();

    for (const browser of this.browsers.values()) {
      await browser.close();
    }

    this.browsers.clear();
  }

  /**
   * Generate report from test results
   */
  async generateReport(report: TestReport, options: ReportGenerationOptions) {
    const generator = ReportFactory.createGenerator(options.format);
    return generator.generate(report, {
      format: options.format,
      includeScreenshots: options.includeScreenshots ?? true,
    });
  }

  /**
   * Get engine statistics
   */
  getStats() {
    return {
      browserPool: this.browserPool.getStats(),
      classifier: this.classifier.getStats(),
      screenshots: this.screenshotManager.getStats(),
      profiles: this.profileManager.getProfileCount(),
    };
  }
}
