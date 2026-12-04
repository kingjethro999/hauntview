import type { Browser } from 'playwright';
import { BrowserZoomReflowProfile } from '../browser-zoom-reflow';

jest.mock('../navigation', () => ({
  navigateResilient: jest.fn(async () => undefined),
}));

function createMockBrowser(auditResult: unknown) {
  const closeContext = jest.fn(async () => undefined);
  const mockPage = {
    evaluate: jest.fn(async () => auditResult),
  };
  const mockBrowser = {
    version: () => '124.0',
    newContext: jest.fn(async () => ({
      newPage: async () => mockPage,
      close: closeContext,
    })),
  } as unknown as Browser;

  return { mockBrowser, closeContext };
}

describe('BrowserZoomReflowProfile', () => {
  it('passes cleanly when 320px reflow and 200% zoom produce no overflow or text clipping', async () => {
    const { mockBrowser, closeContext } = createMockBrowser({
      reflowOverflowPx: 0,
      offscreenControls: [],
      clippedTextContainersAfterZoom: [],
      zoomOverflowPx: 0,
    });

    const profile = new BrowserZoomReflowProfile();
    const res = await profile.execute(mockBrowser, 'https://example.com');

    expect(res.success).toBe(true);
    expect(res.findings).toHaveLength(0);
    expect(closeContext).toHaveBeenCalledTimes(1);
    expect((mockBrowser.newContext as jest.Mock).mock.calls[0][0]).toMatchObject({
      viewport: { width: 320, height: 640 },
    });
  });

  it('flags 320px reflow overflow, offscreen controls, clipped text containers, and 200% overflow', async () => {
    const { mockBrowser, closeContext } = createMockBrowser({
      reflowOverflowPx: 64,
      offscreenControls: ['button#next'],
      clippedTextContainersAfterZoom: ['div#hero-card'],
      zoomOverflowPx: 92,
    });

    const profile = new BrowserZoomReflowProfile();
    const res = await profile.execute(mockBrowser, 'https://example.com');

    expect(res.success).toBe(false);
    const ids = res.findings.map((f) => f.id);
    expect(ids).toContain('browser-zoom-reflow-reflow-overflow');
    expect(ids).toContain('browser-zoom-reflow-offscreen-controls');
    expect(ids).toContain('browser-zoom-reflow-zoom-clipped-text');
    expect(ids).toContain('browser-zoom-reflow-zoom-overflow');
    expect(closeContext).toHaveBeenCalledTimes(1);
  });
});
