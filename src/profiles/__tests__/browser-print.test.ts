import type { Page } from 'playwright';
import { BrowserPrintProfile } from '../browser-print';

jest.mock('../navigation', () => ({
  navigateResilient: jest.fn(async () => undefined),
}));

function createMockPage(auditResult: unknown) {
  const emulateMedia = jest.fn(async () => undefined);
  const page = {
    emulateMedia,
    evaluate: jest.fn(async () => auditResult),
    context: jest.fn(() => ({
      browser: () => ({ version: () => '124.0' }),
    })),
  } as unknown as Page;

  return { page, emulateMedia };
}

describe('BrowserPrintProfile', () => {
  it('passes cleanly when print content renders within 794px and restores screen media', async () => {
    const { page, emulateMedia } = createMockPage({
      visibleTextLength: 420,
      scrollWidthPx: 720,
      fixedElementSelectors: [],
      brokenImageSrcs: [],
    });

    const profile = new BrowserPrintProfile();
    const res = await profile.execute(page, 'https://example.com');

    expect(res.success).toBe(true);
    expect(res.findings).toHaveLength(0);
    expect(emulateMedia.mock.calls).toEqual([[{ media: 'print' }], [{ media: 'screen' }]]);
  });

  it('flags empty print output, horizontal print overflow, fixed elements, and broken print images', async () => {
    const { page, emulateMedia } = createMockPage({
      visibleTextLength: 5,
      scrollWidthPx: 1100,
      fixedElementSelectors: ['header#sticky-bar'],
      brokenImageSrcs: ['/missing-chart.png'],
    });

    const profile = new BrowserPrintProfile();
    const res = await profile.execute(page, 'https://example.com');

    expect(res.success).toBe(false);
    const ids = res.findings.map((f) => f.id);
    expect(ids).toContain('browser-print-empty-print');
    expect(ids).toContain('browser-print-print-overflow');
    expect(ids).toContain('browser-print-fixed-in-print');
    expect(ids).toContain('browser-print-broken-print-images');
    expect(emulateMedia).toHaveBeenLastCalledWith({ media: 'screen' });
  });
});
