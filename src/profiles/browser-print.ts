/**
 * Browser Compatibility: Print Media Profile (@media print)
 * Emulates `media: 'print'` to catch print stylesheet regressions:
 * - Accidentally hidden content (display: none on main containers leaving empty pages)
 * - Horizontal content wider than standard 794px A4/Letter print width
 * - Sticky/fixed headers repeating awkwardly across every printed page
 * - Broken images in print view
 */

import { Page } from 'playwright';
import { sanitizeUntrusted } from '../types/contracts';
import { buildProfileFinding, executionErrorEvidence } from '../types/finding-utils';
import { Finding, ProfileResult } from '../types';
import { navigateResilient } from './navigation';

interface PrintMediaAudit {
  visibleTextLength: number;
  scrollWidthPx: number;
  fixedElementSelectors: string[];
  brokenImageSrcs: string[];
}

export class BrowserPrintProfile {
  private profileId: string;
  private profileName: string;

  constructor(profileId: string = 'browser-print', profileName: string = 'Browser - Print Media') {
    this.profileId = profileId;
    this.profileName = profileName;
  }

  async execute(page: Page, url: string): Promise<ProfileResult> {
    const startTime = Date.now();
    const findings: Finding[] = [];

    try {
      await navigateResilient(page, url);
      await page.emulateMedia({ media: 'print' });

      const audit = await page.evaluate<PrintMediaAudit>(() => {
        const describeEl = (el: Element): string => {
          const tag = el.tagName.toLowerCase();
          const id = el.id ? `#${el.id}` : '';
          return `${tag}${id}`;
        };

        const visibleTextLength = (document.body?.innerText || '').trim().length;
        const scrollWidthPx = Math.round(document.documentElement.scrollWidth || 0);

        const fixedElementSelectors: string[] = [];
        for (const el of Array.from(document.querySelectorAll('*'))) {
          if (fixedElementSelectors.length >= 6) break;
          const cs = window.getComputedStyle(el);
          if (cs.position === 'fixed' && cs.display !== 'none' && cs.visibility !== 'hidden') {
            fixedElementSelectors.push(describeEl(el));
          }
        }

        const brokenImageSrcs: string[] = [];
        for (const img of Array.from(document.querySelectorAll('img'))) {
          if (brokenImageSrcs.length >= 6) break;
          const cs = window.getComputedStyle(img);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          if (img.complete && img.naturalWidth === 0) {
            brokenImageSrcs.push((img.getAttribute('src') || '(no src)').slice(0, 120));
          }
        }

        return {
          visibleTextLength,
          scrollWidthPx,
          fixedElementSelectors,
          brokenImageSrcs,
        };
      });

      if (audit.visibleTextLength < 20) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-empty-print`,
            profileId: this.profileId,
            severity: 'error',
            category: 'browser-compatibility',
            message: `Print view renders empty/hidden content (${audit.visibleTextLength} visible chars under @media print)`,
            evidence: [
              {
                kind: 'dom',
                selector: 'body',
                snippet: sanitizeUntrusted(
                  `Visible print text length ${audit.visibleTextLength} chars (< 20 threshold)`
                ),
              },
            ],
          })
        );
      }

      if (audit.scrollWidthPx > 794) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-print-overflow`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'layout',
            message: `Print layout width (${audit.scrollWidthPx}px) exceeds 794px A4/Letter page width and may clip right edge`,
            evidence: [
              {
                kind: 'metric',
                name: 'printScrollWidthPx',
                value: audit.scrollWidthPx,
                unit: 'px',
                threshold: 794,
              },
            ],
          })
        );
      }

      if (audit.fixedElementSelectors.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-fixed-in-print`,
            profileId: this.profileId,
            severity: 'info',
            category: 'layout',
            message: `${audit.fixedElementSelectors.length} position:fixed element(s) remain active under @media print and may overlap printed text`,
            location: { selector: audit.fixedElementSelectors[0] },
            evidence: audit.fixedElementSelectors.slice(0, 5).map((selector) => ({
              kind: 'dom' as const,
              selector,
              snippet: sanitizeUntrusted(`${selector} stays position:fixed in @media print`),
            })),
          })
        );
      }

      if (audit.brokenImageSrcs.length > 0) {
        findings.push(
          buildProfileFinding({
            id: `${this.profileId}-broken-print-images`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'images',
            message: `${audit.brokenImageSrcs.length} broken image(s) visible in print media view`,
            evidence: audit.brokenImageSrcs.slice(0, 5).map((src) => ({
              kind: 'dom' as const,
              selector: 'img',
              snippet: sanitizeUntrusted(`Broken image in print view: ${src}`),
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
          message: `Print media profile error: ${error instanceof Error ? error.message : String(error)}`,
          evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
        })
      );
    } finally {
      if (typeof page.emulateMedia === 'function') {
        await page.emulateMedia({ media: 'screen' }).catch(() => undefined);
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
        browserEngine: 'chromium',
        browserVersion,
        nodeVersion: process.version,
      },
    };
  }
}
