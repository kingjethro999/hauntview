import { evaluateQualityGate } from '../quality-gate';
import type { ProfileResult, TestReport } from '../../types/profiles';

function makeReport(overrides?: {
  errors?: number;
  warnings?: number;
  info?: number;
  failedProfiles?: number;
  resilienceScore?: number;
  profileResults?: ProfileResult[];
}): TestReport {
  const errors = overrides?.errors ?? 0;
  const warnings = overrides?.warnings ?? 0;
  const info = overrides?.info ?? 0;
  const failedProfiles = overrides?.failedProfiles ?? 0;

  return {
    id: 'report-gate-1',
    url: 'https://example.com',
    startTime: 1000,
    endTime: 2000,
    duration: 1000,
    profileResults: overrides?.profileResults ?? [],
    summary: {
      totalProfiles: 1,
      successfulProfiles: 1 - failedProfiles,
      failedProfiles,
      totalFindings: errors + warnings + info,
      findingsBySeverity: { error: errors, warning: warnings, info },
      findingsByCategory: {},
      canonicalizedFindings: 0,
      resilienceScore: overrides?.resilienceScore,
    },
  };
}

describe('evaluateQualityGate', () => {
  it('passes cleanly when no findings exist and defaults apply', () => {
    const result = evaluateQualityGate(makeReport({ resilienceScore: 100 }));
    expect(result.passed).toBe(true);
    expect(result.reasons).toEqual([]);
    expect(result.metrics.score).toBe(100);
  });

  it('handles failOn levels: error, warning, info, none', () => {
    const withWarning = makeReport({ errors: 0, warnings: 2, info: 1, resilienceScore: 90 });
    expect(evaluateQualityGate(withWarning, { failOn: 'error' }).passed).toBe(true);
    expect(evaluateQualityGate(withWarning, { failOn: 'warning' }).passed).toBe(false);
    expect(evaluateQualityGate(withWarning, { failOn: 'info' }).passed).toBe(false);

    const withInfoOnly = makeReport({ errors: 0, warnings: 0, info: 3, resilienceScore: 97 });
    expect(evaluateQualityGate(withInfoOnly, { failOn: 'warning' }).passed).toBe(true);
    expect(evaluateQualityGate(withInfoOnly, { failOn: 'info' }).passed).toBe(false);

    const withErrors = makeReport({ errors: 3, warnings: 5, info: 4, resilienceScore: 30 });
    expect(evaluateQualityGate(withErrors, { failOn: 'none' }).passed).toBe(true);
    expect(evaluateQualityGate(withErrors, { failOn: 'error' }).passed).toBe(false);
  });

  it('enforces maxErrors, maxWarnings, minScore, and maxFailedProfiles together', () => {
    const report = makeReport({
      errors: 2,
      warnings: 4,
      failedProfiles: 2,
      resilienceScore: 65,
    });

    const result = evaluateQualityGate(report, {
      failOn: 'none',
      maxErrors: 1,
      maxWarnings: 2,
      minScore: 80,
      maxFailedProfiles: 1,
    });

    expect(result.passed).toBe(false);
    expect(result.reasons).toHaveLength(4);
    expect(result.reasons[0]).toContain('maxErrors');
    expect(result.reasons[1]).toContain('maxWarnings');
    expect(result.reasons[2]).toContain('minScore');
    expect(result.reasons[3]).toContain('maxFailedProfiles');
  });

  it('falls back to calculateResilienceScore when resilienceScore is omitted', () => {
    const report = makeReport({
      errors: 1,
      profileResults: [
        {
          profileId: 'desktop',
          profileName: 'Desktop',
          success: true,
          startTime: 1000,
          endTime: 1100,
          duration: 100,
          findings: [
            {
              id: 'f1',
              profileId: 'desktop',
              category: 'console-errors',
              severity: 'error',
              message: 'Uncaught error',
              isClassified: false,
              evidence: [
                { kind: 'console', level: 'error', text: { untrusted: true, text: 'Boom' } },
              ],
              timestamp: 1000,
            },
          ],
          screenshots: [],
          metadata: {
            browserEngine: 'chromium',
            browserVersion: '1.0',
            nodeVersion: '22.12.0',
          },
        },
      ],
    });

    const result = evaluateQualityGate(report, { failOn: 'none', minScore: 95 });
    expect(result.metrics.score).toBeLessThan(95);
    expect(result.passed).toBe(false);
  });
});
