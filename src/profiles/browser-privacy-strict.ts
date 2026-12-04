/**
 * Browser Compatibility: Strict Privacy Mode Profile
 * Simulates hardened privacy environments (Safari ITP / strict incognito / blocked cookies & storage)
 * where `localStorage` and `sessionStorage` throw SecurityError on access.
 */

import { Browser } from 'playwright';
import { ScreenshotManager } from '../core/screenshot-manager';
import { sanitizeUntrusted } from '../types/contracts';
import { buildProfileFinding, executionErrorEvidence } from '../types/finding-utils';
import { Finding, ProfileContext, ProfileResult, ScreenshotMetadata } from '../types';
import { navigateResilient } from './navigation';

interface PrivacyStrictAudit {
  textLength: number;
  storageBlockedActive: boolean;
}

export class BrowserPrivacyStrictProfile {
  private profileId: string;
  private profileName: string;

  constructor(
    profileId: string = 'browser-privacy-strict',
    profileName: string = 'Browser - Strict Privacy'
  ) {
    this.profileId = profileId;
    this.profileName = profileName;
  }

  async execute(
    browser: Browser,
    url: string,
    profileContext?: ProfileContext,
    screenshotManager?: ScreenshotManager
  ): Promise<ProfileResult> {
    const startTime = Date.now();
    const findings: Finding[] = [];
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    const viewport = profileContext?.viewport ?? {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      isMobile: false,
      hasTouch: false,
    };
    let screenshotMeta: ScreenshotMetadata | null = null;

    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      serviceWorkers: 'block',
    });

    if (typeof context.addInitScript === 'function') {
      await context.addInitScript(() => {
        const deny = (kind: string) => () => {
          throw new DOMException(`${kind} access denied by strict privacy policy`, 'SecurityError');
        };
        try {
          Object.defineProperty(window, 'localStorage', {
            configurable: true,
            get: deny('localStorage'),
          });
          Object.defineProperty(window, 'sessionStorage', {
            configurable: true,
            get: deny('sessionStorage'),
          });
        } catch {
          // Some environments prevent redefining storage getters
        }
      });
    }

    const page = await context.newPage();

    const onPageError = (err: Error) => {
      pageErrors.push(err.message || String(err));
    };
    const onConsole = (msg: { type: () => string; text: () => string }) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    };

    page.on('pageerror', onPageError);
    page.on('console', onConsole);

    try {
      await navigateResilient(page, url);

      if (screenshotManager) {
        try {
          screenshotMeta = await screenshotManager.captureScreenshot(
            page,
            this.profileId,
            url,
            viewport,
            { fullPage: false }
          );
        } catch (screenshotErr) {
          console.warn(`Could not capture screenshot for ${this.profileId}:`, screenshotErr);
        }
      }

      const audit = await page.evaluate<PrivacyStrictAudit>(() => {
        let storageBlockedActive = false;
        try {
          void window.localStorage;
        } catch {
          storageBlockedActive = true;
        }
        const textLength = (document.body?.innerText || '').trim().length;
        return { textLength, storageBlockedActive };
      });

      if (pageErrors.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-uncaught-storage-crash`,
            profileId: this.profileId,
            severity: 'error',
            category: 'resilience',
            message: `${pageErrors.length} uncaught runtime crash(es) when Web Storage is blocked (strict privacy / ITP)`,
            details: { pageErrors, storageBlockedActive: audit.storageBlockedActive },
            evidence: pageErrors.slice(0, 5).map((text) => ({
              kind: 'console' as const,
              level: 'error',
              text: sanitizeUntrusted(text),
            })),
          })
        );
      }

      if (audit.textLength < 20) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-blank-render`,
            profileId: this.profileId,
            severity: 'error',
            category: 'resilience',
            message: `Blank or minimal render (${audit.textLength} chars) when storage & service workers are blocked`,
            evidence: [
              {
                kind: 'dom',
                selector: 'body',
                snippet: sanitizeUntrusted(
                  `body.innerText length ${audit.textLength} (< 20 chars) under strict privacy mode`
                ),
              },
            ],
          })
        );
      }

      if (consoleErrors.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-console-errors`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'browser-compatibility',
            message: `${consoleErrors.length} console error(s) logged when Web Storage is unavailable`,
            evidence: consoleErrors.slice(0, 5).map((text) => ({
              kind: 'console' as const,
              level: 'error',
              text: sanitizeUntrusted(text),
            })),
          })
        );
      }
    } catch (error) {
      findings.push(
        buildProfileFinding({
          id: `${this.profileId}-execution-error`,
          profileId: this.profileId,
          severity: 'error',
          category: 'execution',
          message: `Strict privacy profile error: ${error instanceof Error ? error.message : String(error)}`,
          evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
        })
      );
    } finally {
      if (typeof page.off === 'function') {
        page.off('pageerror', onPageError);
        page.off('console', onConsole);
      }
      await context.close();
    }

    const endTime = Date.now();
    return {
      profileId: this.profileId,
      profileName: this.profileName,
      success: findings.filter((f) => f.severity === 'error').length === 0,
      startTime,
      endTime,
      duration: endTime - startTime,
      findings,
      screenshots: screenshotMeta ? [screenshotMeta] : [],
      metadata: {
        browserEngine: 'chromium',
        browserVersion: browser.version() || 'unknown',
        nodeVersion: process.version,
      },
    };
  }
}
