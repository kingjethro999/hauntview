/**
 * Browser Compatibility: Forced Colors Profile (Windows High Contrast Mode)
 * Emulates `forcedColors: 'active'` and checks for:
 * - Interactive controls whose custom focus/border relies on suppressed outlines without border fallback
 * - Inline SVGs using fixed colors instead of `currentColor`
 * - Box-shadow-only surface boundaries stripped in forced-colors mode
 * - Runtime console/page errors
 */

import { Browser } from 'playwright';
import { ScreenshotManager } from '../core/screenshot-manager';
import { sanitizeUntrusted } from '../types/contracts';
import { buildProfileFinding, executionErrorEvidence } from '../types/finding-utils';
import { Finding, ProfileContext, ProfileResult, ScreenshotMetadata } from '../types';
import { navigateResilient } from './navigation';

interface ForcedColorsAudit {
  forcedColorsMatched: boolean;
  missingOutlineControls: string[];
  hardcodedSvgSelectors: string[];
  boxShadowOnlyContainers: string[];
}

export class BrowserForcedColorsProfile {
  private profileId: string;
  private profileName: string;

  constructor(
    profileId: string = 'browser-forced-colors',
    profileName: string = 'Browser - Forced Colors'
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
      forcedColors: 'active',
      viewport: { width: viewport.width, height: viewport.height },
    });
    const page = await context.newPage();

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

      const audit = await page.evaluate<ForcedColorsAudit>(() => {
        const describeEl = (el: Element): string => {
          const tag = el.tagName.toLowerCase();
          const id = el.id ? `#${el.id}` : '';
          return `${tag}${id}`;
        };

        const forcedColorsMatched = window.matchMedia('(forced-colors: active)').matches;

        const missingOutlineControls: string[] = [];
        const controls = Array.from(
          document.querySelectorAll('a, button, input, select, textarea, [role="button"]')
        );
        for (const el of controls) {
          if (missingOutlineControls.length >= 6) break;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;

          const cs = window.getComputedStyle(el);
          const outlineSuppressed = cs.outlineStyle === 'none';
          const borderWidth =
            parseFloat(cs.borderTopWidth || '0') +
            parseFloat(cs.borderRightWidth || '0') +
            parseFloat(cs.borderBottomWidth || '0') +
            parseFloat(cs.borderLeftWidth || '0');
          if (outlineSuppressed && borderWidth === 0) {
            missingOutlineControls.push(describeEl(el));
          }
        }

        const hardcodedSvgSelectors: string[] = [];
        for (const svg of Array.from(document.querySelectorAll('svg'))) {
          if (hardcodedSvgSelectors.length >= 6) break;
          const shapes = Array.from(svg.querySelectorAll('path, circle, rect, polygon, line'));
          const usesHardcoded = [svg, ...shapes].some((node) => {
            const fill = (node.getAttribute('fill') || '').trim().toLowerCase();
            const stroke = (node.getAttribute('stroke') || '').trim().toLowerCase();
            const badFill =
              fill !== '' && fill !== 'none' && fill !== 'currentcolor' && !fill.startsWith('url(');
            const badStroke =
              stroke !== '' &&
              stroke !== 'none' &&
              stroke !== 'currentcolor' &&
              !stroke.startsWith('url(');
            return badFill || badStroke;
          });
          if (usesHardcoded) {
            hardcodedSvgSelectors.push(describeEl(svg));
          }
        }

        const boxShadowOnlyContainers: string[] = [];
        for (const el of Array.from(
          document.querySelectorAll('div, section, article, aside, nav')
        )) {
          if (boxShadowOnlyContainers.length >= 5) break;
          const rect = el.getBoundingClientRect();
          if (rect.width < 40 || rect.height < 40) continue;
          const cs = window.getComputedStyle(el);
          const hasShadow = cs.boxShadow && cs.boxShadow !== 'none';
          const borderWidth = parseFloat(cs.borderTopWidth || '0');
          if (hasShadow && borderWidth === 0) {
            boxShadowOnlyContainers.push(describeEl(el));
          }
        }

        return {
          forcedColorsMatched,
          missingOutlineControls,
          hardcodedSvgSelectors,
          boxShadowOnlyContainers,
        };
      });

      if (audit.missingOutlineControls.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-outline-suppressed`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'accessibility',
            message: `${audit.missingOutlineControls.length} control(s) suppress outlines with zero border in forced-colors mode`,
            location: { selector: audit.missingOutlineControls[0] },
            details: { controls: audit.missingOutlineControls },
            evidence: audit.missingOutlineControls.slice(0, 5).map((selector) => ({
              kind: 'dom' as const,
              selector,
              snippet: sanitizeUntrusted(
                `${selector}: outline-style: none with 0px border disappears in High Contrast`
              ),
            })),
          })
        );
      }

      if (audit.hardcodedSvgSelectors.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-hardcoded-svg`,
            profileId: this.profileId,
            severity: 'info',
            category: 'browser-compatibility',
            message: `${audit.hardcodedSvgSelectors.length} inline <svg> element(s) use hardcoded fill/stroke instead of currentColor`,
            location: { selector: audit.hardcodedSvgSelectors[0] },
            evidence: audit.hardcodedSvgSelectors.slice(0, 5).map((selector) => ({
              kind: 'dom' as const,
              selector,
              snippet: sanitizeUntrusted(`${selector}: hardcoded SVG fill/stroke`),
            })),
          })
        );
      }

      if (audit.boxShadowOnlyContainers.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-box-shadow-boundaries`,
            profileId: this.profileId,
            severity: 'info',
            category: 'browser-compatibility',
            message: `${audit.boxShadowOnlyContainers.length} container(s) rely solely on box-shadow without a transparent/solid border`,
            location: { selector: audit.boxShadowOnlyContainers[0] },
            evidence: audit.boxShadowOnlyContainers.slice(0, 5).map((selector) => ({
              kind: 'dom' as const,
              selector,
              snippet: sanitizeUntrusted(
                `${selector}: add 1px solid transparent border for High Contrast`
              ),
            })),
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
            message: `${consoleErrors.length} runtime error(s) in forced-colors mode`,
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
          message: `Forced colors profile error: ${error instanceof Error ? error.message : String(error)}`,
          evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
        })
      );
    } finally {
      if (typeof page.off === 'function') {
        page.off('console', onConsole);
        page.off('pageerror', onPageError);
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
