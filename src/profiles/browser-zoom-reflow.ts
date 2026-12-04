/**
 * Browser Compatibility: Zoom & Reflow Profile (WCAG 1.4.4 / 1.4.10)
 * Evaluates 320px CSS viewport reflow and 200% root text scaling for:
 * - Horizontal scrolling at 320px reflow width
 * - Clipped off-screen interactive controls
 * - Truncated text inside overflow:hidden containers after 200% font scaling
 * - Post-zoom horizontal overflow
 */

import { Browser } from 'playwright';
import { ScreenshotManager } from '../core/screenshot-manager';
import { sanitizeUntrusted } from '../types/contracts';
import { buildProfileFinding, executionErrorEvidence } from '../types/finding-utils';
import { Finding, ProfileContext, ProfileResult, ScreenshotMetadata } from '../types';
import { navigateResilient } from './navigation';

interface ZoomReflowAudit {
  reflowOverflowPx: number;
  offscreenControls: string[];
  clippedTextContainersAfterZoom: string[];
  zoomOverflowPx: number;
}

export class BrowserZoomReflowProfile {
  private profileId: string;
  private profileName: string;

  constructor(
    profileId: string = 'browser-zoom-reflow',
    profileName: string = 'Browser - 200% Zoom & Reflow'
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
    const viewport = profileContext?.viewport ?? {
      width: 320,
      height: 640,
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: true,
    };
    let screenshotMeta: ScreenshotMetadata | null = null;

    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: viewport.deviceScaleFactor ?? 1,
    });
    const page = await context.newPage();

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

      const audit = await page.evaluate<ZoomReflowAudit>(() => {
        const describeEl = (el: Element): string => {
          const tag = el.tagName.toLowerCase();
          const id = el.id ? `#${el.id}` : '';
          return `${tag}${id}`;
        };

        const reflowOverflowPx = Math.max(
          0,
          Math.round(document.documentElement.scrollWidth - document.documentElement.clientWidth)
        );

        const offscreenControls: string[] = [];
        for (const el of Array.from(
          document.querySelectorAll('a, button, input, select, textarea, [role="button"]')
        )) {
          if (offscreenControls.length >= 6) break;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          if (rect.right > document.documentElement.clientWidth + 4 || rect.left < -4) {
            offscreenControls.push(describeEl(el));
          }
        }

        // Simulate 200% browser text zoom via root font-size multiplier
        const prevFontSize = document.documentElement.style.fontSize;
        document.documentElement.style.fontSize = '200%';

        const clippedTextContainersAfterZoom: string[] = [];
        for (const el of Array.from(
          document.querySelectorAll('p, div, span, a, button, h1, h2, h3, label, li')
        )) {
          if (clippedTextContainersAfterZoom.length >= 6) break;
          if ((el.textContent || '').trim().length < 5) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;

          const cs = window.getComputedStyle(el);
          if (
            (cs.overflow === 'hidden' || cs.overflowY === 'hidden' || cs.overflowX === 'hidden') &&
            (el.scrollHeight > el.clientHeight + 8 || el.scrollWidth > el.clientWidth + 8)
          ) {
            clippedTextContainersAfterZoom.push(describeEl(el));
          }
        }

        const zoomOverflowPx = Math.max(
          0,
          Math.round(document.documentElement.scrollWidth - document.documentElement.clientWidth)
        );
        document.documentElement.style.fontSize = prevFontSize;

        return {
          reflowOverflowPx,
          offscreenControls,
          clippedTextContainersAfterZoom,
          zoomOverflowPx,
        };
      });

      if (audit.reflowOverflowPx > 2) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-reflow-overflow`,
            profileId: this.profileId,
            severity: audit.reflowOverflowPx > 40 ? 'error' : 'warning',
            category: 'accessibility',
            message: `WCAG 1.4.10 Reflow failure: ${audit.reflowOverflowPx}px horizontal overflow at 320px width`,
            evidence: [
              {
                kind: 'metric',
                name: 'reflowHorizontalOverflowPx',
                value: audit.reflowOverflowPx,
                unit: 'px',
                threshold: 2,
              },
            ],
          })
        );
      }

      if (audit.offscreenControls.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-offscreen-controls`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'layout',
            message: `${audit.offscreenControls.length} interactive control(s) overflow outside the 320px viewport`,
            location: { selector: audit.offscreenControls[0] },
            evidence: audit.offscreenControls.slice(0, 5).map((selector) => ({
              kind: 'dom' as const,
              selector,
              snippet: sanitizeUntrusted(`${selector} clipped horizontally at 320px width`),
            })),
          })
        );
      }

      if (audit.clippedTextContainersAfterZoom.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-zoom-clipped-text`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'accessibility',
            message: `WCAG 1.4.4 Text Resize failure: ${audit.clippedTextContainersAfterZoom.length} container(s) clip text at 200% zoom`,
            location: { selector: audit.clippedTextContainersAfterZoom[0] },
            evidence: audit.clippedTextContainersAfterZoom.slice(0, 5).map((selector) => ({
              kind: 'dom' as const,
              selector,
              snippet: sanitizeUntrusted(
                `${selector}: text overflows overflow:hidden box when scaled to 200%`
              ),
            })),
          })
        );
      }

      if (audit.zoomOverflowPx > audit.reflowOverflowPx + 10) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-zoom-overflow`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'accessibility',
            message: `200% text scaling increased horizontal overflow to ${audit.zoomOverflowPx}px`,
            evidence: [
              {
                kind: 'metric',
                name: 'zoom200HorizontalOverflowPx',
                value: audit.zoomOverflowPx,
                unit: 'px',
                threshold: 10,
              },
            ],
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
          message: `Zoom & reflow profile error: ${error instanceof Error ? error.message : String(error)}`,
          evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
        })
      );
    } finally {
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
