/**
 * Browser Compatibility: Mobile Safari (iOS WebKit Engine)
 * Audits iOS Safari-specific layout and UX pitfalls:
 * - <input>/<select>/<textarea> with font-size < 16px (triggers forced pinch-zoom)
 * - 100vh usage without 100dvh / 100svh / -webkit-fill-available
 * - Fixed bottom bars missing safe-area-inset-bottom padding
 * - Horizontal viewport overflow
 * - WebKit runtime console/page errors
 */

import { Page } from 'playwright';
import { sanitizeUntrusted } from '../types/contracts';
import { buildProfileFinding, executionErrorEvidence } from '../types/finding-utils';
import { Finding, ProfileResult } from '../types';
import { navigateResilient } from './navigation';

interface MobileSafariDomAudit {
  smallFontInputs: Array<{ selector: string; fontSize: number }>;
  unsafe100vhCount: number;
  fixedBottomNoSafeArea: string[];
  horizontalOverflowPx: number;
}

export class BrowserMobileSafariProfile {
  private profileId: string;
  private profileName: string;

  constructor(
    profileId: string = 'browser-mobile-safari',
    profileName: string = 'Browser - Mobile Safari'
  ) {
    this.profileId = profileId;
    this.profileName = profileName;
  }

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

      const audit = await page.evaluate<MobileSafariDomAudit>(() => {
        const smallFontInputs: Array<{ selector: string; fontSize: number }> = [];
        const inputs = Array.from(document.querySelectorAll('input, select, textarea'));
        for (const el of inputs) {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) continue;
          const fontSize = parseFloat(window.getComputedStyle(el).fontSize || '16');
          if (Number.isFinite(fontSize) && fontSize < 16) {
            const tag = el.tagName.toLowerCase();
            const id = el.id ? `#${el.id}` : '';
            const name = el.getAttribute('name') ? `[name="${el.getAttribute('name')}"]` : '';
            smallFontInputs.push({
              selector: `${tag}${id}${name}`,
              fontSize: Math.round(fontSize * 10) / 10,
            });
            if (smallFontInputs.length >= 10) break;
          }
        }

        let unsafe100vhCount = 0;
        let hasSafeAreaRule = false;
        for (const sheet of Array.from(document.styleSheets)) {
          try {
            for (const rule of Array.from(sheet.cssRules || [])) {
              const cssText = rule.cssText || '';
              if (
                /\b100vh\b/i.test(cssText) &&
                !/\b100[ds]vh\b|-webkit-fill-available/i.test(cssText)
              ) {
                unsafe100vhCount++;
              }
              if (/safe-area-inset-bottom/i.test(cssText)) {
                hasSafeAreaRule = true;
              }
            }
          } catch {
            // Cross-origin stylesheet access restriction
          }
        }

        const fixedBottomNoSafeArea: string[] = [];
        if (!hasSafeAreaRule) {
          for (const el of Array.from(document.querySelectorAll('*'))) {
            const cs = window.getComputedStyle(el);
            if (cs.position === 'fixed') {
              const rect = el.getBoundingClientRect();
              if (rect.height > 0 && rect.bottom >= window.innerHeight - 4) {
                const tag = el.tagName.toLowerCase();
                const id = el.id ? `#${el.id}` : '';
                fixedBottomNoSafeArea.push(`${tag}${id}`);
                if (fixedBottomNoSafeArea.length >= 5) break;
              }
            }
          }
        }

        const horizontalOverflowPx = Math.max(
          0,
          Math.round(document.documentElement.scrollWidth - document.documentElement.clientWidth)
        );

        return {
          smallFontInputs,
          unsafe100vhCount,
          fixedBottomNoSafeArea,
          horizontalOverflowPx,
        };
      });

      if (audit.smallFontInputs.length > 0) {
        const minFont = Math.min(...audit.smallFontInputs.map((i) => i.fontSize));
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-ios-input-zoom`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'browser-compatibility',
            message: `${audit.smallFontInputs.length} form field(s) have font-size < 16px (min ${minFont}px), causing forced iOS Safari zoom on focus`,
            location: { selector: audit.smallFontInputs[0].selector },
            details: { smallFontInputs: audit.smallFontInputs },
            evidence: audit.smallFontInputs.slice(0, 5).map((item) => ({
              kind: 'dom' as const,
              selector: item.selector,
              snippet: sanitizeUntrusted(
                `font-size: ${item.fontSize}px (< 16px triggers iOS zoom)`
              ),
            })),
          })
        );
      }

      if (audit.unsafe100vhCount > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-unsafe-100vh`,
            profileId: this.profileId,
            severity: 'info',
            category: 'browser-compatibility',
            message: `${audit.unsafe100vhCount} stylesheet rule(s) use 100vh without 100dvh/100svh fallback on Mobile Safari`,
            evidence: [
              {
                kind: 'metric',
                name: 'unsafe100vhRules',
                value: audit.unsafe100vhCount,
                unit: 'rules',
                threshold: 0,
              },
            ],
          })
        );
      }

      if (audit.fixedBottomNoSafeArea.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-safe-area-bottom`,
            profileId: this.profileId,
            severity: 'info',
            category: 'browser-compatibility',
            message: `${audit.fixedBottomNoSafeArea.length} fixed bottom element(s) lack safe-area-inset-bottom clearance for notched iPhones`,
            location: { selector: audit.fixedBottomNoSafeArea[0] },
            evidence: [
              {
                kind: 'dom',
                selector: audit.fixedBottomNoSafeArea[0],
                snippet: sanitizeUntrusted(
                  `Fixed bottom elements without env(safe-area-inset-bottom): ${audit.fixedBottomNoSafeArea.join(', ')}`
                ),
              },
            ],
          })
        );
      }

      if (audit.horizontalOverflowPx > 2) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-horizontal-overflow`,
            profileId: this.profileId,
            severity: audit.horizontalOverflowPx > 40 ? 'error' : 'warning',
            category: 'layout',
            message: `Mobile Safari horizontal overflow of ${audit.horizontalOverflowPx}px detected`,
            evidence: [
              {
                kind: 'metric',
                name: 'horizontalOverflowPx',
                value: audit.horizontalOverflowPx,
                unit: 'px',
                threshold: 2,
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
            category: 'browser-compatibility',
            message: `${consoleErrors.length} runtime error(s) in Mobile Safari / WebKit`,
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
          message: `Mobile Safari compatibility test error: ${error instanceof Error ? error.message : String(error)}`,
          evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
        })
      );
    } finally {
      if (typeof page.off === 'function') {
        page.off('console', onConsole);
        page.off('pageerror', onPageError);
      }
    }

    const endTime = Date.now();
    const browserVersion = page.context().browser()?.version() ?? 'unknown';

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
        browserVersion,
        nodeVersion: process.version,
      },
    };
  }
}
