import type { Browser } from 'playwright';
import { BrowserPrivacyStrictProfile } from '../browser-privacy-strict';

jest.mock('../navigation', () => ({
  navigateResilient: jest.fn(async (page: { __emit?: () => void }) => {
    page.__emit?.();
  }),
}));

function createMockBrowser(options: {
  auditResult: unknown;
  pageErrors?: string[];
  consoleErrors?: string[];
}) {
  const listeners: Record<string, Array<(arg: unknown) => void>> = {};
  const closeContext = jest.fn(async () => undefined);
  const addInitScript = jest.fn(async () => undefined);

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
    evaluate: jest.fn(async () => options.auditResult),
    __emit: () => {
      for (const errText of options.pageErrors || []) {
        for (const cb of listeners.pageerror || []) {
          cb(new Error(errText));
        }
      }
      for (const msgText of options.consoleErrors || []) {
        for (const cb of listeners.console || []) {
          cb({ type: () => 'error', text: () => msgText });
        }
      }
    },
  };

  const mockBrowser = {
    version: () => '124.0',
    newContext: jest.fn(async () => ({
      addInitScript,
      newPage: async () => mockPage,
      close: closeContext,
    })),
  } as unknown as Browser;

  return { mockBrowser, closeContext, addInitScript };
}

describe('BrowserPrivacyStrictProfile', () => {
  it('passes cleanly when page handles denied Web Storage without crashing or rendering blank', async () => {
    const { mockBrowser, closeContext, addInitScript } = createMockBrowser({
      auditResult: { textLength: 240, storageBlockedActive: true },
    });

    const profile = new BrowserPrivacyStrictProfile();
    const res = await profile.execute(mockBrowser, 'https://example.com');

    expect(res.success).toBe(true);
    expect(res.findings).toHaveLength(0);
    expect(addInitScript).toHaveBeenCalledTimes(1);
    expect(closeContext).toHaveBeenCalledTimes(1);
  });

  it('detects uncaught SecurityError crashes, blank renders, and console errors when storage is blocked', async () => {
    const { mockBrowser, closeContext } = createMockBrowser({
      auditResult: { textLength: 0, storageBlockedActive: true },
      pageErrors: ['SecurityError: localStorage access denied by strict privacy policy'],
      consoleErrors: ['Failed to hydrate user prefs from sessionStorage'],
    });

    const profile = new BrowserPrivacyStrictProfile();
    const res = await profile.execute(mockBrowser, 'https://example.com');

    expect(res.success).toBe(false);
    const ids = res.findings.map((f) => f.id);
    expect(ids).toContain('browser-privacy-strict-uncaught-storage-crash');
    expect(ids).toContain('browser-privacy-strict-blank-render');
    expect(ids).toContain('browser-privacy-strict-console-errors');
    expect(closeContext).toHaveBeenCalledTimes(1);
  });
});
