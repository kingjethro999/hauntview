import { describe, it, expect, jest } from '@jest/globals';
import type { Page } from 'playwright';
import { BrowserWebKitProfile } from '../browser-webkit';
import { ProfileManager } from '../../core/profile-manager';

function createMockPage(
  evaluateResult: unknown,
  consoleMsgs: Array<{ type: string; text: string }> = []
) {
  const listeners: Record<string, Array<(arg: unknown) => void>> = {};
  return {
    on: jest.fn((event: string, cb: (arg: unknown) => void) => {
      listeners[event] = listeners[event] || [];
      listeners[event].push(cb);
    }),
    off: jest.fn((event: string, cb: (arg: unknown) => void) => {
      if (listeners[event]) {
        listeners[event] = listeners[event].filter((fn) => fn !== cb);
      }
    }),
    goto: jest.fn(async () => {
      for (const msg of consoleMsgs) {
        for (const cb of listeners.console || []) {
          cb({ type: () => msg.type, text: () => msg.text });
        }
      }
      return null;
    }),
    waitForLoadState: jest.fn(async () => undefined),
    evaluate: jest.fn(async () => evaluateResult),
    context: jest.fn(() => ({
      browser: () => ({ version: () => '17.4' }),
    })),
  } as unknown as Page;
}

describe('BrowserWebKitProfile', () => {
  it('detects missing -webkit-backdrop-filter, unsafe 100vh, sticky overflow trap, and console errors', async () => {
    const page = createMockPage(
      {
        missingWebkitBackdrop: true,
        missingWebkitUserSelect: true,
        unsafe100vhCount: 2,
        brokenStickySelectors: ['header#nav'],
      },
      [{ type: 'error', text: 'WebKit TypeError: undefined is not an object' }]
    );

    const profile = new BrowserWebKitProfile('browser-webkit', 'Browser - WebKit');
    const result = await profile.execute(page, 'https://example.com');

    expect(result.metadata.browserEngine).toBe('webkit');
    expect(result.success).toBe(false);
    expect(result.findings.some((f) => f.id.includes('webkit-backdrop-filter'))).toBe(true);
    expect(result.findings.some((f) => f.id.includes('webkit-user-select'))).toBe(true);
    expect(result.findings.some((f) => f.id.includes('unsafe-100vh'))).toBe(true);
    expect(result.findings.some((f) => f.id.includes('sticky-overflow-hidden'))).toBe(true);
    expect(result.findings.some((f) => f.id.includes('console-errors'))).toBe(true);

    for (const f of result.findings) {
      expect(f.evidence.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('passes cleanly when no WebKit compatibility issues are detected', async () => {
    const page = createMockPage({
      missingWebkitBackdrop: false,
      missingWebkitUserSelect: false,
      unsafe100vhCount: 0,
      brokenStickySelectors: [],
    });

    const profile = new BrowserWebKitProfile();
    const result = await profile.execute(page, 'https://example.com');

    expect(result.success).toBe(true);
    expect(result.findings).toHaveLength(0);
  });
});

describe('ProfileManager registration and resolution', () => {
  it('registers console-errors and resolves full and accessibility aliases', () => {
    const pm = new ProfileManager();
    expect(pm.getProfile('console-errors')).toBeDefined();

    const all = pm.resolveProfileIds(['full']);
    expect(all.length).toBe(pm.getEnabledProfiles().length);
    expect(all.some((p) => p.id === 'console-errors')).toBe(true);

    const a11y = pm.resolveProfileIds(['accessibility']);
    expect(a11y.map((p) => p.id).sort()).toEqual([
      'a11y-cognitive',
      'a11y-keyboard',
      'a11y-screenreader',
      'a11y-visual',
    ]);
  });
});
