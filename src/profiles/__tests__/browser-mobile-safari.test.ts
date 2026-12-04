import type { Page } from 'playwright';
import { BrowserMobileSafariProfile } from '../browser-mobile-safari';

jest.mock('../navigation', () => ({
  navigateResilient: jest.fn(async (page: { __emit?: () => void }) => {
    page.__emit?.();
  }),
}));

function createMockPage(
  auditResult: unknown,
  consoleMsgs: Array<{ type: string; text: string }> = []
): Page {
  const listeners: Record<string, Array<(arg: unknown) => void>> = {};
  const mockPage: Record<string, unknown> = {
    on: jest.fn((event: string, cb: (arg: unknown) => void) => {
      listeners[event] = listeners[event] || [];
      listeners[event].push(cb);
    }),
    off: jest.fn((event: string, cb: (arg: unknown) => void) => {
      if (listeners[event]) {
        listeners[event] = listeners[event].filter((fn) => fn !== cb);
      }
    }),
    evaluate: jest.fn(async () => auditResult),
    context: jest.fn(() => ({
      browser: () => ({ version: () => '18.0' }),
    })),
    __emit: () => {
      for (const msg of consoleMsgs) {
        for (const cb of listeners.console || []) {
          cb({ type: () => msg.type, text: () => msg.text });
        }
      }
    },
  };
  return mockPage as unknown as Page;
}

describe('BrowserMobileSafariProfile', () => {
  it('passes cleanly when no iOS WebKit layout or runtime issues exist', async () => {
    const page = createMockPage({
      smallFontInputs: [],
      unsafe100vhCount: 0,
      fixedBottomNoSafeArea: [],
      horizontalOverflowPx: 0,
    });

    const profile = new BrowserMobileSafariProfile();
    const res = await profile.execute(page, 'https://example.com');

    expect(res.success).toBe(true);
    expect(res.findings).toHaveLength(0);
    expect(res.metadata.browserEngine).toBe('webkit');
  });

  it('detects small input font-size zoom triggers, 100vh, safe-area omission, overflow, and console errors', async () => {
    const page = createMockPage(
      {
        smallFontInputs: [{ selector: 'input#email', fontSize: 13 }],
        unsafe100vhCount: 2,
        fixedBottomNoSafeArea: ['footer#cta'],
        horizontalOverflowPx: 48,
      },
      [{ type: 'error', text: 'SyntaxError: invalid regex group in iOS Safari' }]
    );

    const profile = new BrowserMobileSafariProfile();
    const res = await profile.execute(page, 'https://example.com');

    expect(res.success).toBe(false);
    const ids = res.findings.map((f) => f.id);
    expect(ids).toContain('browser-mobile-safari-ios-input-zoom');
    expect(ids).toContain('browser-mobile-safari-unsafe-100vh');
    expect(ids).toContain('browser-mobile-safari-safe-area-bottom');
    expect(ids).toContain('browser-mobile-safari-horizontal-overflow');
    expect(ids).toContain('browser-mobile-safari-console-errors');

    for (const f of res.findings) {
      expect(f.evidence.length).toBeGreaterThanOrEqual(1);
    }
  });
});
