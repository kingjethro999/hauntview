import type { Page } from 'playwright';
import { SecurityHygieneProfile } from '../security-hygiene';

jest.mock('../navigation', () => ({
  navigateResilient: jest.fn(async (page: { __emitResponses?: () => void }) => {
    page.__emitResponses?.();
  }),
}));

interface MockResponseSpec {
  url: string;
  isNavigation: boolean;
  resourceType: string;
  headers: Record<string, string>;
  headersArray?: Array<{ name: string; value: string }>;
}

function createMockPage(
  responses: MockResponseSpec[],
  evaluateResult: { total: number; unsafeCount: number; sample: string } = {
    total: 0,
    unsafeCount: 0,
    sample: '',
  }
): Page {
  const listeners: Record<string, Array<(arg: unknown) => void>> = {};

  const mockPage: Record<string, unknown> = {
    on: jest.fn((event: string, cb: (arg: unknown) => void): Record<string, unknown> => {
      if (!listeners[event]) listeners[event] = [];
      listeners[event].push(cb);
      return mockPage;
    }),
    evaluate: jest.fn(async () => evaluateResult),
    context: jest.fn(() => ({
      browser: () => ({ version: () => '120.0.0' }),
    })),
    __emitResponses: () => {
      for (const spec of responses) {
        const fakeResponse = {
          url: () => spec.url,
          headers: () => spec.headers,
          headersArray: spec.headersArray ? async () => spec.headersArray! : undefined,
          request: () => ({
            isNavigationRequest: () => spec.isNavigation,
            resourceType: () => spec.resourceType,
          }),
        };
        for (const cb of listeners.response || []) {
          cb(fakeResponse);
        }
      }
    },
  };

  return mockPage as unknown as Page;
}

describe('SecurityHygieneProfile', () => {
  it('suppresses missing-xfo when CSP contains frame-ancestors and emits info for missing PP/COOP', async () => {
    const page = createMockPage([
      {
        url: 'https://example.com/',
        isNavigation: true,
        resourceType: 'document',
        headers: {
          'content-security-policy': "default-src 'self'; frame-ancestors 'none'",
          'strict-transport-security': 'max-age=63072000',
          'x-content-type-options': 'nosniff',
          'referrer-policy': 'strict-origin-when-cross-origin',
        },
      },
    ]);

    const profile = new SecurityHygieneProfile('security-hygiene', 'Security Hygiene');
    const result = await profile.execute(page, 'https://example.com/');

    expect(result.success).toBe(true);
    const ids = result.findings.map((f) => f.id);
    expect(ids).not.toContain('security-hygiene-security-hygiene.missing-xfo');
    expect(ids).toContain('security-hygiene-security-hygiene.missing-permissions-policy');
    expect(ids).toContain('security-hygiene-security-hygiene.missing-coop');

    for (const f of result.findings) {
      expect(f.severity).not.toBe('error');
      expect(f.evidence.length).toBeGreaterThan(0);
    }
  });

  it('flags weak CSP, insecure cookies (without leaking secrets), reverse tabnabbing, and mixed content without error severity', async () => {
    const secretSessionValue = 'super_secret_token_do_not_leak_999';
    const page = createMockPage(
      [
        {
          url: 'https://example.com/',
          isNavigation: true,
          resourceType: 'document',
          headers: {
            'content-security-policy': "default-src * 'unsafe-eval'",
            'strict-transport-security': 'max-age=31536000',
            'x-content-type-options': 'nosniff',
            'referrer-policy': 'no-referrer',
            'x-frame-options': 'DENY',
            'permissions-policy': 'geolocation=()',
            'cross-origin-opener-policy': 'same-origin',
          },
          headersArray: [{ name: 'set-cookie', value: `sid=${secretSessionValue}; Path=/` }],
        },
        {
          url: 'http://cdn.example.com/script.js',
          isNavigation: false,
          resourceType: 'script',
          headers: {},
        },
      ],
      {
        total: 1,
        unsafeCount: 1,
        sample: '<a href="https://ext.example.com" target="_blank">External</a>',
      }
    );

    const profile = new SecurityHygieneProfile('security-hygiene', 'Security Hygiene');
    const result = await profile.execute(page, 'https://example.com/');

    const serialized = JSON.stringify(result.findings);
    expect(serialized).not.toContain(secretSessionValue);

    const weakCsp = result.findings.find((f) => f.id.endsWith('weak-csp'));
    expect(weakCsp?.severity).toBe('warning');

    const cookieFinding = result.findings.find((f) => f.id.endsWith('insecure-cookie'));
    expect(cookieFinding?.severity).toBe('warning');
    expect(JSON.stringify(cookieFinding?.evidence)).toContain(
      'sid: missing HttpOnly, SameSite, Secure'
    );

    const tabnabbing = result.findings.find((f) => f.id.endsWith('reverse-tabnabbing'));
    expect(tabnabbing?.severity).toBe('info');
    expect(tabnabbing?.evidence[0]?.kind).toBe('dom');

    const mixed = result.findings.find((f) => f.id.endsWith('mixed-content'));
    expect(mixed?.severity).toBe('warning');
    expect(
      mixed?.evidence.some(
        (e) => e.kind === 'request' && e.url === 'http://cdn.example.com/script.js'
      )
    ).toBe(true);

    for (const f of result.findings) {
      expect(f.severity).not.toBe('error');
    }
  });
});
