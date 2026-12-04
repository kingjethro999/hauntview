import type { Browser } from 'playwright';
import { BrowserForcedColorsProfile } from '../browser-forced-colors';

jest.mock('../navigation', () => ({
  navigateResilient: jest.fn(async (page: { __emit?: () => void }) => {
    page.__emit?.();
  }),
}));

function createMockBrowser(
  evaluateResult: unknown,
  consoleMsgs: Array<{ type: string; text: string }> = []
) {
  const listeners: Record<string, Array<(arg: unknown) => void>> = {};
  const closeContext = jest.fn(async () => undefined);

  const mockPage = {
    on: jest.fn((event: string, cb: (arg: unknown) => void) => {
      listeners[event] = listeners[event] || [];
      listeners[event].push(cb);
    }),
    off: jest.fn((event: string, cb: (arg: unknown) => void) => {
      if (listeners[event]) {
        listeners[event] = listeners[event].filter((fn) => fn !== cb);
      }
    }),
    evaluate: jest.fn(async () => evaluateResult),
    __emit: () => {
      for (const msg of consoleMsgs) {
        for (const cb of listeners.console || []) {
          cb({ type: () => msg.type, text: () => msg.text });
        }
      }
    },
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

describe('BrowserForcedColorsProfile', () => {
  it('passes cleanly when outlines, SVG currentColor, and borders conform', async () => {
    const { mockBrowser, closeContext } = createMockBrowser({
      forcedColorsMatched: true,
      missingOutlineControls: [],
      hardcodedSvgSelectors: [],
      boxShadowOnlyContainers: [],
    });

    const profile = new BrowserForcedColorsProfile();
    const res = await profile.execute(mockBrowser, 'https://example.com');

    expect(res.success).toBe(true);
    expect(res.findings).toHaveLength(0);
    expect(closeContext).toHaveBeenCalledTimes(1);
    expect((mockBrowser.newContext as jest.Mock).mock.calls[0][0]).toMatchObject({
      forcedColors: 'active',
    });
  });

  it('flags suppressed focus outlines, hardcoded SVGs, box-shadow-only containers, and errors', async () => {
    const { mockBrowser, closeContext } = createMockBrowser(
      {
        forcedColorsMatched: true,
        missingOutlineControls: ['button#submit'],
        hardcodedSvgSelectors: ['svg#brand'],
        boxShadowOnlyContainers: ['div#card'],
      },
      [{ type: 'error', text: 'High contrast canvas draw failure' }]
    );

    const profile = new BrowserForcedColorsProfile();
    const res = await profile.execute(mockBrowser, 'https://example.com');

    expect(res.success).toBe(false);
    const ids = res.findings.map((f) => f.id);
    expect(ids).toContain('browser-forced-colors-outline-suppressed');
    expect(ids).toContain('browser-forced-colors-hardcoded-svg');
    expect(ids).toContain('browser-forced-colors-box-shadow-boundaries');
    expect(ids).toContain('browser-forced-colors-console-errors');
    expect(closeContext).toHaveBeenCalledTimes(1);
  });
});
