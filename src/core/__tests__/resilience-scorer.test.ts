import { describe, it, expect } from '@jest/globals';
import * as fc from 'fast-check';
import { calculateResilienceScore, gradeForScore } from '../resilience-scorer';
import type { Finding, ProfileResult } from '../../types';

function makeProfileResult(overrides: Partial<ProfileResult> = {}): ProfileResult {
  return {
    profileId: 'desktop',
    profileName: 'Desktop',
    success: true,
    startTime: 1000,
    endTime: 2000,
    duration: 1000,
    findings: [],
    screenshots: [],
    metadata: {
      browserEngine: 'chromium',
      browserVersion: '120',
      nodeVersion: process.version,
    },
    ...overrides,
  };
}

function makeFinding(overrides: Partial<Finding> = {}): Finding {
  return {
    id: 'f-1',
    profileId: 'desktop',
    severity: 'warning',
    category: 'security',
    message: 'Sample finding',
    timestamp: 1000,
    isClassified: true,
    evidence: [{ kind: 'metric', name: 'x', value: 1, unit: 'count' }],
    ...overrides,
  };
}

describe('ResilienceScorer', () => {
  it('returns 100 and A+ for a clean run with zero findings', () => {
    const res = calculateResilienceScore([makeProfileResult()], []);
    expect(res.score).toBe(100);
    expect(res.grade).toBe('A+');
    expect(res.categoryScores).toEqual({});
  });

  it('weights errors, observed warnings, heuristic warnings, info caps, and crashed profiles', () => {
    const profileResults = [
      makeProfileResult({ profileId: 'desktop', success: true }),
      makeProfileResult({
        profileId: 'offline',
        success: false,
        error: { message: 'Timed out' },
      }),
    ];

    const findings = [
      makeFinding({ id: 'e1', severity: 'error', category: 'console' }), // -12
      makeFinding({ id: 'w1', severity: 'warning', category: 'security' }), // -4
      makeFinding({
        id: 'w2',
        severity: 'warning',
        category: 'forms',
        details: { canonicalFinding: { confidence: 'heuristic' } },
      }), // -2
      makeFinding({ id: 'i1', severity: 'info', category: 'resilience' }), // -1
    ];

    // Total deductions: 12 + 4 + 2 + 1 + 8 (failed profile) = 27 => score 73 (D? Wait: 75..87 is B, 60..74 is C)
    const res = calculateResilienceScore(profileResults, findings);
    expect(res.deductions).toEqual({
      errors: 12,
      warnings: 6,
      info: 1,
      failedProfiles: 8,
    });
    expect(res.score).toBe(73);
    expect(res.grade).toBe('C');
    expect(res.categoryScores).toEqual({
      console: 88,
      security: 96,
      forms: 98,
      resilience: 99,
    });
  });

  it('maps boundary scores to A+ through F grades accurately', () => {
    expect(gradeForScore(95)).toBe('A+');
    expect(gradeForScore(88)).toBe('A');
    expect(gradeForScore(75)).toBe('B');
    expect(gradeForScore(60)).toBe('C');
    expect(gradeForScore(45)).toBe('D');
    expect(gradeForScore(44)).toBe('F');
  });

  it('enforces 0..100 bounds and monotonicity under fast-check', () => {
    const severityArb = fc.constantFrom<'error' | 'warning' | 'info'>('error', 'warning', 'info');
    const findingArb = fc.record({
      severity: severityArb,
      category: fc.constantFrom('security', 'accessibility', 'performance', 'resilience'),
      heuristic: fc.boolean(),
    });

    fc.assert(
      fc.property(fc.array(findingArb, { maxLength: 30 }), findingArb, (items, extra) => {
        const toFinding = (
          item: { severity: 'error' | 'warning' | 'info'; category: string; heuristic: boolean },
          idx: number
        ) =>
          makeFinding({
            id: `f-${idx}`,
            severity: item.heuristic && item.severity === 'error' ? 'warning' : item.severity,
            category: item.category,
            details: item.heuristic ? { canonicalFinding: { confidence: 'heuristic' } } : undefined,
          });

        const baseFindings = items.map(toFinding);
        const extendedFindings = [...baseFindings, toFinding(extra, baseFindings.length)];

        const baseScore = calculateResilienceScore([], baseFindings).score;
        const extendedScore = calculateResilienceScore([], extendedFindings).score;

        expect(baseScore).toBeGreaterThanOrEqual(0);
        expect(baseScore).toBeLessThanOrEqual(100);
        expect(extendedScore).toBeGreaterThanOrEqual(0);
        expect(extendedScore).toBeLessThanOrEqual(100);
        expect(extendedScore).toBeLessThanOrEqual(baseScore);
      }),
      { numRuns: 100 }
    );
  });
});
