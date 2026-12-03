/**
 * Browser Compatibility: WebKit Profile (Safari / WebKit Engine)
 * Validates Safari/WebKit-specific CSS prefixes, viewport units (100vh vs 100dvh),
 * sticky positioning under overflow:hidden ancestors, and WebKit runtime console errors.
 */

import { Page } from 'playwright';
import { sanitizeUntrusted } from '../types/contracts';
import { buildProfileFinding, executionErrorEvidence } from '../types/finding-utils';
import { Finding, ProfileResult } from '../types';
import { navigateResilient } from './navigation';

interface WebKitDomAudit {
  missingWebkitBackdrop: boolean;
  missingWebkitUserSelect: boolean;
  unsafe100vhCount: number;
  brokenStickySelectors: string[];
}

export class BrowserWebKitProfile {
  private profileId: string;
  private profileName: string;

  constructor(profileId: string = 'browser-webkit', profileName: string = 'Browser - WebKit') {
    this.profileId = profileId;
    this.profileName = profileName;
  }

  /**
   * Execute WebKit / Safari compatibility testing profile
   */
  async execute(page: Page, url: string): Promise<ProfileResult> {
    const startTime = Date.now();
    const findings: Finding[] = [];
    const consoleErrors: string[] = [];

    const onConsole = (msg: { type: () => string; text: () => string }) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    };
    const onPageError = (err: Error) => {
      consoleErrors.push(err.message || String(err));
    };

    page.on('console', onConsole);
    if (typeof page.on === 'function') {
      page.on('pageerror', onPageError);
    }

    try {
      await navigateResilient(page, url);

      const audit = await page.evaluate<WebKitDomAudit>(() => {
        let hasBackdrop = false;
        let hasWebkitBackdrop = false;
        let hasUserSelect = false;
        let hasWebkitUserSelect = false;
        let unsafe100vhCount = 0;

        for (const sheet of Array.from(document.styleSheets)) {
          try {
            for (const rule of Array.from(sheet.cssRules || [])) {
              const cssText = rule.cssText || '';
              if (/(?:^|[^-])backdrop-filter\s*:/.test(cssText)) {
                hasBackdrop = true;
              }
              if (cssText.includes('-webkit-backdrop-filter')) {
                hasWebkitBackdrop = true;
              }
              if (/(?:^|[^-])user-select\s*:/.test(cssText)) {
                hasUserSelect = true;
              }
              if (cssText.includes('-webkit-user-select')) {
                hasWebkitUserSelect = true;
              }
              if (
                /\b100vh\b/i.test(cssText) &&
                !/\b100[ds]vh\b|-webkit-fill-available/i.test(cssText)
              ) {
                unsafe100vhCount++;
              }
            }
          } catch {
            // Cross-origin stylesheet access restriction
          }
        }

        const brokenStickySelectors: string[] = [];
        const allElements = Array.from(document.querySelectorAll('*'));
        for (const el of allElements) {
          const cs = window.getComputedStyle(el);
          if (cs.position === 'sticky') {
            let parent = el.parentElement;
            while (parent && parent !== document.documentElement) {
              const pcs = window.getComputedStyle(parent);
              if (pcs.overflow === 'hidden' || pcs.overflowY === 'hidden') {
                const tag = el.tagName.toLowerCase();
                const id = el.id ? `#${el.id}` : '';
                brokenStickySelectors.push(`${tag}${id}`);
                break;
              }
              parent = parent.parentElement;
            }
          }
          if (brokenStickySelectors.length >= 5) break;
        }

        return {
          missingWebkitBackdrop: hasBackdrop && !hasWebkitBackdrop,
          missingWebkitUserSelect: hasUserSelect && !hasWebkitUserSelect,
          unsafe100vhCount,
          brokenStickySelectors,
        };
      });

      if (audit.missingWebkitBackdrop) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-webkit-backdrop-filter`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'browser-compatibility',
            message:
              'Page uses backdrop-filter without -webkit-backdrop-filter fallback for Safari/WebKit',
            evidence: [
              {
                kind: 'dom',
                selector: 'style, link[rel="stylesheet"]',
                snippet: sanitizeUntrusted('backdrop-filter without -webkit-backdrop-filter'),
              },
            ],
          })
        );
      }

      if (audit.missingWebkitUserSelect) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-webkit-user-select`,
            profileId: this.profileId,
            severity: 'info',
            category: 'browser-compatibility',
            message:
              'Page uses user-select without -webkit-user-select prefix required by older Safari versions',
            evidence: [
              {
                kind: 'dom',
                selector: 'style, link[rel="stylesheet"]',
                snippet: sanitizeUntrusted('user-select without -webkit-user-select'),
              },
            ],
          })
        );
      }

      if (audit.unsafe100vhCount > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-unsafe-100vh`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'browser-compatibility',
            message: `${audit.unsafe100vhCount} CSS rule(s) use 100vh without 100dvh/100svh fallback (causes iOS Safari viewport overflow)`,
            details: { ruleCount: audit.unsafe100vhCount },
            evidence: [
              {
                kind: 'metric',
                name: 'unsafe100vhRules',
                value: audit.unsafe100vhCount,
                unit: 'rules',
              },
            ],
          })
        );
      }

      if (audit.brokenStickySelectors.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-sticky-overflow-hidden`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'browser-compatibility',
            message: `${audit.brokenStickySelectors.length} position:sticky element(s) sit inside an overflow:hidden ancestor, breaking sticky behavior in WebKit`,
            location: { selector: audit.brokenStickySelectors[0] },
            details: { selectors: audit.brokenStickySelectors },
            evidence: [
              {
                kind: 'dom',
                selector: audit.brokenStickySelectors[0],
                snippet: sanitizeUntrusted(
                  `sticky inside overflow:hidden (${audit.brokenStickySelectors.join(', ')})`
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
            severity: 'error',
            category: 'console-errors',
            message: `${consoleErrors.length} JavaScript console errors encountered in WebKit engine`,
            details: { errors: consoleErrors.slice(0, 5) },
            evidence: [
              {
                kind: 'console',
                level: 'error',
                text: sanitizeUntrusted(consoleErrors[0]),
              },
            ],
          })
        );
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      findings.push(
        buildProfileFinding({
          id: `${this.profileId}-execution-error`,
          profileId: this.profileId,
          severity: 'error',
          category: 'execution',
          message: `WebKit profile execution error: ${msg}`,
          evidence: executionErrorEvidence(msg),
        })
      );
    } finally {
      if (typeof page.off === 'function') {
        page.off('console', onConsole);
        page.off('pageerror', onPageError);
      }
    }

    const endTime = Date.now();
    const browserVersion = page.context().browser()?.version();

    return {
      profileId: this.profileId,
      profileName: this.profileName,
      success: findings.filter((f) => f.severity === 'error').length === 0,
      startTime,
      endTime,
      duration: endTime - startTime,
      findings,
      screenshots: [],
      metadata: {
        browserEngine: 'webkit',
        browserVersion: browserVersion || 'unknown',
        nodeVersion: process.version,
      },
    };
  }
}
