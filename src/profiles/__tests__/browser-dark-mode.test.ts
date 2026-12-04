import type { Browser } from 'playwright';
import { BrowserDarkModeProfile } from '../browser-dark-mode';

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

describe('BrowserDarkModeProfile', () => {
  it('passes cleanly when dark surface adapts and contrast is healthy', async () => {
    const { mockBrowser, closeContext } = createMockBrowser({
      prefersDarkMatched: true,
      bodyBackground: 'rgb(18, 18, 22)',
      bodyColor: 'rgb(240, 240, 245)',
      bodyStaysPureWhite: false,
      lowContrastSamples: [],
      transparentImagesOnDarkBg: [],
    });

    const profile = new BrowserDarkModeProfile();
    const res = await profile.execute(mockBrowser, 'https://example.com');

    expect(res.success).toBe(true);
    expect(res.findings).toHaveLength(0);
    expect(closeContext).toHaveBeenCalledTimes(1);
    expect((mockBrowser.newContext as jest.Mock).mock.calls[0][0]).toMatchObject({
      colorScheme: 'dark',
    });
  });

  it('detects pure white fallback, low contrast, transparent dark-bg images, and console errors', async () => {
    const { mockBrowser, closeContext } = createMockBrowser(
      {
        prefersDarkMatched: true,
        bodyBackground: 'rgb(255, 255, 255)',
        bodyColor: 'rgb(200, 200, 200)',
        bodyStaysPureWhite: true,
        lowContrastSamples: [
          { selector: 'p#lead', ratio: 1.8, fg: 'rgb(200,200,200)', bg: 'rgb(255,255,255)' },
        ],
        transparentImagesOnDarkBg: ['/logo-dark.png'],
      },
      [{ type: 'error', text: 'Theme token missing in dark mode' }]
    );

    const profile = new BrowserDarkModeProfile();
    const res = await profile.execute(mockBrowser, 'https://example.com');

    expect(res.success).toBe(false);
    const ids = res.findings.map((f) => f.id);
    expect(ids).toContain('browser-dark-mode-no-dark-adaptation');
    expect(ids).toContain('browser-dark-mode-low-contrast');
    expect(ids).toContain('browser-dark-mode-transparent-img-dark-bg');
    expect(ids).toContain('browser-dark-mode-console-errors');
    expect(closeContext).toHaveBeenCalledTimes(1);
  });
});
