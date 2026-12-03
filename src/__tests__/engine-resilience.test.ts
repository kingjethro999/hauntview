import { HauntViewEngine } from '../engine';
import type { ProfileResult } from '../types/profiles';

function makeOkResult(profileId: string, findings: ProfileResult['findings'] = []): ProfileResult {
  const now = Date.now();
  return {
    profileId,
    profileName: profileId,
    success: findings.filter((f) => f.severity === 'error').length === 0,
    startTime: now,
    endTime: now + 10,
    duration: 10,
    findings,
    screenshots: [],
    metadata: {
      browserEngine: 'chromium',
      browserVersion: '120.0',
      nodeVersion: process.version,
    },
  };
}

function spyInitialize(engine: HauntViewEngine): jest.SpyInstance {
  const screenshotManager = (
    engine as unknown as { screenshotManager: { initialize: () => Promise<void> } }
  ).screenshotManager;
  return jest.spyOn(screenshotManager, 'initialize').mockResolvedValue();
}

describe('HauntViewEngine resilience & execution controls', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('records failed ProfileResult in sequential mode for parity with concurrent mode', async () => {
    const engine = new HauntViewEngine();
    spyInitialize(engine);

    const execSpy = jest.spyOn(
      engine as unknown as {
        executeProfile: (id: string) => Promise<ProfileResult>;
      },
      'executeProfile'
    );
    execSpy.mockImplementation(async (id: string) => {
      if (id === 'mobile') {
        throw new Error('Sequential crash simulated');
      }
      return makeOkResult(id);
    });

    const report = await engine.executeTests({
      url: 'https://example.com',
      profiles: ['desktop', 'mobile'],
      concurrency: false,
      computeVisualDiffs: false,
    });

    expect(report.profileResults).toHaveLength(2);
    expect(report.summary.failedProfiles).toBe(1);
    const failed = report.profileResults.find((r) => r.profileId === 'mobile');
    expect(failed?.success).toBe(false);
    expect(failed?.error?.message).toContain('Sequential crash simulated');
    expect(typeof report.summary.resilienceScore).toBe('number');
    expect(report.summary.grade).toBeDefined();
  });

  it('enforces per-profile timeout watchdog without leaking open timers', async () => {
    const engine = new HauntViewEngine();
    spyInitialize(engine);

    const execSpy = jest.spyOn(
      engine as unknown as {
        executeProfile: (id: string) => Promise<ProfileResult>;
      },
      'executeProfile'
    );
    let pendingTimer: NodeJS.Timeout | undefined;
    execSpy.mockImplementation(
      (id: string) =>
        new Promise<ProfileResult>((resolve) => {
          pendingTimer = setTimeout(() => resolve(makeOkResult(id)), 500);
          pendingTimer.unref();
        })
    );

    const report = await engine.executeTests({
      url: 'https://example.com',
      profiles: ['desktop'],
      timeout: 30,
      concurrency: false,
      computeVisualDiffs: false,
    });

    if (pendingTimer) clearTimeout(pendingTimer);
    expect(report.summary.failedProfiles).toBe(1);
    expect(report.profileResults[0]?.error?.message).toContain('timed out after 30ms');
  });

  it('retries transient failures up to the configured retries count', async () => {
    const engine = new HauntViewEngine();
    spyInitialize(engine);

    let attempts = 0;
    const execSpy = jest.spyOn(
      engine as unknown as {
        executeProfile: (id: string) => Promise<ProfileResult>;
      },
      'executeProfile'
    );
    execSpy.mockImplementation(async (id: string) => {
      attempts++;
      if (attempts === 1) {
        throw new Error('Transient network reset');
      }
      return makeOkResult(id);
    });

    const report = await engine.executeTests({
      url: 'https://example.com',
      profiles: ['desktop'],
      retries: 1,
      retryDelayMs: 5,
      concurrency: false,
      computeVisualDiffs: false,
    });

    expect(attempts).toBe(2);
    expect(report.summary.failedProfiles).toBe(0);
    expect(report.summary.successfulProfiles).toBe(1);
  });

  it('stops cleanly when AbortSignal triggers during execution', async () => {
    const engine = new HauntViewEngine();
    spyInitialize(engine);

    const controller = new AbortController();
    const execSpy = jest.spyOn(
      engine as unknown as {
        executeProfile: (id: string) => Promise<ProfileResult>;
      },
      'executeProfile'
    );
    execSpy.mockImplementation(async (id: string) => {
      controller.abort();
      return makeOkResult(id);
    });

    const report = await engine.executeTests({
      url: 'https://example.com',
      profiles: ['desktop', 'mobile', 'tablet'],
      concurrency: false,
      signal: controller.signal,
      computeVisualDiffs: false,
    });

    expect(execSpy).toHaveBeenCalledTimes(1);
    expect(report.profileResults).toHaveLength(1);
  });

  it('applies suppressions and computes resilienceScore, grade, and categoryScores', async () => {
    const engine = new HauntViewEngine();
    spyInitialize(engine);

    const execSpy = jest.spyOn(
      engine as unknown as {
        executeProfile: (id: string) => Promise<ProfileResult>;
      },
      'executeProfile'
    );
    execSpy.mockImplementation(async (id: string) =>
      makeOkResult(id, [
        {
          id: 'known-banner-issue',
          profileId: id,
          severity: 'warning',
          category: 'layout',
          message: 'Banner shifts slightly',
          timestamp: Date.now(),
          isClassified: false,
          evidence: [{ kind: 'metric', name: 'cls', value: 0.15, unit: 'score' }],
        },
        {
          id: 'real-console-error',
          profileId: id,
          severity: 'error',
          category: 'console-errors',
          message: 'TypeError in checkout',
          timestamp: Date.now(),
          isClassified: false,
          evidence: [
            { kind: 'console', level: 'error', text: { untrusted: true, text: 'TypeError' } },
          ],
        },
      ])
    );

    const report = await engine.executeTests({
      url: 'https://example.com',
      profiles: ['desktop'],
      concurrency: false,
      computeVisualDiffs: false,
      suppressions: [
        {
          ruleId: 'known-banner-issue',
          reason: 'Scheduled redesign next sprint',
        },
      ],
    });

    expect(report.summary.suppressedFindings).toBe(1);
    expect(report.summary.totalFindings).toBe(1);
    expect(report.summary.findingsBySeverity.warning).toBe(0);
    expect(report.summary.findingsBySeverity.error).toBe(1);
    expect(report.summary.resilienceScore).toBeLessThan(100);
    expect(report.summary.grade).toBeDefined();
    expect(report.summary.categoryScores?.['console-errors']).toBeLessThan(100);
  });
});
