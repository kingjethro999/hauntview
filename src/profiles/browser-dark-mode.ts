/**
 * Browser Compatibility: Dark Mode Profile (prefers-color-scheme: dark)
 * Checks color-scheme adaptation, low-contrast text under dark surfaces,
 * opaque/transparent raster images lacking light contrast, and runtime errors.
 */

import { Browser } from 'playwright';
import { ScreenshotManager } from '../core/screenshot-manager';
import { sanitizeUntrusted } from '../types/contracts';
import { buildProfileFinding, executionErrorEvidence } from '../types/finding-utils';
import { Finding, ProfileContext, ProfileResult, ScreenshotMetadata } from '../types';
import { navigateResilient } from './navigation';

interface DarkModeAudit {
  prefersDarkMatched: boolean;
  bodyBackground: string;
  bodyColor: string;
  bodyStaysPureWhite: boolean;
  lowContrastSamples: Array<{ selector: string; ratio: number; fg: string; bg: string }>;
  transparentImagesOnDarkBg: string[];
}

export class BrowserDarkModeProfile {
  private profileId: string;
  private profileName: string;

  constructor(
    profileId: string = 'browser-dark-mode',
    profileName: string = 'Browser - Dark Mode'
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
      colorScheme: 'dark',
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

      const audit = await page.evaluate<DarkModeAudit>(() => {
        const parseRgb = (raw: string): [number, number, number, number] | null => {
          const m = raw.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
          if (!m) return null;
          return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] !== undefined ? Number(m[4]) : 1];
        };

        const relativeLuminance = (r: number, g: number, b: number): number => {
          const toLinear = (v: number) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          };
          return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
        };

        const contrastRatio = (
          c1: [number, number, number, number],
          c2: [number, number, number, number]
        ): number => {
          const l1 = relativeLuminance(c1[0], c1[1], c1[2]);
          const l2 = relativeLuminance(c2[0], c2[1], c2[2]);
          const bright = Math.max(l1, l2);
          const dark = Math.min(l1, l2);
          return (bright + 0.05) / (dark + 0.05);
        };

        const findEffectiveBg = (el: Element): [number, number, number, number] => {
          let cur: Element | null = el;
          while (cur) {
            const bg = parseRgb(window.getComputedStyle(cur).backgroundColor);
            if (bg && bg[3] > 0.1) return bg;
            cur = cur.parentElement;
          }
          return [255, 255, 255, 1];
        };

        const prefersDarkMatched = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const bodyStyle = window.getComputedStyle(document.body || document.documentElement);
        const bodyBgRaw = bodyStyle.backgroundColor;
        const bodyColorRaw = bodyStyle.color;
        const bodyBg = parseRgb(bodyBgRaw);
        const bodyLum = bodyBg ? relativeLuminance(bodyBg[0], bodyBg[1], bodyBg[2]) : 1;
        const bodyStaysPureWhite =
          bodyBg !== null && bodyBg[0] >= 250 && bodyBg[1] >= 250 && bodyBg[2] >= 250;

        const lowContrastSamples: Array<{
          selector: string;
          ratio: number;
          fg: string;
          bg: string;
        }> = [];

        const textCandidates = Array.from(
          document.querySelectorAll('h1, h2, h3, p, a, button, label, span')
        );
        for (const el of textCandidates) {
          if (lowContrastSamples.length >= 6) break;
          if ((el.textContent || '').trim().length < 2) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;

          const cs = window.getComputedStyle(el);
          const fg = parseRgb(cs.color);
          const bg = findEffectiveBg(el);
          if (!fg) continue;

          const ratio = Math.round(contrastRatio(fg, bg) * 100) / 100;
          if (ratio < 3.0) {
            const tag = el.tagName.toLowerCase();
            const id = el.id ? `#${el.id}` : '';
            lowContrastSamples.push({
              selector: `${tag}${id}`,
              ratio,
              fg: cs.color,
              bg: `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`,
            });
          }
        }

        const transparentImagesOnDarkBg: string[] = [];
        if (bodyLum < 0.2) {
          for (const img of Array.from(document.querySelectorAll('img'))) {
            if (transparentImagesOnDarkBg.length >= 5) break;
            const src = (img.getAttribute('src') || '').toLowerCase();
            if (src.endsWith('.png') || src.endsWith('.svg')) {
              const cs = window.getComputedStyle(img);
              const bg = parseRgb(cs.backgroundColor);
              const isTransparent = !bg || bg[3] === 0;
              if (isTransparent) {
                transparentImagesOnDarkBg.push(src.slice(0, 120));
              }
            }
          }
        }

        return {
          prefersDarkMatched,
          bodyBackground: bodyBgRaw,
          bodyColor: bodyColorRaw,
          bodyStaysPureWhite,
          lowContrastSamples,
          transparentImagesOnDarkBg,
        };
      });

      if (audit.bodyStaysPureWhite) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-no-dark-adaptation`,
            profileId: this.profileId,
            severity: 'info',
            category: 'browser-compatibility',
            message:
              'Page background remains stark white (rgb(255,255,255)) under prefers-color-scheme: dark',
            details: {
              prefersDarkMatched: audit.prefersDarkMatched,
              bodyBackground: audit.bodyBackground,
              canonicalFinding: { confidence: 'observed' },
            },
            evidence: [
              {
                kind: 'metric',
                name: 'darkModePureWhiteBackground',
                value: 1,
                unit: 'boolean',
                threshold: 0,
              },
            ],
          })
        );
      }

      if (audit.lowContrastSamples.length > 0) {
        const minRatio = Math.min(...audit.lowContrastSamples.map((s) => s.ratio));
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-low-contrast`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'accessibility',
            message: `${audit.lowContrastSamples.length} text element(s) fall below 3.0:1 contrast in dark mode (lowest ${minRatio}:1)`,
            location: { selector: audit.lowContrastSamples[0].selector },
            details: {
              samples: audit.lowContrastSamples,
              canonicalFinding: { confidence: 'measured' },
            },
            evidence: audit.lowContrastSamples.slice(0, 5).map((sample) => ({
              kind: 'dom' as const,
              selector: sample.selector,
              snippet: sanitizeUntrusted(
                `contrast ${sample.ratio}:1 (${sample.fg} on ${sample.bg})`
              ),
            })),
          })
        );
      }

      if (audit.transparentImagesOnDarkBg.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-transparent-img-dark-bg`,
            profileId: this.profileId,
            severity: 'info',
            category: 'browser-compatibility',
            message: `${audit.transparentImagesOnDarkBg.length} transparent PNG/SVG image(s) rendered over a dark background — verify visibility`,
            details: {
              images: audit.transparentImagesOnDarkBg,
              canonicalFinding: { confidence: 'heuristic' },
            },
            evidence: audit.transparentImagesOnDarkBg.slice(0, 5).map((src) => ({
              kind: 'dom' as const,
              selector: `img[src*="${src.slice(0, 40)}"]`,
              snippet: sanitizeUntrusted(src),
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
            message: `${consoleErrors.length} runtime error(s) under dark color scheme`,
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
          message: `Dark mode profile error: ${error instanceof Error ? error.message : String(error)}`,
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
