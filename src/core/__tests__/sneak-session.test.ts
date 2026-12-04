import type { Browser, Page } from 'playwright';
import { SneakSessionManager } from '../sneak-session';
import type { SneakAction } from '../sneak-types';

type ListenerMap = Map<string, Array<(...args: unknown[]) => void>>;

interface HarnessState {
  currentUrl: string;
  title: string;
  bodyText: string;
  visibleSelectors: Set<string>;
  domAuditPayload: {
    overflowPx: number;
    missingAltImages: Array<{ selector: string; snippet: string }>;
    unlabeledInputs: Array<{ selector: string; snippet: string }>;
    emptyInteractive: Array<{ selector: string; snippet: string }>;
    smallTouchTargets: Array<{ selector: string; width: number; height: number }>;
    unsafeBlankLinks: Array<{ selector: string; snippet: string }>;
  };
  clicks: string[];
  fills: Array<{ selector: string; value: string }>;
  typed: Array<{ selector: string; text: string }>;
  presses: string[];
  selects: Array<{ selector: string; values: string | string[] }>;
  hovers: string[];
  scrolled: boolean;
}

function createFakeBrowserHarness(initialState?: Partial<HarnessState>): {
  browser: Browser;
  state: HarnessState;
  emitConsole: (type: 'error' | 'warning' | 'log', text: string) => void;
  emitPageError: (message: string) => void;
  emitResponse: (url: string, status: number, method?: string) => void;
  emitRequestFailed: (url: string, errorText: string, method?: string) => void;
  onFillHook?: (selector: string) => void;
  setOnFillHook: (cb: ((selector: string) => void) | undefined) => void;
  setOnClickHook: (cb: ((selector: string) => void) | undefined) => void;
} {
  let fillHook: ((selector: string) => void) | undefined;
  let clickHook: ((selector: string) => void) | undefined;
  const listeners: ListenerMap = new Map();
  const state: HarnessState = {
    currentUrl: 'https://example.com/app',
    title: 'Example App',
    bodyText: 'Welcome to HauntView checkout dashboard',
    visibleSelectors: new Set(['#submit-btn', '#status-banner']),
    domAuditPayload: {
      overflowPx: 18,
      missingAltImages: [{ selector: '#hero-img', snippet: '<img id="hero-img" src="/a.png">' }],
      unlabeledInputs: [{ selector: '#email', snippet: '<input id="email">' }],
      emptyInteractive: [{ selector: '#icon-btn', snippet: '<button id="icon-btn"></button>' }],
      smallTouchTargets: [{ selector: '#tiny-link', width: 28, height: 24 }],
      unsafeBlankLinks: [
        { selector: '#ext', snippet: '<a id="ext" target="_blank" href="https://other.test">' },
      ],
    },
    clicks: [],
    fills: [],
    typed: [],
    presses: [],
    selects: [],
    hovers: [],
    scrolled: false,
    ...initialState,
  };

  const emit = (event: string, ...args: unknown[]): void => {
    for (const cb of listeners.get(event) ?? []) {
      cb(...args);
    }
  };

  const fakePage = {
    url: () => state.currentUrl,
    title: async () => state.title,
    goto: async (url: string) => {
      state.currentUrl = url;
      return { status: () => 200 };
    },
    on: (event: string, cb: (...args: unknown[]) => void) => {
      const arr = listeners.get(event) ?? [];
      arr.push(cb);
      listeners.set(event, arr);
    },
    off: (event: string, cb: (...args: unknown[]) => void) => {
      const arr = listeners.get(event) ?? [];
      listeners.set(
        event,
        arr.filter((item) => item !== cb)
      );
    },
    waitForTimeout: async () => undefined,
    waitForLoadState: async () => undefined,
    screenshot: async () => Buffer.from('fake-png-bytes'),
    keyboard: {
      press: async (key: string) => {
        state.presses.push(key);
      },
    },
    locator: (selector: string) => {
      const node = {
        first: () => node,
        click: async () => {
          state.clicks.push(selector);
          clickHook?.(selector);
        },
        fill: async (value: string) => {
          state.fills.push({ selector, value });
          fillHook?.(selector);
        },
        pressSequentially: async (text: string) => {
          state.typed.push({ selector, text });
        },
        press: async (key: string) => {
          state.presses.push(`${selector}:${key}`);
        },
        selectOption: async (values: string | string[]) => {
          state.selects.push({ selector, values });
        },
        hover: async () => {
          state.hovers.push(selector);
        },
        scrollIntoViewIfNeeded: async () => {
          state.scrolled = true;
        },
        waitFor: async () => undefined,
        isVisible: async () => state.visibleSelectors.has(selector),
        isHidden: async () => !state.visibleSelectors.has(selector),
        innerText: async () => state.bodyText,
      };
      return node;
    },
    evaluate: async (fn: (...args: unknown[]) => unknown, arg?: unknown) => {
      const fnSrc = fn.toString();
      if (fnSrc.includes('missingAltImages')) {
        return state.domAuditPayload;
      }
      if (fnSrc.includes('interactiveElements')) {
        return {
          scrollHeight: 1200,
          scrollWidth: 400,
          horizontalOverflowPx: 0,
          landmarks: [{ tag: 'main', role: 'main', label: 'Primary content' }],
          interactiveElements: [
            {
              tag: 'button',
              id: 'submit-btn',
              type: 'submit',
              text: 'Submit Order',
              selector: '#submit-btn',
              disabled: false,
            },
          ],
          rawBodyText: arg === false ? '' : state.bodyText,
        };
      }
      if (fnSrc.includes('window.scroll')) {
        state.scrolled = true;
        return undefined;
      }
      return state.bodyText;
    },
  } as unknown as Page;

  const fakeContext = {
    newPage: async () => fakePage,
    close: async () => undefined,
  };

  const fakeBrowser = {
    newContext: async () => fakeContext,
    close: async () => undefined,
    isConnected: () => true,
  } as unknown as Browser;

  return {
    browser: fakeBrowser,
    state,
    emitConsole: (type, text) => emit('console', { type: () => type, text: () => text }),
    emitPageError: (message) => emit('pageerror', new Error(message)),
    emitResponse: (url, status, method = 'GET') =>
      emit('response', {
        status: () => status,
        url: () => url,
        request: () => ({ method: () => method, resourceType: () => 'xhr' }),
      }),
    emitRequestFailed: (url, errorText, method = 'POST') =>
      emit('requestfailed', {
        url: () => url,
        method: () => method,
        resourceType: () => 'fetch',
        failure: () => ({ errorText }),
      }),
    setOnFillHook: (cb) => {
      fillHook = cb;
    },
    setOnClickHook: (cb) => {
      clickHook = cb;
    },
  };
}

describe('SneakSessionManager', () => {
  const activeManagers: SneakSessionManager[] = [];

  afterEach(async () => {
    while (activeManagers.length > 0) {
      const mgr = activeManagers.pop()!;
      await mgr.closeAll();
    }
  });

  it('blocks unsafe SSRF URLs on startSession and mid-session goto', async () => {
    const harness = createFakeBrowserHarness();
    const mgr = new SneakSessionManager({
      launchBrowser: async () => harness.browser,
    });
    activeManagers.push(mgr);

    await expect(
      mgr.startSession({ url: 'http://169.254.169.254/latest/meta-data' })
    ).rejects.toThrow(/Invalid or unsafe sneak target URL/);

    const session = await mgr.startSession({ url: 'https://example.com/app' });
    await expect(
      mgr.act(session.sessionId, { type: 'goto', url: 'http://169.254.169.254/metadata' })
    ).rejects.toThrow(/Invalid or unsafe sneak goto URL/);
  });

  it('enforces maxSessions cap and lists active sessions cleanly', async () => {
    const mgr = new SneakSessionManager({
      maxSessions: 2,
      launchBrowser: async () => createFakeBrowserHarness().browser,
    });
    activeManagers.push(mgr);

    const s1 = await mgr.startSession({ url: 'https://example.com/one' });
    await mgr.startSession({ url: 'https://example.com/two' });

    expect(mgr.listSessions()).toHaveLength(2);
    await expect(mgr.startSession({ url: 'https://example.com/three' })).rejects.toThrow(
      /Maximum concurrent sneak sessions reached/
    );

    expect(await mgr.closeSession(s1.sessionId)).toBe(true);
    expect(await mgr.closeSession(s1.sessionId)).toBe(false);
    expect(mgr.listSessions()).toHaveLength(1);
  });

  it('executes deterministic actions, assertions, and isolates per-step telemetry deltas', async () => {
    const harness = createFakeBrowserHarness();
    const mgr = new SneakSessionManager({
      launchBrowser: async () => harness.browser,
    });
    activeManagers.push(mgr);

    const summary = await mgr.startSession({ url: 'https://example.com/app' });
    const id = summary.sessionId;

    // Emit a pre-step console error before step 1, then emit another during fillStep
    // so step 1 captures only the in-step error and step 2 has a clean delta.
    harness.emitConsole('error', 'Pre-step console noise');
    harness.setOnFillHook(() => {
      harness.emitConsole('error', 'Step-scoped console boom');
    });

    const fillStep = await mgr.act(id, { type: 'fill', selector: '#name', value: 'Jethro' });
    expect(fillStep.passed).toBe(true);
    expect(harness.state.fills).toEqual([{ selector: '#name', value: 'Jethro' }]);
    expect(fillStep.newConsoleErrors).toHaveLength(1);
    expect(fillStep.newConsoleErrors[0].text).toContain('Step-scoped console boom');

    const typeStep = await mgr.act(id, { type: 'type', selector: '#code', text: 'XYZ' });
    expect(typeStep.newConsoleErrors).toHaveLength(0);
    expect(harness.state.typed).toEqual([{ selector: '#code', text: 'XYZ' }]);

    harness.setOnClickHook(() => {
      harness.emitResponse('https://example.com/api/order', 500, 'POST');
    });
    const clickStep = await mgr.act(id, { type: 'click', selector: '#submit-btn' });
    harness.setOnClickHook(undefined);
    expect(clickStep.newFailedRequests).toHaveLength(1);
    expect(clickStep.newFailedRequests[0].status).toBe(500);

    await mgr.act(id, { type: 'press', selector: '#code', key: 'Enter' });
    await mgr.act(id, { type: 'select', selector: '#plan', values: 'pro' });
    await mgr.act(id, { type: 'hover', selector: '#submit-btn' });
    await mgr.act(id, { type: 'scroll', direction: 'down', amount: 300 });
    await mgr.act(id, { type: 'wait', ms: 10 });
    const snapStep = await mgr.act(id, { type: 'snapshot', includeText: true });

    expect(harness.state.presses).toContain('#code:Enter');
    expect(harness.state.selects).toEqual([{ selector: '#plan', values: 'pro' }]);
    expect(harness.state.hovers).toContain('#submit-btn');
    expect(harness.state.scrolled).toBe(true);
    expect(snapStep.snapshot?.interactiveElements).toHaveLength(1);

    // Passing & failing assertions without throwing
    const visOk = await mgr.act(id, {
      type: 'assert',
      assertion: 'visible',
      selector: '#submit-btn',
    });
    expect(visOk.passed).toBe(true);

    const hiddenFail = await mgr.act(id, {
      type: 'assert',
      assertion: 'hidden',
      selector: '#submit-btn',
    });
    expect(hiddenFail.passed).toBe(false);

    const textOk = await mgr.act(id, {
      type: 'assert',
      assertion: 'textContains',
      expected: 'checkout dashboard',
    });
    expect(textOk.passed).toBe(true);

    const consoleAssertFail = await mgr.act(id, {
      type: 'assert',
      assertion: 'noConsoleErrors',
    });
    expect(consoleAssertFail.passed).toBe(false);

    const networkAssertFail = await mgr.act(id, {
      type: 'assert',
      assertion: 'noFailedRequests',
    });
    expect(networkAssertFail.passed).toBe(false);
  });

  it('runs inspect, live auditCurrentPage with strict evidence invariant, and scripted runScript', async () => {
    const harness = createFakeBrowserHarness();
    const mgr = new SneakSessionManager({
      launchBrowser: async () => harness.browser,
    });
    activeManagers.push(mgr);

    const session = await mgr.startSession({
      url: 'https://example.com/app',
      viewport: { width: 375, height: 812 },
    });
    const id = session.sessionId;

    harness.emitPageError('Uncaught ReferenceError: brokenHandler is not defined');
    harness.emitRequestFailed('https://example.com/api/pay', 'net::ERR_FAILED');

    const snapshot = await mgr.inspect(id);
    expect(snapshot.url).toBe('https://example.com/app');
    expect(snapshot.landmarks).toHaveLength(1);

    const audit = await mgr.auditCurrentPage(id);
    expect(audit.findings.length).toBeGreaterThanOrEqual(6);
    for (const finding of audit.findings) {
      expect(finding.evidence.length).toBeGreaterThanOrEqual(1);
    }
    expect(audit.resilienceScore).toBeLessThan(100);
    expect(['A+', 'A', 'B', 'C', 'D', 'F']).toContain(audit.grade);

    const actions: SneakAction[] = [
      { type: 'assert', assertion: 'visible', selector: '#missing-element' },
      { type: 'click', selector: '#submit-btn' },
    ];
    const stopped = await mgr.runScript(id, actions, { stopOnFailure: true });
    expect(stopped.stoppedEarly).toBe(true);
    expect(stopped.allPassed).toBe(false);
    expect(stopped.steps).toHaveLength(1);
    expect(harness.state.clicks).toHaveLength(0);

    const continued = await mgr.runScript(id, actions, { stopOnFailure: false });
    expect(continued.stoppedEarly).toBe(false);
    expect(continued.steps).toHaveLength(2);
    expect(harness.state.clicks).toEqual(['#submit-btn']);
  });
});
