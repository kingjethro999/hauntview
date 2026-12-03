import type { Page } from 'playwright';
import { PerformanceProfile } from '../performance';

jest.mock('../navigation', () => ({
  navigateResilient: jest.fn(async () => {}),
}));

interface MockVitalsInput {
  fcp?: number | null;
  lcp?: number | null;
  cls?: number;
  tbt?: number;
  ttfb?: number | null;
  tti?: number | null;
  domNodeCount?: number;
  resourceCount?: number;
  totalResourceSize?: number;
}

function createMockPerformancePage(
  vitalsInput: MockVitalsInput,
  unminifiedCount = 0,
  renderBlockingCount = 0
): Page {
  const fullVitals = {
    fcp: vitalsInput.fcp ?? 500,
    lcp: vitalsInput.lcp ?? 1200,
    cls: vitalsInput.cls ?? 0.02,
    tbt: vitalsInput.tbt ?? 50,
    ttfb: vitalsInput.ttfb ?? 120,
    tti: vitalsInput.tti ?? null,
    domNodeCount: vitalsInput.domNodeCount ?? 250,
    resourceCount: vitalsInput.resourceCount ?? 18,
    totalResourceSize: vitalsInput.totalResourceSize ?? 450_000,
  };

  let evalCall = 0;
  const evaluate = jest.fn(async () => {
    evalCall++;
    if (evalCall === 1) return fullVitals;
    if (evalCall === 2) return unminifiedCount;
    return renderBlockingCount;
  });

  return {
    evaluate,
    context: jest.fn(() => ({
      browser: () => ({ version: () => '124.0.0' }),
    })),
  } as unknown as Page;
}

describe('PerformanceProfile', () => {
  it('returns zero findings and reports chromium browserEngine on healthy vitals', async () => {
    const page = createMockPerformancePage({});
    const profile = new PerformanceProfile('performance', 'Performance');
    const result = await profile.execute(page, 'https://example.com');

    expect(result.success).toBe(true);
    expect(result.findings).toHaveLength(0);
    expect(result.metadata.browserEngine).toBe('chromium');
  });

  it('emits warning and error findings with metric evidence for TTFB, TBT, DOM size, and CWV', async () => {
    const page = createMockPerformancePage({
      ttfb: 950,
      tbt: 720,
      domNodeCount: 3200,
      fcp: 2100,
      lcp: 4300,
      cls: 0.31,
    });

    const profile = new PerformanceProfile('performance', 'Performance');
    const result = await profile.execute(page, 'https://example.com');

    expect(result.success).toBe(false);

    const byId = new Map(result.findings.map((f) => [f.id, f]));
    expect(byId.get('performance-ttfb-slow')?.severity).toBe('warning');
    expect(byId.get('performance-tbt-high')?.severity).toBe('error');
    expect(byId.get('performance-dom-size')?.severity).toBe('error');
    expect(byId.get('performance-fcp-slow')?.severity).toBe('warning');
    expect(byId.get('performance-lcp-slow')?.severity).toBe('error');
    expect(byId.get('performance-cls-high')?.severity).toBe('error');

    for (const f of result.findings) {
      expect(f.evidence[0]?.kind).toBe('metric');
    }
  });

  it('distinguishes critical vs warning thresholds for TTFB > 1800 and DOM > 1500', async () => {
    const page = createMockPerformancePage({
      ttfb: 2100,
      tbt: 260,
      domNodeCount: 1800,
    });

    const profile = new PerformanceProfile('performance', 'Performance');
    const result = await profile.execute(page, 'https://example.com');

    const byId = new Map(result.findings.map((f) => [f.id, f]));
    expect(byId.get('performance-ttfb-slow')?.severity).toBe('error');
    expect(byId.get('performance-tbt-high')?.severity).toBe('warning');
    expect(byId.get('performance-dom-size')?.severity).toBe('warning');
  });
});
