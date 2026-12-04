/**
 * FindingClassifier - Classifies and canonicalizes findings across profiles
 * Handles finding normalization, deduplication, and categorization
 */

import * as crypto from 'crypto';
import { Finding, ClassificationResult, CacheEntry } from '../types';
import { assertFindingHasEvidence } from '../types/finding-utils';

interface ClassificationRule {
  pattern: RegExp;
  category: string;
  severity: 'error' | 'warning' | 'info';
  canonical: string;
}

export class FindingClassifier {
  private rules: ClassificationRule[] = [];
  private cache: Map<string, CacheEntry> = new Map();
  private seenFindings: Map<string, Finding> = new Map(); // hash -> canonical finding
  private cacheTTL: number = 60 * 60 * 1000; // 1 hour

  constructor() {
    this.initializeClassificationRules();
  }

  /**
   * Classify a finding
   */
  async classify(finding: Finding): Promise<ClassificationResult> {
    // Evidence invariant (steering: type_and_schema_guardrails.md)
    assertFindingHasEvidence(finding);

    // Check cache first
    const cacheKey = this.generateFindingHash(finding);
    const cached = this.cache.get(cacheKey);

    if (cached && !this.isCacheExpired(cached)) {
      return {
        originalFinding: finding,
        canonical: cached.finding,
        classifier: 'cache',
        confidence: 1.0,
      };
    }

    // Match against classification rules
    for (const rule of this.rules) {
      if (rule.pattern.test(finding.message)) {
        // Invariant: findings with heuristic confidence may never exceed 'warning' severity
        const resolvedSeverity =
          this.isHeuristicFinding(finding) && rule.severity === 'error' ? 'warning' : rule.severity;

        const canonical: Finding = {
          ...finding,
          category: rule.category,
          severity: resolvedSeverity,
          message: rule.canonical,
          canonicalHash: this.hashFinding(rule.canonical),
        };

        // Store in deduplication index
        this.seenFindings.set(canonical.canonicalHash!, canonical);

        // Cache result
        this.cacheClassification(cacheKey, canonical);

        return {
          originalFinding: finding,
          canonical,
          classifier: 'rule-based',
          confidence: 0.95,
        };
      }
    }

    // If no rule matches, use heuristic classification
    return this.classifyByHeuristic(finding, cacheKey);
  }

  /**
   * Batch classify findings
   */
  async classifyBatch(findings: Finding[]): Promise<ClassificationResult[]> {
    return Promise.all(findings.map((f) => this.classify(f)));
  }

  /**
   * Deduplicate findings while merging evidence items and tracking all affected profiles.
   */
  deduplicateFindings(findings: Finding[]): Finding[] {
    const SEVERITY_RANK: Record<Finding['severity'], number> = {
      info: 0,
      warning: 1,
      error: 2,
    };
    const mergedByHash = new Map<
      string,
      { finding: Finding; evidenceKeys: Set<string>; affectedProfiles: Set<string> }
    >();

    for (const finding of findings) {
      const hash = finding.canonicalHash || this.hashFinding(finding.message);
      const existing = mergedByHash.get(hash);

      if (!existing) {
        const evidenceKeys = new Set<string>(finding.evidence.map((ev) => JSON.stringify(ev)));
        const affectedProfiles = new Set<string>([finding.profileId]);
        const cloned: Finding = {
          ...finding,
          evidence: [...finding.evidence],
          details: {
            ...(finding.details ?? {}),
            affectedProfiles: [finding.profileId],
          },
        };
        mergedByHash.set(hash, { finding: cloned, evidenceKeys, affectedProfiles });
        continue;
      }

      // Merge unique evidence items from duplicate occurrences
      for (const ev of finding.evidence) {
        const key = JSON.stringify(ev);
        if (!existing.evidenceKeys.has(key)) {
          existing.evidenceKeys.add(key);
          existing.finding.evidence.push(ev);
        }
      }

      existing.affectedProfiles.add(finding.profileId);
      existing.finding.details = {
        ...(existing.finding.details ?? {}),
        affectedProfiles: Array.from(existing.affectedProfiles),
      };

      // Escalate to highest observed severity (respecting heuristic cap)
      const isHeuristic =
        this.isHeuristicFinding(existing.finding) || this.isHeuristicFinding(finding);
      if (SEVERITY_RANK[finding.severity] > SEVERITY_RANK[existing.finding.severity]) {
        existing.finding.severity =
          isHeuristic && finding.severity === 'error' ? 'warning' : finding.severity;
      }
    }

    return Array.from(mergedByHash.values()).map((entry) => entry.finding);
  }

  /**
   * Group findings by category
   */
  groupByCategory(findings: Finding[]): Map<string, Finding[]> {
    const grouped = new Map<string, Finding[]>();

    for (const finding of findings) {
      const category = finding.category || 'uncategorized';

      if (!grouped.has(category)) {
        grouped.set(category, []);
      }

      grouped.get(category)!.push(finding);
    }

    return grouped;
  }

  /**
   * Group findings by severity
   */
  groupBySeverity(findings: Finding[]): Map<string, Finding[]> {
    const grouped = new Map<string, Finding[]>();

    for (const finding of findings) {
      if (!grouped.has(finding.severity)) {
        grouped.set(finding.severity, []);
      }

      grouped.get(finding.severity)!.push(finding);
    }

    return grouped;
  }

  /**
   * Analyze finding trends
   */
  analyzeTrends(
    currentFindings: Finding[],
    previousFindings?: Finding[]
  ): {
    newFindings: Finding[];
    resolvedFindings: Finding[];
    changedFindings: Finding[];
  } {
    if (!previousFindings) {
      return {
        newFindings: currentFindings,
        resolvedFindings: [],
        changedFindings: [],
      };
    }

    const currentHashes = new Set(
      currentFindings.map((f) => f.canonicalHash || this.hashFinding(f.message))
    );
    const previousHashes = new Set(
      previousFindings.map((f) => f.canonicalHash || this.hashFinding(f.message))
    );

    const newFindings = currentFindings.filter(
      (f) => !previousHashes.has(f.canonicalHash || this.hashFinding(f.message))
    );

    const resolvedFindings = previousFindings.filter(
      (f) => !currentHashes.has(f.canonicalHash || this.hashFinding(f.message))
    );

    const changedFindings = currentFindings.filter((f) => {
      const hash = f.canonicalHash || this.hashFinding(f.message);
      if (!previousHashes.has(hash)) return false;

      const prevFinding = previousFindings.find(
        (pf) => (pf.canonicalHash || this.hashFinding(pf.message)) === hash
      );

      return prevFinding && prevFinding.severity !== f.severity;
    });

    return {
      newFindings,
      resolvedFindings,
      changedFindings,
    };
  }

  /**
   * Clear classification cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Initialize classification rules
   */
  private initializeClassificationRules(): void {
    this.rules = [
      // Accessibility rules
      {
        pattern: /alt.{0,50}text|missing.{0,30}alt/i,
        category: 'accessibility',
        severity: 'error',
        canonical: 'Missing or invalid alt text on image element',
      },
      {
        pattern: /aria.{0,50}label|missing.{0,30}aria.{0,20}label/i,
        category: 'accessibility',
        severity: 'warning',
        canonical: 'Element missing ARIA label',
      },
      {
        pattern: /contrast|wcag|color.{0,30}contrast/i,
        category: 'accessibility',
        severity: 'warning',
        canonical: 'Insufficient color contrast ratio',
      },

      // Performance rules
      {
        pattern: /layout.{0,30}shift|cumulative.{0,30}layout|cls/i,
        category: 'performance',
        severity: 'warning',
        canonical: 'Cumulative Layout Shift detected',
      },
      {
        pattern: /large.{0,30}image|unoptimized.{0,30}image|image.{0,30}size/i,
        category: 'performance',
        severity: 'info',
        canonical: 'Image optimization opportunity detected',
      },

      // Best practices rules
      {
        pattern: /console.{0,50}error|javascript.{0,30}error|uncaught/i,
        category: 'errors',
        severity: 'error',
        canonical: 'JavaScript error in console',
      },
      {
        pattern: /console.{0,50}warn|javascript.{0,30}warning/i,
        category: 'errors',
        severity: 'warning',
        canonical: 'JavaScript warning in console',
      },

      // Security rules
      {
        pattern: /mixed.{0,30}content|http.{0,30}https|insecure.{0,20}resource/i,
        category: 'security',
        severity: 'warning',
        canonical: 'Mixed content (HTTP resources on HTTPS page) detected',
      },
      {
        pattern: /content-security-policy|x-frame-options|strict-transport-security|weak csp/i,
        category: 'security',
        severity: 'warning',
        canonical: 'Missing or weak HTTP security header detected',
      },
      {
        pattern:
          /x-content-type-options|referrer-policy|permissions-policy|cross-origin-opener-policy|reverse tabnabbing/i,
        category: 'security',
        severity: 'info',
        canonical: 'Recommended HTTP security hardening header or attribute missing',
      },
      {
        pattern: /set-cookie|httponly|samesite|insecure cookie/i,
        category: 'security',
        severity: 'warning',
        canonical: 'Cookie missing protective security attributes',
      },

      // Resilience rules
      {
        pattern: /same-origin link returned (404|410|5\d\d)|broken link|server error 5\d\d/i,
        category: 'resilience',
        severity: 'warning',
        canonical: 'Broken same-origin link detected',
      },
      {
        pattern: /service worker|offline fallback/i,
        category: 'resilience',
        severity: 'info',
        canonical: 'Offline / service worker fallback missing',
      },
      {
        pattern: /web fonts? blocked|font fallback|fout|foit/i,
        category: 'resilience',
        severity: 'warning',
        canonical: 'Web font failure caused fallback layout shift',
      },
      {
        pattern: /javascript disabled|noscript|blank content without js/i,
        category: 'resilience',
        severity: 'warning',
        canonical: 'Page lacks meaningful fallback when JavaScript is disabled',
      },
      {
        pattern: /validation feedback|empty form|form submission/i,
        category: 'resilience',
        severity: 'warning',
        canonical: 'Form lacks visible validation feedback on empty submission',
      },

      // Accessibility motion & keyboard rules
      {
        pattern: /prefers-reduced-motion|reduced motion/i,
        category: 'accessibility',
        severity: 'warning',
        canonical: 'Animations remain active under prefers-reduced-motion',
      },
      {
        pattern: /focus trap|keyboard focus|missing focus outline|positive tabindex/i,
        category: 'accessibility',
        severity: 'warning',
        canonical: 'Keyboard navigation or focus visibility issue detected',
      },

      // Responsive & i18n rules
      {
        pattern: /touch target|tap target/i,
        category: 'responsive',
        severity: 'warning',
        canonical: 'Interactive element touch target smaller than recommended minimum',
      },
      {
        pattern: /horizontal overflow|scrollWidth/i,
        category: 'responsive',
        severity: 'warning',
        canonical: 'Horizontal layout overflow detected',
      },
      {
        pattern: /text.{0,30}small|font.{0,30}size|readability/i,
        category: 'responsive',
        severity: 'warning',
        canonical: 'Text size may be too small for readability',
      },
      {
        pattern: /dir="rtl"|rtl layout|cjk|devanagari|mixed script/i,
        category: 'i18n',
        severity: 'warning',
        canonical: 'Internationalization layout or script rendering issue detected',
      },

      // Extended browser & viewport resilience rules
      {
        pattern: /ios safari zoom|safe-area-inset-bottom|100vh without 100dvh/i,
        category: 'browser-compatibility',
        severity: 'warning',
        canonical: 'Mobile Safari viewport or input zoom compatibility issue detected',
      },
      {
        pattern: /prefers-color-scheme: dark|in dark mode|dark background/i,
        category: 'browser-compatibility',
        severity: 'warning',
        canonical: 'Dark color-scheme surface or contrast adaptation issue detected',
      },
      {
        pattern: /forced-colors|high contrast|currentcolor/i,
        category: 'accessibility',
        severity: 'warning',
        canonical: 'Windows High Contrast (forced-colors) visibility issue detected',
      },
      {
        pattern: /wcag 1\.4\.(?:4|10)|320px width|200% zoom|200% text scaling/i,
        category: 'accessibility',
        severity: 'warning',
        canonical: 'WCAG 320px reflow or 200% text zoom failure detected',
      },
      {
        pattern: /web storage|strict privacy|securityerror|localstorage|sessionstorage/i,
        category: 'resilience',
        severity: 'error',
        canonical: 'Application failed under strict Web Storage privacy restrictions',
      },
      {
        pattern: /@media print|print view|print layout width/i,
        category: 'browser-compatibility',
        severity: 'warning',
        canonical: 'Print media stylesheet layout or visibility issue detected',
      },
    ];
  }

  private isHeuristicFinding(finding: Finding): boolean {
    const canonical = finding.details?.canonicalFinding as { confidence?: string } | undefined;
    return canonical?.confidence === 'heuristic';
  }

  /**
   * Classify by heuristic when no rule matches.
   * Invariant: heuristic classification may never escalate severity above 'warning'.
   */
  private classifyByHeuristic(finding: Finding, cacheKey: string): ClassificationResult {
    // Infer category from message content
    const category = finding.category || 'general';
    const heuristicConfidence = this.isHeuristicFinding(finding);
    let severity: 'error' | 'warning' | 'info' = finding.severity || 'info';

    if (heuristicConfidence && severity === 'error') {
      severity = 'warning';
    } else if (severity === 'info' && finding.message.toLowerCase().includes('warning')) {
      severity = 'warning';
    } else if (severity === 'info' && finding.message.toLowerCase().includes('error')) {
      // Heuristic keyword detection is capped at 'warning' (never 'error')
      severity = 'warning';
    }

    const canonical: Finding = {
      ...finding,
      category,
      severity,
      canonicalHash: this.hashFinding(finding.message),
      isClassified: true,
    };

    this.cacheClassification(cacheKey, canonical);
    return {
      originalFinding: finding,
      canonical,
      classifier: 'heuristic',
      confidence: 0.6,
    };
  }

  /**
   * Generate cache key for a finding
   */
  private generateFindingHash(finding: Finding): string {
    const key = `${finding.profileId}:${finding.message}:${finding.category}`;
    return crypto.createHash('sha256').update(key).digest('hex');
  }

  /**
   * Hash finding message
   */
  private hashFinding(message: string): string {
    return crypto.createHash('sha256').update(message).digest('hex');
  }

  /**
   * Cache a classification result
   */
  private cacheClassification(key: string, finding: Finding): void {
    const now = Date.now();
    this.cache.set(key, {
      key,
      finding,
      ttl: this.cacheTTL,
      createdAt: now,
      expiresAt: now + this.cacheTTL,
    });
  }

  /**
   * Check if cache entry is expired
   */
  private isCacheExpired(entry: CacheEntry): boolean {
    return Date.now() > entry.expiresAt;
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    cacheSize: number;
    seenFindingsCount: number;
    rulesCount: number;
  } {
    return {
      cacheSize: this.cache.size,
      seenFindingsCount: this.seenFindings.size,
      rulesCount: this.rules.length,
    };
  }
}
