/**
 * Security Hygiene Profile (canonical RiteId: security-hygiene)
 * Passive header inspection — never produces severity 'error'.
 */

import { Page } from 'playwright';
import { sanitizeUntrusted } from '../types/contracts';
import { buildFinding, executionErrorEvidence } from '../types/finding-utils';
import { Finding, ProfileResult } from '../types';
import { navigateResilient } from './navigation';

interface HeaderRule {
  name: string;
  severity: 'warning' | 'info';
  ruleId: string;
  httpsOnly: boolean;
  title: string;
  summary: string;
}

const HEADER_RULES: HeaderRule[] = [
  {
    name: 'content-security-policy',
    severity: 'warning',
    ruleId: 'security-hygiene.missing-csp',
    httpsOnly: false,
    title: 'Content-Security-Policy header is missing',
    summary:
      'A missing CSP header leaves the page vulnerable to cross-site scripting (XSS) and data injection attacks.',
  },
  {
    name: 'x-content-type-options',
    severity: 'info',
    ruleId: 'security-hygiene.missing-xcto',
    httpsOnly: false,
    title: 'X-Content-Type-Options header is missing',
    summary:
      'Without X-Content-Type-Options: nosniff, browsers may MIME-sniff responses away from the declared content type.',
  },
  {
    name: 'referrer-policy',
    severity: 'info',
    ruleId: 'security-hygiene.missing-referrer-policy',
    httpsOnly: false,
    title: 'Referrer-Policy header is missing',
    summary:
      'A missing Referrer-Policy may leak sensitive URL information to third-party origins via the Referer header.',
  },
  {
    name: 'x-frame-options',
    severity: 'warning',
    ruleId: 'security-hygiene.missing-xfo',
    httpsOnly: false,
    title: 'X-Frame-Options header is missing',
    summary:
      'Without X-Frame-Options or an equivalent frame-ancestors CSP directive, the page is potentially vulnerable to clickjacking.',
  },
  {
    name: 'strict-transport-security',
    severity: 'warning',
    ruleId: 'security-hygiene.missing-hsts',
    httpsOnly: true,
    title: 'Strict-Transport-Security header is missing on HTTPS',
    summary:
      'HSTS is absent on an HTTPS page. Without it, browsers may allow downgrade attacks to plain HTTP.',
  },
  {
    name: 'permissions-policy',
    severity: 'info',
    ruleId: 'security-hygiene.missing-permissions-policy',
    httpsOnly: false,
    title: 'Permissions-Policy header is missing',
    summary:
      'Without Permissions-Policy, embedded frames and scripts may retain access to sensitive browser features such as camera, microphone, or geolocation.',
  },
  {
    name: 'cross-origin-opener-policy',
    severity: 'info',
    ruleId: 'security-hygiene.missing-coop',
    httpsOnly: false,
    title: 'Cross-Origin-Opener-Policy header is missing',
    summary:
      'Adding Cross-Origin-Opener-Policy helps isolate the browsing context group against cross-origin window opener attacks.',
  },
];

function analyzeSetCookieHeader(
  rawCookie: string,
  isHttps: boolean
): { name: string; missingFlags: string[] } | null {
  const parts = rawCookie.split(';').map((part) => part.trim());
  const nameValue = parts[0] || '';
  const eqIndex = nameValue.indexOf('=');
  const cookieName = (eqIndex > 0 ? nameValue.slice(0, eqIndex) : nameValue).trim() || '(unnamed)';

  const lowerAttrs = parts.slice(1).map((a) => a.toLowerCase());
  const hasHttpOnly = lowerAttrs.some((a) => a === 'httponly');
  const hasSameSite = lowerAttrs.some((a) => a.startsWith('samesite='));
  const hasSecure = lowerAttrs.some((a) => a === 'secure');

  const missingFlags: string[] = [];
  if (!hasHttpOnly) missingFlags.push('HttpOnly');
  if (!hasSameSite) missingFlags.push('SameSite');
  if (isHttps && !hasSecure) missingFlags.push('Secure');

  if (missingFlags.length === 0) return null;
  return { name: cookieName, missingFlags };
}

export class SecurityHygieneProfile {
  private profileId: string;
  private profileName: string;

  constructor(profileId: string, profileName: string) {
    this.profileId = profileId;
    this.profileName = profileName;
  }

  async execute(page: Page, url: string): Promise<ProfileResult> {
    const startTime = Date.now();
    const findings: Finding[] = [];

    try {
      const isHttps = url.toLowerCase().startsWith('https://');
      let responseHeaders: Record<string, string> = {};
      let docResponse: {
        headersArray?: () => Promise<Array<{ name: string; value: string }>>;
      } | null = null;
      const mixedContentUrls: string[] = [];

      // Passive: capture main document response headers
      page.on('response', (response) => {
        const req = response.request();
        if (req.isNavigationRequest() && req.resourceType() === 'document') {
          responseHeaders = response.headers();
          docResponse = response as unknown as {
            headersArray?: () => Promise<Array<{ name: string; value: string }>>;
          };
        }
        // Detect mixed content: http resource on https page
        const resUrl = response.url();
        if (isHttps && resUrl.startsWith('http://') && mixedContentUrls.length < 10) {
          if (!mixedContentUrls.includes(resUrl)) {
            mixedContentUrls.push(resUrl);
          }
        }
      });

      await navigateResilient(page, url);

      // Normalize header keys lowercase
      const normalizedHeaders: Record<string, string> = {};
      for (const [k, v] of Object.entries(responseHeaders)) {
        normalizedHeaders[k.toLowerCase()] = v;
      }

      const cspValue = normalizedHeaders['content-security-policy'];
      const hasCspFrameAncestors = Boolean(cspValue && /frame-ancestors\b/i.test(cspValue));

      // Check each header rule
      for (const rule of HEADER_RULES) {
        if (rule.httpsOnly && !isHttps) continue;
        if (rule.ruleId === 'security-hygiene.missing-xfo' && hasCspFrameAncestors) {
          continue;
        }

        const headerValue = normalizedHeaders[rule.name];
        if (headerValue === undefined) {
          const canonical = buildFinding({
            ruleId: rule.ruleId,
            rite: 'security-hygiene',
            severity: rule.severity,
            confidence: 'observed',
            title: rule.title,
            summary: rule.summary,
            evidence: [
              {
                kind: 'header',
                name: rule.name,
                value: undefined,
                expected: 'should be present',
              },
            ],
            investigate: [
              `Add the ${rule.name} response header to your server or CDN configuration.`,
            ],
          });

          findings.push({
            id: `${this.profileId}-${rule.ruleId}`,
            profileId: this.profileId,
            severity: rule.severity,
            category: 'security',
            message: canonical.title,
            evidence: [...canonical.evidence],
            details: { canonicalFinding: canonical },
            timestamp: Date.now(),
            isClassified: false,
          });
        }
      }

      // Weak CSP check
      if (cspValue) {
        const hasUnsafeEval = /'unsafe-eval'/i.test(cspValue);
        const hasWildcardDefaultSrc = /(?:^|;)\s*default-src\s+[^;]*\*/i.test(cspValue);
        if (hasUnsafeEval || hasWildcardDefaultSrc) {
          const reasons: string[] = [];
          if (hasUnsafeEval) reasons.push("'unsafe-eval'");
          if (hasWildcardDefaultSrc) reasons.push('wildcard default-src *');

          const canonical = buildFinding({
            ruleId: 'security-hygiene.weak-csp',
            rite: 'security-hygiene',
            severity: 'warning',
            confidence: 'observed',
            title: `Weak Content-Security-Policy (${reasons.join(', ')})`,
            summary:
              'The Content-Security-Policy header uses overly permissive directives that weaken XSS protection.',
            evidence: [
              {
                kind: 'header',
                name: 'content-security-policy',
                value: sanitizeUntrusted(cspValue),
                expected: "avoid 'unsafe-eval' and wildcard default-src *",
              },
            ],
            investigate: [
              "Remove 'unsafe-eval' and replace wildcard default-src * with explicit trusted origins or nonces.",
            ],
          });

          findings.push({
            id: `${this.profileId}-weak-csp`,
            profileId: this.profileId,
            severity: 'warning',
            category: 'security',
            message: canonical.title,
            evidence: [...canonical.evidence],
            details: { canonicalFinding: canonical },
            timestamp: Date.now(),
            isClassified: false,
          });
        }
      }

      // Inspect Set-Cookie flags without recording cookie values
      const rawCookies: string[] = [];
      if (
        docResponse &&
        typeof (docResponse as { headersArray?: unknown }).headersArray === 'function'
      ) {
        try {
          const headersList = await (
            docResponse as {
              headersArray: () => Promise<Array<{ name: string; value: string }>>;
            }
          ).headersArray();
          for (const h of headersList) {
            if (h.name.toLowerCase() === 'set-cookie' && h.value) {
              rawCookies.push(h.value);
            }
          }
        } catch {
          // Fall back to responseHeaders
        }
      }
      if (rawCookies.length === 0 && normalizedHeaders['set-cookie']) {
        rawCookies.push(
          ...normalizedHeaders['set-cookie']
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean)
        );
      }

      const insecureCookies = rawCookies
        .map((c) => analyzeSetCookieHeader(c, isHttps))
        .filter((res): res is { name: string; missingFlags: string[] } => res !== null);

      if (insecureCookies.length > 0) {
        const cookieSummary = insecureCookies
          .map((c) => `${c.name} (missing: ${c.missingFlags.join(', ')})`)
          .join('; ');
        const canonical = buildFinding({
          ruleId: 'security-hygiene.insecure-cookie',
          rite: 'security-hygiene',
          severity: 'warning',
          confidence: 'observed',
          title: `${insecureCookies.length} Set-Cookie header(s) missing security attributes`,
          summary:
            'Session or application cookies should include HttpOnly, SameSite, and (on HTTPS) Secure flags to prevent theft or CSRF.',
          evidence: insecureCookies.slice(0, 5).map((c) => ({
            kind: 'header' as const,
            name: 'set-cookie',
            value: sanitizeUntrusted(`${c.name}: missing ${c.missingFlags.join(', ')}`),
            expected: isHttps ? 'HttpOnly; SameSite; Secure' : 'HttpOnly; SameSite',
          })),
          investigate: [`Add missing attributes on cookies: ${cookieSummary}`],
        });

        findings.push({
          id: `${this.profileId}-insecure-cookie`,
          profileId: this.profileId,
          severity: 'warning',
          category: 'security',
          message: canonical.title,
          evidence: [...canonical.evidence],
          details: { canonicalFinding: canonical },
          timestamp: Date.now(),
          isClassified: false,
        });
      }

      // Reverse tabnabbing check: a[target="_blank"] missing rel="noopener"
      if (typeof page.evaluate === 'function') {
        try {
          const unsafeBlankLinks = await page.evaluate(() => {
            const links = Array.from(document.querySelectorAll('a[target="_blank"]'));
            const unsafe: string[] = [];
            for (const link of links) {
              const rel = (link.getAttribute('rel') || '').toLowerCase().split(/\s+/);
              if (!rel.includes('noopener') && !rel.includes('noreferrer')) {
                unsafe.push(link.outerHTML.slice(0, 150));
              }
            }
            return { total: links.length, unsafeCount: unsafe.length, sample: unsafe[0] || '' };
          });

          if (unsafeBlankLinks && unsafeBlankLinks.unsafeCount > 0) {
            const canonical = buildFinding({
              ruleId: 'security-hygiene.reverse-tabnabbing',
              rite: 'security-hygiene',
              severity: 'info',
              confidence: 'observed',
              title: `${unsafeBlankLinks.unsafeCount} target="_blank" link(s) missing rel="noopener"`,
              summary:
                'External links using target="_blank" without rel="noopener" (or noreferrer) can expose window.opener in older browsers.',
              where: { selector: 'a[target="_blank"]', url },
              evidence: [
                {
                  kind: 'dom',
                  selector: 'a[target="_blank"]',
                  snippet: sanitizeUntrusted(
                    unsafeBlankLinks.sample || `${unsafeBlankLinks.unsafeCount} unsafe link(s)`
                  ),
                },
              ],
              investigate: ['Add rel="noopener noreferrer" to links opening a new tab.'],
            });

            findings.push({
              id: `${this.profileId}-reverse-tabnabbing`,
              profileId: this.profileId,
              severity: 'info',
              category: 'security',
              message: canonical.title,
              evidence: [...canonical.evidence],
              details: { canonicalFinding: canonical },
              timestamp: Date.now(),
              isClassified: false,
            });
          }
        } catch {
          // Non-fatal if DOM evaluation is unavailable
        }
      }

      // Mixed content finding
      if (mixedContentUrls.length > 0) {
        const canonical = buildFinding({
          ruleId: 'security-hygiene.mixed-content',
          rite: 'security-hygiene',
          severity: 'warning',
          confidence: 'observed',
          title: 'Mixed content detected: HTTP resources loaded on an HTTPS page',
          summary:
            'Loading HTTP resources on an HTTPS page exposes users to network interception and may trigger browser security warnings.',
          evidence: [
            {
              kind: 'header',
              name: 'mixed-content',
              value: sanitizeUntrusted(`${mixedContentUrls.length} http:// resource(s) detected`),
              expected: 'all resources should use HTTPS',
            },
            ...mixedContentUrls.map((mcUrl) => ({
              kind: 'request' as const,
              url: mcUrl,
              method: 'GET',
              failure: 'mixed-content',
            })),
          ],
          investigate: [
            'Update all resource URLs to use HTTPS.',
            'Enable a Content-Security-Policy with upgrade-insecure-requests directive.',
          ],
        });

        findings.push({
          id: `${this.profileId}-mixed-content`,
          profileId: this.profileId,
          severity: 'warning',
          category: 'security',
          message: canonical.title,
          evidence: [...canonical.evidence],
          details: { canonicalFinding: canonical },
          timestamp: Date.now(),
          isClassified: false,
        });
      }
    } catch (error) {
      findings.push({
        id: `${this.profileId}-execution-error`,
        profileId: this.profileId,
        severity: 'error',
        category: 'execution',
        message: `Security hygiene profile error: ${error instanceof Error ? error.message : String(error)}`,
        evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
        timestamp: Date.now(),
        isClassified: false,
      });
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
        browserVersion: browserVersion ?? 'unknown',
        nodeVersion: process.version,
      },
    };
  }
}
