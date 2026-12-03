import { describe, it, expect } from '@jest/globals';
import * as fc from 'fast-check';
import { FindingClassifier } from '../finding-classifier';
import type { Finding } from '../../types';

function makeFinding(overrides: Partial<Finding> = {}): Finding {
  return {
    id: 'f-1',
    profileId: 'mobile',
    severity: 'warning',
    category: 'general',
    message: 'Sample finding',
    timestamp: Date.now(),
    isClassified: false,
    evidence: [{ kind: 'metric', name: 'fixture', value: 1, unit: 'count' }],
    ...overrides,
  };
}

describe('FindingClassifier invariants and classification', () => {
  it('refuses findings with empty evidence array', async () => {
    const classifier = new FindingClassifier();
    const invalid = makeFinding({ evidence: [] });
    await expect(classifier.classify(invalid)).rejects.toThrow(/no evidence/i);
  });

  it('never escalates heuristic findings to error severity (property-based)', async () => {
    const classifier = new FindingClassifier();

    await fc.assert(
      fc.asyncProperty(fc.string({ minLength: 1, maxLength: 80 }), async (suffix) => {
        const finding = makeFinding({
          id: `heur-${suffix.length}`,
          severity: 'info',
          message: `Unmatched internal error observation: ${suffix}`,
          details: {
            canonicalFinding: { confidence: 'heuristic' },
          },
        });

        const result = await classifier.classify(finding);
        expect(result.canonical.severity).not.toBe('error');
      }),
      { numRuns: 50 }
    );
  });

  it('classifies findings across security, resilience, accessibility, responsive, and i18n rules', async () => {
    const classifier = new FindingClassifier();

    const sec = await classifier.classify(
      makeFinding({ message: 'Content-Security-Policy header is missing' })
    );
    expect(sec.classifier).toBe('rule-based');
    expect(sec.canonical.category).toBe('security');

    const links = await classifier.classify(
      makeFinding({ message: 'Same-origin link returned 404: /missing' })
    );
    expect(links.canonical.category).toBe('resilience');

    const motion = await classifier.classify(
      makeFinding({ message: 'CSS animation ignores prefers-reduced-motion: reduce' })
    );
    expect(motion.canonical.category).toBe('accessibility');

    const overflow = await classifier.classify(
      makeFinding({ message: 'Horizontal layout overflow detected (scrollWidth > innerWidth)' })
    );
    expect(overflow.canonical.category).toBe('responsive');

    const rtl = await classifier.classify(
      makeFinding({ message: 'Missing dir="rtl" attribute on document' })
    );
    expect(rtl.canonical.category).toBe('i18n');
  });

  it('merges evidence and tracks affectedProfiles when deduplicating findings', () => {
    const classifier = new FindingClassifier();
    const sharedHash = 'abc123';

    const f1 = makeFinding({
      id: 'f-mobile',
      profileId: 'mobile',
      severity: 'info',
      canonicalHash: sharedHash,
      evidence: [{ kind: 'metric', name: 'overflowPx', value: 24, unit: 'px' }],
    });
    const f2 = makeFinding({
      id: 'f-tablet',
      profileId: 'tablet',
      severity: 'warning',
      canonicalHash: sharedHash,
      evidence: [{ kind: 'screenshot', captureId: 'tablet-1.png' }],
    });

    const deduped = classifier.deduplicateFindings([f1, f2]);
    expect(deduped).toHaveLength(1);
    expect(deduped[0].severity).toBe('warning');
    expect(deduped[0].evidence).toHaveLength(2);
    expect(deduped[0].details?.affectedProfiles).toEqual(['mobile', 'tablet']);
    // Original objects remain unmutated
    expect(f1.evidence).toHaveLength(1);
  });

  it('analyzeTrends detects new, resolved, and severity-changed findings', () => {
    const classifier = new FindingClassifier();
    const prev = [
      makeFinding({ id: '1', canonicalHash: 'h1', severity: 'info', message: 'A' }),
      makeFinding({ id: '2', canonicalHash: 'h2', severity: 'warning', message: 'B' }),
    ];
    const curr = [
      makeFinding({ id: '2b', canonicalHash: 'h2', severity: 'error', message: 'B' }),
      makeFinding({ id: '3', canonicalHash: 'h3', severity: 'warning', message: 'C' }),
    ];

    const trends = classifier.analyzeTrends(curr, prev);
    expect(trends.newFindings.map((f) => f.canonicalHash)).toEqual(['h3']);
    expect(trends.resolvedFindings.map((f) => f.canonicalHash)).toEqual(['h1']);
    expect(trends.changedFindings.map((f) => f.canonicalHash)).toEqual(['h2']);
  });
});
