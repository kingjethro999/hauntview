#!/usr/bin/env node
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/version.ts
var VERSION;
var init_version = __esm({
  "src/version.ts"() {
    "use strict";
    VERSION = "0.11.1";
  }
});

// src/core/browser-launch.ts
async function getChromiumLaunchOptions() {
  const isRender = process.env.RENDER === "true";
  const isCI = process.env.CI === "true";
  if ((isRender || isCI) && process.platform === "linux") {
    try {
      const { default: sparticuzChromium } = await import("@sparticuz/chromium");
      sparticuzChromium.setGraphicsMode = false;
      const executablePath = await sparticuzChromium.executablePath();
      const args = [
        ...sparticuzChromium.args,
        "--headless=new",
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--single-process",
        "--no-zygote"
      ];
      return {
        executablePath,
        args
      };
    } catch {
    }
  }
  return {
    executablePath: void 0,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"]
  };
}
var init_browser_launch = __esm({
  "src/core/browser-launch.ts"() {
    "use strict";
  }
});

// src/core/profile-manager.ts
var PROFILES, ProfileManager;
var init_profile_manager = __esm({
  "src/core/profile-manager.ts"() {
    "use strict";
    PROFILES = [
      // Device profiles (5)
      {
        id: "mobile-iphone15",
        name: "Mobile - iPhone 15",
        description: "Apple iPhone 15 Pro (390x844)",
        enabled: true,
        viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
        timeout: 3e4,
        retries: 2
      },
      {
        id: "mobile-android",
        name: "Mobile - Android",
        description: "Samsung Galaxy S23 (360x800)",
        enabled: true,
        viewport: { width: 360, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
        userAgent: "Mozilla/5.0 (Linux; Android 13; SM-S910B) AppleWebKit/537.36",
        timeout: 3e4,
        retries: 2
      },
      {
        id: "tablet-ipad",
        name: "Tablet - iPad Pro",
        description: 'iPad Pro 12.9" (1024x1366)',
        enabled: true,
        viewport: { width: 1024, height: 1366, deviceScaleFactor: 2, isMobile: false, hasTouch: true },
        userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
        timeout: 3e4,
        retries: 2
      },
      {
        id: "desktop-1080p",
        name: "Desktop - 1080p",
        description: "Standard desktop (1920x1080)",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0",
        timeout: 3e4,
        retries: 1
      },
      {
        id: "desktop-4k",
        name: "Desktop - 4K",
        description: "High-resolution desktop (3840x2160)",
        enabled: true,
        viewport: { width: 3840, height: 2160, isMobile: false, hasTouch: false },
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0",
        timeout: 3e4,
        retries: 1
      },
      // Accessibility profiles (4)
      {
        id: "a11y-screenreader",
        name: "Accessibility - Screen Reader",
        description: "Screen reader compatibility check",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        locale: "en-US",
        timeout: 3e4,
        retries: 2
      },
      {
        id: "a11y-keyboard",
        name: "Accessibility - Keyboard Navigation",
        description: "Keyboard-only navigation support",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 2
      },
      {
        id: "a11y-visual",
        name: "Accessibility - Visual Impairment",
        description: "Visual impairment simulation (high contrast)",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 2
      },
      {
        id: "a11y-cognitive",
        name: "Accessibility - Cognitive Load",
        description: "Cognitive accessibility check",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 2
      },
      // Localization profiles (3)
      {
        id: "i18n-rtl",
        name: "Internationalization - RTL",
        description: "Right-to-left language support (Arabic)",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        locale: "ar-SA",
        timezone: "Asia/Riyadh",
        timeout: 3e4,
        retries: 2
      },
      {
        id: "i18n-cjk",
        name: "Internationalization - CJK",
        description: "CJK language support (Japanese)",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        locale: "ja-JP",
        timezone: "Asia/Tokyo",
        timeout: 3e4,
        retries: 2
      },
      {
        id: "i18n-mixed",
        name: "Internationalization - Mixed Scripts",
        description: "Mixed script support (Devanagari)",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        locale: "hi-IN",
        timezone: "Asia/Kolkata",
        timeout: 3e4,
        retries: 2
      },
      // Browser/Engine profiles (4)
      {
        id: "browser-webkit",
        name: "Browser - WebKit",
        description: "WebKit engine compatibility",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15",
        timeout: 3e4,
        retries: 1
      },
      {
        id: "browser-firefox",
        name: "Browser - Firefox",
        description: "Firefox engine compatibility",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        userAgent: "Mozilla/5.0 (X11; Linux x86_64; rv:120.0) Gecko/20100101 Firefox/120.0",
        timeout: 3e4,
        retries: 1
      },
      {
        id: "browser-edge",
        name: "Browser - Edge",
        description: "Microsoft Edge (Chromium) compatibility",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0",
        timeout: 3e4,
        retries: 1
      },
      {
        id: "browser-legacy",
        name: "Browser - Legacy",
        description: "Legacy browser support detection",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        userAgent: "Mozilla/5.0 (Windows NT 6.3; rv:11.0) like Gecko",
        timeout: 3e4,
        retries: 1
      },
      {
        id: "browser-mobile-safari",
        name: "Browser - Mobile Safari",
        description: "iOS Safari / WebKit mobile viewport (input zoom, 100vh, safe area)",
        enabled: true,
        viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
        timeout: 3e4,
        retries: 1
      },
      {
        id: "browser-dark-mode",
        name: "Browser - Dark Mode",
        description: "Emulates prefers-color-scheme: dark for surface adaptation & contrast",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      },
      {
        id: "browser-forced-colors",
        name: "Browser - Forced Colors",
        description: "Emulates Windows High Contrast (forced-colors: active) outlines & SVGs",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      },
      {
        id: "browser-zoom-reflow",
        name: "Browser - 200% Zoom & Reflow",
        description: "Tests WCAG 1.4.4/1.4.10 320px reflow and 200% text scaling",
        enabled: true,
        viewport: { width: 320, height: 640, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
        timeout: 3e4,
        retries: 1
      },
      {
        id: "browser-privacy-strict",
        name: "Browser - Strict Privacy",
        description: "Blocks localStorage/sessionStorage & SWs to simulate Safari ITP / incognito",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      },
      {
        id: "browser-print",
        name: "Browser - Print Media",
        description: "Emulates @media print to detect hidden content & 794px width overflow",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      },
      // Performance & Console profiles
      {
        id: "performance",
        name: "Performance",
        description: "Core Web Vitals and performance metrics",
        enabled: true,
        viewport: { width: 1920, height: 1080, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      },
      {
        id: "console-errors",
        name: "Console Errors",
        description: "Captures uncaught JavaScript exceptions, console errors, and failed requests",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      },
      // Canonical rite profiles — desktop viewport (1280×800 per AGENTS.md §4.5)
      {
        id: "image-failure",
        name: "Image Failure",
        description: "Blocks all images; checks missing alt attributes and missing width/height",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      },
      {
        id: "font-failure",
        name: "Font Failure",
        description: "Blocks web fonts; detects layout shift caused by fallback font substitution",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      },
      {
        id: "js-disabled",
        name: "JS Disabled",
        description: "Disables JavaScript; checks for meaningful content and <noscript> fallbacks",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      },
      {
        id: "reduced-motion",
        name: "Reduced Motion",
        description: "Sets prefers-reduced-motion: reduce; detects animations still running",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      },
      {
        id: "offline",
        name: "Offline",
        description: "Goes offline after first load; checks for service worker and offline fallback",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 45e3,
        retries: 1
      },
      {
        id: "broken-links",
        name: "Broken Links",
        description: "Probes same-origin anchor hrefs (cap 100); flags 404/410/5xx links",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 6e4,
        retries: 1
      },
      {
        id: "network-resilience",
        name: "Network Resilience",
        description: "Aborts all XHR/fetch requests; checks page degrades gracefully",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 45e3,
        retries: 1
      },
      {
        id: "security-hygiene",
        name: "Security Hygiene",
        description: "Passively inspects response headers for CSP, HSTS, X-Frame-Options, etc.",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      },
      {
        id: "form-resilience",
        name: "Form Resilience",
        description: "Submits empty forms; checks whether validation feedback is shown",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 45e3,
        retries: 1
      },
      // Canonical viewport aliases (same class, canonical IDs)
      {
        id: "mobile",
        name: "Mobile",
        description: "Canonical mobile viewport (390\xD7844)",
        enabled: true,
        viewport: { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
        timeout: 3e4,
        retries: 2
      },
      {
        id: "tablet",
        name: "Tablet",
        description: "Canonical tablet viewport (820\xD71180)",
        enabled: true,
        viewport: { width: 820, height: 1180, deviceScaleFactor: 1, isMobile: false, hasTouch: true },
        timeout: 3e4,
        retries: 2
      },
      {
        id: "desktop",
        name: "Desktop",
        description: "Canonical desktop viewport (1280\xD7800)",
        enabled: true,
        viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
        timeout: 3e4,
        retries: 1
      }
    ];
    ProfileManager = class {
      // profileId -> durations
      constructor(customProfiles) {
        this.profiles = /* @__PURE__ */ new Map();
        this.executionHistory = /* @__PURE__ */ new Map();
        for (const profile of PROFILES) {
          this.profiles.set(profile.id, profile);
        }
        if (customProfiles) {
          for (const profile of customProfiles) {
            this.profiles.set(profile.id, profile);
          }
        }
      }
      /**
       * Get all profiles
       */
      getAllProfiles() {
        return Array.from(this.profiles.values());
      }
      /**
       * Get enabled profiles
       */
      getEnabledProfiles() {
        return this.getAllProfiles().filter((p) => p.enabled);
      }
      /**
       * Get profile by ID
       */
      getProfile(id) {
        return this.profiles.get(id);
      }
      /**
       * Get profiles by category (device, accessibility, etc.)
       */
      getProfilesByCategory(category) {
        return this.getAllProfiles().filter((p) => p.id.startsWith(category));
      }
      /**
       * Create execution context from profile
       */
      createExecutionContext(profileId) {
        const profile = this.getProfile(profileId);
        if (!profile) {
          return null;
        }
        return {
          profileId: profile.id,
          profileName: profile.name,
          viewport: profile.viewport,
          userAgent: profile.userAgent,
          locale: profile.locale,
          timezone: profile.timezone,
          strictMode: profile.strictMode ?? false
        };
      }
      /**
       * Enable profile
       */
      enableProfile(id) {
        const profile = this.profiles.get(id);
        if (!profile) {
          return false;
        }
        profile.enabled = true;
        return true;
      }
      /**
       * Disable profile
       */
      disableProfile(id) {
        const profile = this.profiles.get(id);
        if (!profile) {
          return false;
        }
        profile.enabled = false;
        return true;
      }
      /**
       * Record profile execution
       */
      recordExecution(profileId, duration) {
        if (!this.executionHistory.has(profileId)) {
          this.executionHistory.set(profileId, []);
        }
        this.executionHistory.get(profileId).push(duration);
      }
      /**
       * Get profile execution statistics
       */
      getExecutionStats(profileId) {
        const durations = this.executionHistory.get(profileId);
        if (!durations || durations.length === 0) {
          return null;
        }
        const sum = durations.reduce((a, b) => a + b, 0);
        const average = sum / durations.length;
        return {
          executions: durations.length,
          averageDuration: average,
          minDuration: Math.min(...durations),
          maxDuration: Math.max(...durations)
        };
      }
      /**
       * Get optimal profile execution order for parallelization
       */
      getOptimalExecutionOrder() {
        const enabled = this.getEnabledProfiles();
        return enabled.sort((a, b) => {
          const statsA = this.getExecutionStats(a.id);
          const statsB = this.getExecutionStats(b.id);
          const durationA = statsA?.averageDuration ?? (a.timeout || 3e4);
          const durationB = statsB?.averageDuration ?? (b.timeout || 3e4);
          return durationB - durationA;
        });
      }
      /**
       * Resolve requested profile IDs (supporting 'full' and 'accessibility' composite aliases)
       * against enabled profiles in optimal execution order.
       */
      resolveProfileIds(requested) {
        const ordered = this.getOptimalExecutionOrder();
        if (!requested || requested.length === 0 || requested.includes("full")) {
          return ordered;
        }
        const expanded = /* @__PURE__ */ new Set();
        for (const raw of requested) {
          const id = raw.trim();
          if (!id) continue;
          if (id === "accessibility") {
            expanded.add("a11y-screenreader");
            expanded.add("a11y-keyboard");
            expanded.add("a11y-visual");
            expanded.add("a11y-cognitive");
          } else if (id === "browsers") {
            expanded.add("browser-webkit");
            expanded.add("browser-firefox");
            expanded.add("browser-edge");
            expanded.add("browser-legacy");
            expanded.add("browser-mobile-safari");
            expanded.add("browser-dark-mode");
            expanded.add("browser-forced-colors");
            expanded.add("browser-zoom-reflow");
            expanded.add("browser-privacy-strict");
            expanded.add("browser-print");
          } else {
            expanded.add(id);
          }
        }
        return ordered.filter((p) => expanded.has(p.id));
      }
      /**
       * Validate profile configuration
       */
      validateProfileConfig(profile) {
        const errors = [];
        if (!profile.id) errors.push("Profile ID is required");
        if (!profile.name) errors.push("Profile name is required");
        if (!profile.viewport) errors.push("Viewport configuration is required");
        if (profile.viewport && profile.viewport.width < 320)
          errors.push("Viewport width must be at least 320px");
        if (profile.viewport && profile.viewport.height < 240)
          errors.push("Viewport height must be at least 240px");
        return {
          valid: errors.length === 0,
          errors
        };
      }
      /**
       * Add custom profile
       */
      addProfile(profile) {
        const validation = this.validateProfileConfig(profile);
        if (!validation.valid) {
          return { success: false, error: validation.errors.join(", ") };
        }
        this.profiles.set(profile.id, profile);
        return { success: true };
      }
      /**
       * Get profile count
       */
      getProfileCount() {
        const total = this.profiles.size;
        const enabled = this.getEnabledProfiles().length;
        return {
          total,
          enabled,
          disabled: total - enabled
        };
      }
    };
  }
});

// src/core/browser-pool.ts
var BrowserPool;
var init_browser_pool = __esm({
  "src/core/browser-pool.ts"() {
    "use strict";
    BrowserPool = class {
      constructor(config = {}) {
        this.browsers = /* @__PURE__ */ new Map();
        this.pagePool = [];
        this.pendingCloses = /* @__PURE__ */ new Set();
        this.cleanupInterval = null;
        this.config = {
          maxBrowsers: config.maxBrowsers ?? 6,
          maxPagesPerBrowser: config.maxPagesPerBrowser ?? 10,
          idleTimeout: config.idleTimeout ?? 3e4,
          launchOptions: config.launchOptions
        };
        this.startCleanupInterval();
      }
      /**
       * Acquire a page from the pool or create a new one
       */
      async acquirePage(browserKey, profileContext, playwrightBrowser) {
        let pooledBrowser = this.browsers.get(browserKey);
        if (!pooledBrowser) {
          this.registerBrowser(browserKey, playwrightBrowser);
          pooledBrowser = this.browsers.get(browserKey);
        }
        pooledBrowser.pages = pooledBrowser.pages.filter((p) => !p.isClosed());
        for (const p of pooledBrowser.activePages) {
          if (p.isClosed()) {
            pooledBrowser.activePages.delete(p);
          }
        }
        if (pooledBrowser.pages.length >= this.config.maxPagesPerBrowser) {
          const idlePages = this.pagePool.filter((p) => !p.inUse);
          for (const idle of idlePages) {
            try {
              if (!idle.page.isClosed()) {
                await idle.page.close();
              }
              await idle.context.close();
            } catch {
            }
            this.pagePool = this.pagePool.filter((p) => p !== idle);
            pooledBrowser.pages = pooledBrowser.pages.filter((p) => p !== idle.page);
            pooledBrowser.activePages.delete(idle.page);
          }
        }
        const context = await playwrightBrowser.newContext({
          viewport: {
            width: profileContext.viewport.width,
            height: profileContext.viewport.height
          },
          ...profileContext.viewport.deviceScaleFactor !== void 0 ? { deviceScaleFactor: profileContext.viewport.deviceScaleFactor } : {},
          isMobile: profileContext.viewport.isMobile,
          hasTouch: profileContext.viewport.hasTouch,
          userAgent: profileContext.userAgent,
          locale: profileContext.locale,
          timezoneId: profileContext.timezone
        });
        const page = await context.newPage();
        const pooledPage = {
          page,
          context,
          profileContext,
          inUse: true,
          lastUsed: Date.now()
        };
        pooledBrowser.pages.push(page);
        pooledBrowser.activePages.add(page);
        this.pagePool.push(pooledPage);
        page.on("close", () => {
          pooledBrowser?.activePages.delete(page);
        });
        return page;
      }
      /**
       * Release a page back to the pool
       */
      releasePage(page) {
        const pooledPageIndex = this.pagePool.findIndex((p) => p.page === page);
        if (pooledPageIndex !== -1) {
          const [pooledPage] = this.pagePool.splice(pooledPageIndex, 1);
          pooledPage.inUse = false;
          const closeTask = Promise.all([
            !page.isClosed() ? page.close().catch(() => {
            }) : Promise.resolve(),
            pooledPage.context.close().catch(() => {
            })
          ]).then(() => void 0).finally(() => {
            this.pendingCloses.delete(closeTask);
            for (const pooledBrowser of this.browsers.values()) {
              pooledBrowser.pages = pooledBrowser.pages.filter((p) => p !== page);
              pooledBrowser.activePages.delete(page);
            }
          });
          this.pendingCloses.add(closeTask);
        }
      }
      /**
       * Await all in-flight asynchronous page/context closures.
       */
      async flushPendingCloses() {
        if (this.pendingCloses.size === 0) return;
        await Promise.allSettled(Array.from(this.pendingCloses));
      }
      /**
       * Register a browser instance
       */
      registerBrowser(key, browser) {
        for (const [existingKey, entry] of this.browsers.entries()) {
          if (!entry.browser.isConnected()) {
            this.browsers.delete(existingKey);
          }
        }
        if (this.browsers.has(key)) {
          const existing = this.browsers.get(key);
          existing.browser = browser;
          existing.lastUsed = Date.now();
          return;
        }
        if (this.browsers.size >= this.config.maxBrowsers) {
          let oldestKey = null;
          let oldestTime = Infinity;
          for (const [k, b] of this.browsers.entries()) {
            const activeCount = Array.from(b.activePages).filter((p) => !p.isClosed()).length;
            if (activeCount === 0 && b.lastUsed < oldestTime) {
              oldestTime = b.lastUsed;
              oldestKey = k;
            }
          }
          if (oldestKey) {
            const toEvict = this.browsers.get(oldestKey);
            try {
              toEvict?.browser.close().catch(() => {
              });
            } catch {
            }
            this.browsers.delete(oldestKey);
          }
        }
        if (this.browsers.size >= this.config.maxBrowsers) {
          this.config.maxBrowsers = this.browsers.size + 2;
        }
        this.browsers.set(key, {
          browser,
          pages: [],
          activePages: /* @__PURE__ */ new Set(),
          lastUsed: Date.now()
        });
      }
      /**
       * Close all resources in the pool
       */
      async closeAll() {
        if (this.cleanupInterval) {
          clearInterval(this.cleanupInterval);
        }
        await this.flushPendingCloses();
        for (const pooledPage of this.pagePool) {
          try {
            await pooledPage.context.close();
          } catch {
          }
        }
        for (const pooledBrowser of this.browsers.values()) {
          try {
            await pooledBrowser.browser.close();
          } catch {
          }
        }
        this.pagePool = [];
        this.browsers.clear();
      }
      /**
       * Get pool statistics
       */
      getStats() {
        let totalPages = 0;
        let activePages = 0;
        for (const pooledBrowser of this.browsers.values()) {
          totalPages += pooledBrowser.pages.length;
          activePages += pooledBrowser.activePages.size;
        }
        return {
          totalBrowsers: this.browsers.size,
          totalPages,
          activePages,
          availablePages: totalPages - activePages
        };
      }
      /**
       * Start periodic cleanup of idle resources
       */
      startCleanupInterval() {
        this.cleanupInterval = setInterval(() => {
          this.cleanupIdleResources();
        }, 1e4);
        if (this.cleanupInterval.unref) {
          this.cleanupInterval.unref();
        }
      }
      /**
       * Clean up idle pages and browsers
       */
      async cleanupIdleResources() {
        const now = Date.now();
        const idlePages = this.pagePool.filter(
          (p) => !p.inUse && now - (p.lastUsed || now) > this.config.idleTimeout
        );
        for (const pooledPage of idlePages) {
          try {
            await pooledPage.context.close();
            this.pagePool = this.pagePool.filter((p) => p !== pooledPage);
          } catch {
          }
        }
        for (const [key, pooledBrowser] of this.browsers.entries()) {
          const isIdle = pooledBrowser.activePages.size === 0 && now - pooledBrowser.lastUsed > this.config.idleTimeout;
          if (isIdle) {
            try {
              await pooledBrowser.browser.close();
              this.browsers.delete(key);
              this.pagePool = this.pagePool.filter((p) => !pooledBrowser.pages.includes(p.page));
            } catch {
            }
          }
        }
      }
    };
  }
});

// src/types/contracts.ts
import { z } from "zod";
function sanitizeUntrusted(raw) {
  const stripped = raw.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
  return { untrusted: true, text: stripped.slice(0, 300) };
}
var RiteIdSchema, SeveritySchema, ConfidenceSchema, ConcurrencyOptionsSchema;
var init_contracts = __esm({
  "src/types/contracts.ts"() {
    "use strict";
    RiteIdSchema = z.enum([
      "full",
      "mobile",
      "tablet",
      "desktop",
      "image-failure",
      "font-failure",
      "js-disabled",
      "reduced-motion",
      "console-errors",
      "offline",
      "accessibility",
      "broken-links",
      "network-resilience",
      "performance",
      "security-hygiene",
      "form-resilience"
    ]);
    SeveritySchema = z.enum(["info", "warning", "serious"]);
    ConfidenceSchema = z.enum(["observed", "measured", "heuristic"]);
    ConcurrencyOptionsSchema = z.object({
      concurrency: z.boolean().default(false),
      concurrencyAmount: z.number().int().min(1).default(2)
    });
  }
});

// src/types/finding-utils.ts
import { createHash } from "crypto";
function assertValidSeverityConfidence(severity, confidence) {
  if (confidence === "heuristic" && severity === "serious") {
    throw new Error(
      `Invalid combination: confidence 'heuristic' cannot be paired with severity 'serious'. Heuristic findings must be 'info' or 'warning'.`
    );
  }
}
function makeFindingId(ruleId, rite, normalizedLocator) {
  return createHash("sha256").update(ruleId + rite + normalizedLocator).digest("hex").slice(0, 16);
}
function buildFinding(params) {
  const {
    normalizedLocator,
    ruleId,
    rite,
    severity,
    confidence,
    title,
    summary,
    where,
    evidence,
    investigate
  } = params;
  if (!evidence || evidence.length === 0) {
    throw new Error(
      `Finding '${ruleId}' on rite '${rite}' has no evidence. Every finding must carry at least one piece of evidence.`
    );
  }
  assertValidSeverityConfidence(severity, confidence);
  if (title.length > 90) {
    throw new Error(
      `Finding title exceeds 90 characters (${title.length}): "${title.slice(0, 50)}\u2026"`
    );
  }
  const locator = normalizedLocator ?? where?.selector ?? where?.url ?? "";
  const id = makeFindingId(ruleId, rite, locator);
  return {
    id,
    ruleId,
    rite,
    severity,
    confidence,
    title,
    summary,
    ...where !== void 0 ? { where } : {},
    evidence,
    investigate: investigate ?? []
  };
}
function sanitizeMessage(raw) {
  const stripped = raw.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
  return stripped.slice(0, FINDING_MESSAGE_MAX_LENGTH);
}
function assertFindingHasEvidence(finding) {
  if (!finding.evidence || finding.evidence.length === 0) {
    throw new Error(
      `Finding ${finding.id} (profile '${finding.profileId}') has no evidence \u2014 refused`
    );
  }
}
function executionErrorEvidence(message) {
  return [{ kind: "console", level: "error", text: sanitizeUntrusted(message) }];
}
function buildProfileFinding(params) {
  if (!params.evidence || params.evidence.length === 0) {
    throw new Error(
      `Profile finding '${params.id}' has no evidence. Every finding must carry at least one piece of evidence.`
    );
  }
  return {
    id: params.id,
    profileId: params.profileId,
    severity: params.severity,
    category: params.category,
    message: sanitizeMessage(params.message),
    ...params.location !== void 0 ? { location: params.location } : {},
    ...params.details !== void 0 ? { details: params.details } : {},
    timestamp: params.timestamp ?? Date.now(),
    isClassified: false,
    evidence: params.evidence
  };
}
var FINDING_MESSAGE_MAX_LENGTH;
var init_finding_utils = __esm({
  "src/types/finding-utils.ts"() {
    "use strict";
    init_contracts();
    FINDING_MESSAGE_MAX_LENGTH = 500;
  }
});

// src/core/finding-classifier.ts
import * as crypto from "crypto";
var FindingClassifier;
var init_finding_classifier = __esm({
  "src/core/finding-classifier.ts"() {
    "use strict";
    init_finding_utils();
    FindingClassifier = class {
      // 1 hour
      constructor() {
        this.rules = [];
        this.cache = /* @__PURE__ */ new Map();
        this.seenFindings = /* @__PURE__ */ new Map();
        // hash -> canonical finding
        this.cacheTTL = 60 * 60 * 1e3;
        this.initializeClassificationRules();
      }
      /**
       * Classify a finding
       */
      async classify(finding) {
        assertFindingHasEvidence(finding);
        const cacheKey = this.generateFindingHash(finding);
        const cached = this.cache.get(cacheKey);
        if (cached && !this.isCacheExpired(cached)) {
          return {
            originalFinding: finding,
            canonical: cached.finding,
            classifier: "cache",
            confidence: 1
          };
        }
        for (const rule of this.rules) {
          if (rule.pattern.test(finding.message)) {
            const resolvedSeverity = this.isHeuristicFinding(finding) && rule.severity === "error" ? "warning" : rule.severity;
            const canonical = {
              ...finding,
              category: rule.category,
              severity: resolvedSeverity,
              message: rule.canonical,
              canonicalHash: this.hashFinding(rule.canonical)
            };
            this.seenFindings.set(canonical.canonicalHash, canonical);
            this.cacheClassification(cacheKey, canonical);
            return {
              originalFinding: finding,
              canonical,
              classifier: "rule-based",
              confidence: 0.95
            };
          }
        }
        return this.classifyByHeuristic(finding, cacheKey);
      }
      /**
       * Batch classify findings
       */
      async classifyBatch(findings) {
        return Promise.all(findings.map((f) => this.classify(f)));
      }
      /**
       * Deduplicate findings while merging evidence items and tracking all affected profiles.
       */
      deduplicateFindings(findings) {
        const SEVERITY_RANK = {
          info: 0,
          warning: 1,
          error: 2
        };
        const mergedByHash = /* @__PURE__ */ new Map();
        for (const finding of findings) {
          const hash = finding.canonicalHash || this.hashFinding(finding.message);
          const existing = mergedByHash.get(hash);
          if (!existing) {
            const evidenceKeys = new Set(finding.evidence.map((ev) => JSON.stringify(ev)));
            const affectedProfiles = /* @__PURE__ */ new Set([finding.profileId]);
            const cloned = {
              ...finding,
              evidence: [...finding.evidence],
              details: {
                ...finding.details ?? {},
                affectedProfiles: [finding.profileId]
              }
            };
            mergedByHash.set(hash, { finding: cloned, evidenceKeys, affectedProfiles });
            continue;
          }
          for (const ev of finding.evidence) {
            const key = JSON.stringify(ev);
            if (!existing.evidenceKeys.has(key)) {
              existing.evidenceKeys.add(key);
              existing.finding.evidence.push(ev);
            }
          }
          existing.affectedProfiles.add(finding.profileId);
          existing.finding.details = {
            ...existing.finding.details ?? {},
            affectedProfiles: Array.from(existing.affectedProfiles)
          };
          const isHeuristic = this.isHeuristicFinding(existing.finding) || this.isHeuristicFinding(finding);
          if (SEVERITY_RANK[finding.severity] > SEVERITY_RANK[existing.finding.severity]) {
            existing.finding.severity = isHeuristic && finding.severity === "error" ? "warning" : finding.severity;
          }
        }
        return Array.from(mergedByHash.values()).map((entry) => entry.finding);
      }
      /**
       * Group findings by category
       */
      groupByCategory(findings) {
        const grouped = /* @__PURE__ */ new Map();
        for (const finding of findings) {
          const category = finding.category || "uncategorized";
          if (!grouped.has(category)) {
            grouped.set(category, []);
          }
          grouped.get(category).push(finding);
        }
        return grouped;
      }
      /**
       * Group findings by severity
       */
      groupBySeverity(findings) {
        const grouped = /* @__PURE__ */ new Map();
        for (const finding of findings) {
          if (!grouped.has(finding.severity)) {
            grouped.set(finding.severity, []);
          }
          grouped.get(finding.severity).push(finding);
        }
        return grouped;
      }
      /**
       * Analyze finding trends
       */
      analyzeTrends(currentFindings, previousFindings) {
        if (!previousFindings) {
          return {
            newFindings: currentFindings,
            resolvedFindings: [],
            changedFindings: []
          };
        }
        const currentHashes = new Set(
          currentFindings.map((f) => f.canonicalHash || this.hashFinding(f.message))
        );
        const previousHashes = new Set(
          previousFindings.map((f) => f.canonicalHash || this.hashFinding(f.message))
        );
        const newFindings = currentFindings.filter(
          (f) => !previousHashes.has(f.canonicalHash || this.hashFinding(f.message))
        );
        const resolvedFindings = previousFindings.filter(
          (f) => !currentHashes.has(f.canonicalHash || this.hashFinding(f.message))
        );
        const changedFindings = currentFindings.filter((f) => {
          const hash = f.canonicalHash || this.hashFinding(f.message);
          if (!previousHashes.has(hash)) return false;
          const prevFinding = previousFindings.find(
            (pf) => (pf.canonicalHash || this.hashFinding(pf.message)) === hash
          );
          return prevFinding && prevFinding.severity !== f.severity;
        });
        return {
          newFindings,
          resolvedFindings,
          changedFindings
        };
      }
      /**
       * Clear classification cache
       */
      clearCache() {
        this.cache.clear();
      }
      /**
       * Initialize classification rules
       */
      initializeClassificationRules() {
        this.rules = [
          // Accessibility rules
          {
            pattern: /alt.{0,50}text|missing.{0,30}alt/i,
            category: "accessibility",
            severity: "error",
            canonical: "Missing or invalid alt text on image element"
          },
          {
            pattern: /aria.{0,50}label|missing.{0,30}aria.{0,20}label/i,
            category: "accessibility",
            severity: "warning",
            canonical: "Element missing ARIA label"
          },
          {
            pattern: /contrast|wcag|color.{0,30}contrast/i,
            category: "accessibility",
            severity: "warning",
            canonical: "Insufficient color contrast ratio"
          },
          // Performance rules
          {
            pattern: /layout.{0,30}shift|cumulative.{0,30}layout|cls/i,
            category: "performance",
            severity: "warning",
            canonical: "Cumulative Layout Shift detected"
          },
          {
            pattern: /large.{0,30}image|unoptimized.{0,30}image|image.{0,30}size/i,
            category: "performance",
            severity: "info",
            canonical: "Image optimization opportunity detected"
          },
          // Best practices rules
          {
            pattern: /console.{0,50}error|javascript.{0,30}error|uncaught/i,
            category: "errors",
            severity: "error",
            canonical: "JavaScript error in console"
          },
          {
            pattern: /console.{0,50}warn|javascript.{0,30}warning/i,
            category: "errors",
            severity: "warning",
            canonical: "JavaScript warning in console"
          },
          // Security rules
          {
            pattern: /mixed.{0,30}content|http.{0,30}https|insecure.{0,20}resource/i,
            category: "security",
            severity: "warning",
            canonical: "Mixed content (HTTP resources on HTTPS page) detected"
          },
          {
            pattern: /content-security-policy|x-frame-options|strict-transport-security|weak csp/i,
            category: "security",
            severity: "warning",
            canonical: "Missing or weak HTTP security header detected"
          },
          {
            pattern: /x-content-type-options|referrer-policy|permissions-policy|cross-origin-opener-policy|reverse tabnabbing/i,
            category: "security",
            severity: "info",
            canonical: "Recommended HTTP security hardening header or attribute missing"
          },
          {
            pattern: /set-cookie|httponly|samesite|insecure cookie/i,
            category: "security",
            severity: "warning",
            canonical: "Cookie missing protective security attributes"
          },
          // Resilience rules
          {
            pattern: /same-origin link returned (404|410|5\d\d)|broken link|server error 5\d\d/i,
            category: "resilience",
            severity: "warning",
            canonical: "Broken same-origin link detected"
          },
          {
            pattern: /service worker|offline fallback/i,
            category: "resilience",
            severity: "info",
            canonical: "Offline / service worker fallback missing"
          },
          {
            pattern: /web fonts? blocked|font fallback|fout|foit/i,
            category: "resilience",
            severity: "warning",
            canonical: "Web font failure caused fallback layout shift"
          },
          {
            pattern: /javascript disabled|noscript|blank content without js/i,
            category: "resilience",
            severity: "warning",
            canonical: "Page lacks meaningful fallback when JavaScript is disabled"
          },
          {
            pattern: /validation feedback|empty form|form submission/i,
            category: "resilience",
            severity: "warning",
            canonical: "Form lacks visible validation feedback on empty submission"
          },
          // Accessibility motion & keyboard rules
          {
            pattern: /prefers-reduced-motion|reduced motion/i,
            category: "accessibility",
            severity: "warning",
            canonical: "Animations remain active under prefers-reduced-motion"
          },
          {
            pattern: /focus trap|keyboard focus|missing focus outline|positive tabindex/i,
            category: "accessibility",
            severity: "warning",
            canonical: "Keyboard navigation or focus visibility issue detected"
          },
          // Responsive & i18n rules
          {
            pattern: /touch target|tap target/i,
            category: "responsive",
            severity: "warning",
            canonical: "Interactive element touch target smaller than recommended minimum"
          },
          {
            pattern: /horizontal overflow|scrollWidth/i,
            category: "responsive",
            severity: "warning",
            canonical: "Horizontal layout overflow detected"
          },
          {
            pattern: /text.{0,30}small|font.{0,30}size|readability/i,
            category: "responsive",
            severity: "warning",
            canonical: "Text size may be too small for readability"
          },
          {
            pattern: /dir="rtl"|rtl layout|cjk|devanagari|mixed script/i,
            category: "i18n",
            severity: "warning",
            canonical: "Internationalization layout or script rendering issue detected"
          },
          // Extended browser & viewport resilience rules
          {
            pattern: /ios safari zoom|safe-area-inset-bottom|100vh without 100dvh/i,
            category: "browser-compatibility",
            severity: "warning",
            canonical: "Mobile Safari viewport or input zoom compatibility issue detected"
          },
          {
            pattern: /prefers-color-scheme: dark|in dark mode|dark background/i,
            category: "browser-compatibility",
            severity: "warning",
            canonical: "Dark color-scheme surface or contrast adaptation issue detected"
          },
          {
            pattern: /forced-colors|high contrast|currentcolor/i,
            category: "accessibility",
            severity: "warning",
            canonical: "Windows High Contrast (forced-colors) visibility issue detected"
          },
          {
            pattern: /wcag 1\.4\.(?:4|10)|320px width|200% zoom|200% text scaling/i,
            category: "accessibility",
            severity: "warning",
            canonical: "WCAG 320px reflow or 200% text zoom failure detected"
          },
          {
            pattern: /web storage|strict privacy|securityerror|localstorage|sessionstorage/i,
            category: "resilience",
            severity: "error",
            canonical: "Application failed under strict Web Storage privacy restrictions"
          },
          {
            pattern: /@media print|print view|print layout width/i,
            category: "browser-compatibility",
            severity: "warning",
            canonical: "Print media stylesheet layout or visibility issue detected"
          }
        ];
      }
      isHeuristicFinding(finding) {
        const canonical = finding.details?.canonicalFinding;
        return canonical?.confidence === "heuristic";
      }
      /**
       * Classify by heuristic when no rule matches.
       * Invariant: heuristic classification may never escalate severity above 'warning'.
       */
      classifyByHeuristic(finding, cacheKey) {
        const category = finding.category || "general";
        const heuristicConfidence = this.isHeuristicFinding(finding);
        let severity = finding.severity || "info";
        if (heuristicConfidence && severity === "error") {
          severity = "warning";
        } else if (severity === "info" && finding.message.toLowerCase().includes("warning")) {
          severity = "warning";
        } else if (severity === "info" && finding.message.toLowerCase().includes("error")) {
          severity = "warning";
        }
        const canonical = {
          ...finding,
          category,
          severity,
          canonicalHash: this.hashFinding(finding.message),
          isClassified: true
        };
        this.cacheClassification(cacheKey, canonical);
        return {
          originalFinding: finding,
          canonical,
          classifier: "heuristic",
          confidence: 0.6
        };
      }
      /**
       * Generate cache key for a finding
       */
      generateFindingHash(finding) {
        const key = `${finding.profileId}:${finding.message}:${finding.category}`;
        return crypto.createHash("sha256").update(key).digest("hex");
      }
      /**
       * Hash finding message
       */
      hashFinding(message) {
        return crypto.createHash("sha256").update(message).digest("hex");
      }
      /**
       * Cache a classification result
       */
      cacheClassification(key, finding) {
        const now = Date.now();
        this.cache.set(key, {
          key,
          finding,
          ttl: this.cacheTTL,
          createdAt: now,
          expiresAt: now + this.cacheTTL
        });
      }
      /**
       * Check if cache entry is expired
       */
      isCacheExpired(entry) {
        return Date.now() > entry.expiresAt;
      }
      /**
       * Get cache statistics
       */
      getStats() {
        return {
          cacheSize: this.cache.size,
          seenFindingsCount: this.seenFindings.size,
          rulesCount: this.rules.length
        };
      }
    };
  }
});

// src/core/screenshot-manager.ts
import * as fs from "fs/promises";
import * as path from "path";
import * as crypto2 from "crypto";
import { PNG } from "pngjs";
var ScreenshotManager;
var init_screenshot_manager = __esm({
  "src/core/screenshot-manager.ts"() {
    "use strict";
    ScreenshotManager = class {
      // hash -> filenames
      constructor(screenshotDir = ".hauntview/screenshots", maxCachedBuffers = 64) {
        this.screenshots = /* @__PURE__ */ new Map();
        this.hashIndex = /* @__PURE__ */ new Map();
        this.screenshotDir = screenshotDir;
        this.maxCachedBuffers = Math.max(1, maxCachedBuffers);
      }
      resolveSafePath(fileName) {
        const baseDir = path.resolve(this.screenshotDir);
        const resolved = path.resolve(baseDir, fileName);
        if (!resolved.startsWith(`${baseDir}${path.sep}`)) {
          throw new Error(`Screenshot path escapes storage directory: "${fileName}"`);
        }
        return resolved;
      }
      cacheScreenshot(fileName, entry) {
        if (this.screenshots.has(fileName)) {
          this.screenshots.delete(fileName);
        }
        this.screenshots.set(fileName, entry);
        while (this.screenshots.size > this.maxCachedBuffers) {
          const oldestKey = this.screenshots.keys().next().value;
          if (oldestKey === void 0) break;
          this.screenshots.delete(oldestKey);
        }
      }
      /**
       * Initialize screenshot directory
       */
      async initialize() {
        try {
          await fs.mkdir(this.screenshotDir, { recursive: true });
        } catch (error) {
          throw new Error(`Failed to initialize screenshot directory: ${error}`);
        }
      }
      /**
       * Capture screenshot from page
       */
      async captureScreenshot(page, profileId, url, viewport, options) {
        try {
          const buffer = await page.screenshot({
            fullPage: options?.fullPage ?? true
          });
          const metadata = this.generateMetadata(profileId, url, viewport, buffer);
          await this.storeScreenshot(metadata, buffer);
          return metadata;
        } catch (error) {
          throw new Error(`Failed to capture screenshot: ${error}`);
        }
      }
      /**
       * Store screenshot on disk
       */
      async storeScreenshot(metadata, buffer) {
        const filePath = this.resolveSafePath(metadata.fileName);
        try {
          await fs.mkdir(path.dirname(filePath), { recursive: true });
          await fs.writeFile(filePath, buffer);
          this.cacheScreenshot(metadata.fileName, {
            metadata,
            buffer,
            hash: metadata.hash
          });
          if (!this.hashIndex.has(metadata.hash)) {
            this.hashIndex.set(metadata.hash, []);
          }
          const indexed = this.hashIndex.get(metadata.hash);
          if (!indexed.includes(metadata.fileName)) {
            indexed.push(metadata.fileName);
          }
        } catch (error) {
          throw new Error(`Failed to store screenshot: ${error}`);
        }
      }
      /**
       * Retrieve screenshot by filename
       */
      async getScreenshot(fileName) {
        const stored = this.screenshots.get(fileName);
        if (stored) {
          return stored.metadata;
        }
        try {
          const filePath = this.resolveSafePath(fileName);
          const buffer = await fs.readFile(filePath);
          const hash = this.hashBuffer(buffer);
          const metadata = {
            profileId: fileName.split("/")[0],
            timestamp: parseInt(fileName.match(/\d+/)?.[0] || String(Date.now())),
            url: "",
            viewport: { width: 1280, height: 720, isMobile: false, hasTouch: false },
            fileName,
            hash
          };
          this.cacheScreenshot(fileName, {
            metadata,
            buffer,
            hash
          });
          return metadata;
        } catch {
          return null;
        }
      }
      /**
       * Find duplicate screenshots by hash
       */
      async findDuplicates(fileName) {
        const screenshot = this.screenshots.get(fileName);
        if (!screenshot) {
          return [];
        }
        const duplicates = this.hashIndex.get(screenshot.hash) || [];
        return duplicates.filter((f) => f !== fileName);
      }
      /**
       * Compare two screenshots using pixelmatch and pngjs
       */
      async compareScreenshots(fileName1, fileName2) {
        const screenshot1 = this.screenshots.get(fileName1) || await this.loadStoredScreenshot(fileName1);
        const screenshot2 = this.screenshots.get(fileName2) || await this.loadStoredScreenshot(fileName2);
        if (!screenshot1 || !screenshot2) {
          throw new Error("One or both screenshots not found");
        }
        if (screenshot1.hash === screenshot2.hash) {
          return { pixelDifference: 0, percentageDifference: 0 };
        }
        try {
          const img1 = PNG.sync.read(screenshot1.buffer);
          const img2 = PNG.sync.read(screenshot2.buffer);
          const width = Math.max(img1.width, img2.width);
          const height = Math.max(img1.height, img2.height);
          const canvas1 = new PNG({ width, height });
          const canvas2 = new PNG({ width, height });
          PNG.bitblt(img1, canvas1, 0, 0, img1.width, img1.height, 0, 0);
          PNG.bitblt(img2, canvas2, 0, 0, img2.width, img2.height, 0, 0);
          const pixelmatchModule = await import("pixelmatch");
          const pixelmatch2 = pixelmatchModule.default || pixelmatchModule;
          const diff = new PNG({ width, height });
          const pixelDifference = pixelmatch2(canvas1.data, canvas2.data, diff.data, width, height, {
            threshold: 0.1
          });
          const totalPixels = width * height;
          const percentageDifference = totalPixels > 0 ? pixelDifference / totalPixels : 0;
          const diffBuffer = PNG.sync.write(diff);
          return {
            pixelDifference,
            percentageDifference,
            diffBuffer
          };
        } catch {
          return { pixelDifference: -1, percentageDifference: 1 };
        }
      }
      async loadStoredScreenshot(fileName) {
        try {
          const filePath = this.resolveSafePath(fileName);
          const buffer = await fs.readFile(filePath);
          const hash = this.hashBuffer(buffer);
          const metadata = {
            profileId: fileName.split("/")[0] || "default",
            timestamp: Date.now(),
            url: "",
            viewport: { width: 1280, height: 720, isMobile: false, hasTouch: false },
            fileName,
            hash
          };
          const stored = { metadata, buffer, hash };
          this.cacheScreenshot(fileName, stored);
          return stored;
        } catch {
          return null;
        }
      }
      /**
       * Clean up screenshots older than specified time
       */
      async cleanup(maxAgeMs = 7 * 24 * 60 * 60 * 1e3) {
        let removedCount = 0;
        const now = Date.now();
        try {
          const files = await fs.readdir(this.screenshotDir, { recursive: true });
          for (const file of files) {
            const rel = String(file);
            const filePath = path.join(this.screenshotDir, rel);
            const stat2 = await fs.stat(filePath);
            if (!stat2.isFile()) {
              continue;
            }
            if (now - stat2.mtimeMs > maxAgeMs) {
              await fs.unlink(filePath);
              this.screenshots.delete(rel);
              this.screenshots.delete(rel.replace(/\\/g, "/"));
              removedCount++;
            }
          }
        } catch (error) {
          throw new Error(`Failed to cleanup screenshots: ${error}`);
        }
        return removedCount;
      }
      /**
       * Get all screenshots for a profile
       */
      async getProfileScreenshots(profileId) {
        const screenshots = [];
        for (const stored of this.screenshots.values()) {
          if (stored.metadata.profileId === profileId) {
            screenshots.push(stored.metadata);
          }
        }
        return screenshots.sort((a, b) => a.timestamp - b.timestamp);
      }
      /**
       * Generate metadata for screenshot
       */
      generateMetadata(profileId, url, viewport, buffer) {
        const timestamp = Date.now();
        const hash = this.hashBuffer(buffer);
        const fileName = `${profileId}/${timestamp}-${hash.substring(0, 8)}.png`;
        return {
          profileId,
          timestamp,
          url,
          viewport,
          fileName,
          hash
        };
      }
      /**
       * Calculate hash of buffer
       */
      hashBuffer(buffer) {
        return crypto2.createHash("sha256").update(buffer).digest("hex");
      }
      /**
       * Get screenshot statistics
       */
      getStats() {
        let totalSize = 0;
        for (const stored of this.screenshots.values()) {
          totalSize += stored.buffer.length;
        }
        return {
          totalScreenshots: this.screenshots.size,
          uniqueScreenshots: this.hashIndex.size,
          totalSize
        };
      }
    };
  }
});

// src/core/visual-diff.ts
import fs2 from "fs";
import path2 from "path";
import { PNG as PNG2 } from "pngjs";
import pixelmatch from "pixelmatch";
async function computeDiff(baselinePath, apparitionPath, outputPath, maskedRegions = []) {
  const baselineBuffer = fs2.readFileSync(baselinePath);
  const apparitionBuffer = fs2.readFileSync(apparitionPath);
  const baselinePng = PNG2.sync.read(baselineBuffer);
  const apparitionPng = PNG2.sync.read(apparitionBuffer);
  const rawWidth = Math.max(baselinePng.width, apparitionPng.width);
  const rawHeight = Math.min(Math.max(baselinePng.height, apparitionPng.height), MAX_HEIGHT);
  const canvasA = new PNG2({ width: rawWidth, height: rawHeight });
  const canvasB = new PNG2({ width: rawWidth, height: rawHeight });
  const blitHeight = (src) => Math.min(src.height, rawHeight);
  PNG2.bitblt(baselinePng, canvasA, 0, 0, baselinePng.width, blitHeight(baselinePng), 0, 0);
  PNG2.bitblt(apparitionPng, canvasB, 0, 0, apparitionPng.width, blitHeight(apparitionPng), 0, 0);
  for (const region of maskedRegions) {
    applyMask(canvasA, region);
    applyMask(canvasB, region);
  }
  const diffPng = new PNG2({ width: rawWidth, height: rawHeight });
  const changedPixels = pixelmatch(canvasA.data, canvasB.data, diffPng.data, rawWidth, rawHeight, {
    threshold: 0.1,
    includeAA: false
  });
  const totalPixels = rawWidth * rawHeight;
  const changedRatio = totalPixels > 0 ? changedPixels / totalPixels : 0;
  const outputDir = path2.dirname(outputPath);
  fs2.mkdirSync(outputDir, { recursive: true });
  const diffBuffer = PNG2.sync.write(diffPng);
  fs2.writeFileSync(outputPath, diffBuffer);
  const changedMask = buildChangedMask(canvasA, canvasB, rawWidth, rawHeight, 0.1);
  const changeRegions = clusterChangedRegions(changedMask, rawWidth, rawHeight);
  return {
    changedRatio,
    ectoplasmPath: outputPath,
    changeRegions,
    maskedRegions
  };
}
function applyMask(png, region) {
  const x2 = Math.min(region.x + region.width, png.width);
  const y2 = Math.min(region.y + region.height, png.height);
  for (let y = Math.max(0, region.y); y < y2; y++) {
    for (let x = Math.max(0, region.x); x < x2; x++) {
      const idx = (y * png.width + x) * 4;
      png.data[idx] = 0;
      png.data[idx + 1] = 0;
      png.data[idx + 2] = 0;
      png.data[idx + 3] = 0;
    }
  }
}
function buildChangedMask(canvasA, canvasB, width, height, threshold) {
  const mask = new Uint8Array(width * height);
  const thresholdByte = threshold * 255;
  for (let i = 0; i < width * height; i++) {
    const p = i * 4;
    const dr = Math.abs(canvasA.data[p] - canvasB.data[p]);
    const dg = Math.abs(canvasA.data[p + 1] - canvasB.data[p + 1]);
    const db = Math.abs(canvasA.data[p + 2] - canvasB.data[p + 2]);
    const da = Math.abs(canvasA.data[p + 3] - canvasB.data[p + 3]);
    if (dr > thresholdByte || dg > thresholdByte || db > thresholdByte || da > thresholdByte) {
      mask[i] = 1;
    }
  }
  return mask;
}
function clusterChangedRegions(changedMask, width, height) {
  const visited = new Uint8Array(width * height);
  const regions = [];
  for (let startY = 0; startY < height; startY++) {
    for (let startX = 0; startX < width; startX++) {
      const idx = startY * width + startX;
      if (visited[idx] || !changedMask[idx]) {
        visited[idx] = 1;
        continue;
      }
      const queue = [idx];
      visited[idx] = 1;
      let minX = startX;
      let maxX = startX;
      let minY = startY;
      let maxY = startY;
      let head = 0;
      while (head < queue.length) {
        const cur = queue[head++];
        const cy = Math.floor(cur / width);
        const cx = cur % width;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
        const neighbours = [
          cy > 0 ? cur - width : -1,
          cy < height - 1 ? cur + width : -1,
          cx > 0 ? cur - 1 : -1,
          cx < width - 1 ? cur + 1 : -1
        ];
        for (const nb of neighbours) {
          if (nb < 0 || visited[nb]) continue;
          if (changedMask[nb]) {
            visited[nb] = 1;
            queue.push(nb);
          }
        }
      }
      regions.push({
        x: minX,
        y: minY,
        width: maxX - minX + 1,
        height: maxY - minY + 1
      });
    }
  }
  regions.sort((a, b) => b.width * b.height - a.width * a.height);
  return regions.slice(0, 20);
}
var MAX_HEIGHT;
var init_visual_diff = __esm({
  "src/core/visual-diff.ts"() {
    "use strict";
    MAX_HEIGHT = 12e3;
  }
});

// src/core/suppression-engine.ts
import { z as z2 } from "zod";
function isRuleExpired(rule, nowMs) {
  if (!rule.expiresAt) return false;
  const parsed = Date.parse(rule.expiresAt);
  if (!Number.isFinite(parsed)) return false;
  return parsed <= nowMs;
}
function matchesPattern(message, pattern) {
  try {
    const regex = new RegExp(pattern, "i");
    return regex.test(message);
  } catch {
    return message.toLowerCase().includes(pattern.toLowerCase());
  }
}
function matchesRule(finding, rule) {
  if (rule.ruleId && finding.id !== rule.ruleId) {
    return false;
  }
  if (rule.profileId && finding.profileId !== rule.profileId) {
    return false;
  }
  if (rule.category && finding.category !== rule.category) {
    return false;
  }
  if (rule.messagePattern && !matchesPattern(finding.message, rule.messagePattern)) {
    return false;
  }
  return true;
}
function applySuppressions(findings, rules, now = Date.now()) {
  const activeRules = [];
  const expiredRules = [];
  for (const rawRule of rules) {
    const rule = SuppressionRuleSchema.parse(rawRule);
    if (isRuleExpired(rule, now)) {
      expiredRules.push(rule);
    } else {
      activeRules.push(rule);
    }
  }
  const active = [];
  const suppressed = [];
  for (const finding of findings) {
    const matchingRule = activeRules.find((rule) => matchesRule(finding, rule));
    if (matchingRule) {
      suppressed.push({ finding, rule: matchingRule });
    } else {
      active.push(finding);
    }
  }
  return { active, suppressed, expiredRules };
}
var SuppressionRuleSchema;
var init_suppression_engine = __esm({
  "src/core/suppression-engine.ts"() {
    "use strict";
    SuppressionRuleSchema = z2.object({
      ruleId: z2.string().min(1).optional(),
      profileId: z2.string().min(1).optional(),
      category: z2.string().min(1).optional(),
      messagePattern: z2.string().min(1).optional(),
      reason: z2.string().min(3),
      expiresAt: z2.string().optional()
    }).refine((r) => Boolean(r.ruleId || r.profileId || r.category || r.messagePattern), {
      message: "Suppression rule must specify at least one of ruleId, profileId, category, or messagePattern"
    });
  }
});

// src/core/resilience-scorer.ts
function isHeuristicFinding(finding) {
  const canonical = finding.details?.canonicalFinding;
  return canonical?.confidence === "heuristic";
}
function gradeForScore(score) {
  if (score >= 95) return "A+";
  if (score >= 88) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  if (score >= 45) return "D";
  return "F";
}
function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}
function calculateResilienceScore(profileResults, deduplicatedFindings) {
  let errorDeduction = 0;
  let warningDeduction = 0;
  let rawInfoDeduction = 0;
  const categoryDeductions = {};
  for (const finding of deduplicatedFindings) {
    const category = finding.category || "general";
    if (!categoryDeductions[category]) {
      categoryDeductions[category] = { main: 0, info: 0 };
    }
    if (finding.severity === "error") {
      errorDeduction += WEIGHT_ERROR;
      categoryDeductions[category].main += WEIGHT_ERROR;
    } else if (finding.severity === "warning") {
      const weight = isHeuristicFinding(finding) ? WEIGHT_WARNING_HEURISTIC : WEIGHT_WARNING_OBSERVED;
      warningDeduction += weight;
      categoryDeductions[category].main += weight;
    } else {
      rawInfoDeduction += WEIGHT_INFO;
      categoryDeductions[category].info += WEIGHT_INFO;
    }
  }
  const infoDeduction = Math.min(MAX_INFO_DEDUCTION, rawInfoDeduction);
  const crashedProfilesCount = profileResults.filter((r) => !r.success && Boolean(r.error)).length;
  const failedProfilesDeduction = crashedProfilesCount * WEIGHT_FAILED_PROFILE;
  const totalDeduction = errorDeduction + warningDeduction + infoDeduction + failedProfilesDeduction;
  const score = clampScore(100 - totalDeduction);
  const categoryScores = {};
  for (const [category, d] of Object.entries(categoryDeductions)) {
    const catTotal = d.main + Math.min(MAX_INFO_DEDUCTION, d.info);
    categoryScores[category] = clampScore(100 - catTotal);
  }
  return {
    score,
    grade: gradeForScore(score),
    categoryScores,
    deductions: {
      errors: errorDeduction,
      warnings: warningDeduction,
      info: infoDeduction,
      failedProfiles: failedProfilesDeduction
    }
  };
}
var WEIGHT_ERROR, WEIGHT_WARNING_OBSERVED, WEIGHT_WARNING_HEURISTIC, WEIGHT_INFO, MAX_INFO_DEDUCTION, WEIGHT_FAILED_PROFILE;
var init_resilience_scorer = __esm({
  "src/core/resilience-scorer.ts"() {
    "use strict";
    WEIGHT_ERROR = 12;
    WEIGHT_WARNING_OBSERVED = 4;
    WEIGHT_WARNING_HEURISTIC = 2;
    WEIGHT_INFO = 1;
    MAX_INFO_DEDUCTION = 10;
    WEIGHT_FAILED_PROFILE = 8;
  }
});

// src/reports/html-generator.ts
var HTMLReportGenerator;
var init_html_generator = __esm({
  "src/reports/html-generator.ts"() {
    "use strict";
    HTMLReportGenerator = class {
      async generate(report, options) {
        const content = this.generateHTMLContent(report, options);
        const filename = `hauntview-grimoire-${report.id}.html`;
        return {
          format: "html",
          content,
          filename,
          mimeType: "text/html"
        };
      }
      generateHTMLContent(report, options) {
        const theme = this.darkTheme();
        const findings = this.getAllFindings(report);
        const statistics = this.calculateStatistics(report);
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HauntView Grimoire - S\xE9ance Report</title>
  <style>
    ${this.getStyles(theme)}
  </style>
</head>
<body>
  <div class="parchment">
    ${this.renderHeader(report, statistics)}
    ${this.renderTOC()}
    ${this.renderExecutiveSummary(report, statistics)}
    ${this.renderFindingsBySeverity(findings)}
    ${this.renderFindingsByCategory(findings)}
    ${this.renderProfileDetails(report)}
    ${options.includeScreenshots ? this.renderScreenshots(report) : ""}
    ${this.renderFooter()}
  </div>
</body>
</html>`;
      }
      renderHeader(report, statistics) {
        const theme = this.darkTheme();
        const passRate = (statistics.successfulProfiles / statistics.totalProfiles * 100).toFixed(1);
        const hasErrors = statistics.errorCount > 0;
        return `
    <header class="grimoire-header">
      <div class="wax-seal">
        <svg viewBox="0 0 100 100" class="seal-svg">
          <circle cx="50" cy="50" r="45" fill="none" stroke="${theme.secondary}" stroke-width="2"/>
          <path d="M50 20 L50 35 M50 65 L50 80 M20 50 L35 50 M65 50 L80 50" stroke="${theme.accent}" stroke-width="2"/>
          <circle cx="50" cy="50" r="15" fill="${theme.accent}" opacity="0.3"/>
        </svg>
      </div>
      <div class="header-content">
        <div class="specimen-label">SPIRIT PHOTOGRAPHY GRIMOIRE</div>
        <h1>HauntView S\xE9ance Report</h1>
        <p class="subtitle">Web Resilience Audit \u2022 Kiroween 2026</p>
        <div class="meta-grid">
          <div class="meta-item">
            <span class="meta-label">House</span>
            <code class="meta-value">${this.escapeHtml(report.url)}</code>
          </div>
          <div class="meta-item">
            <span class="meta-label">Duration</span>
            <span class="meta-value">${(report.duration / 1e3).toFixed(2)}s</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Generated</span>
            <span class="meta-value">${new Date(report.startTime).toLocaleString()}</span>
          </div>
        </div>
        <div class="status-banner ${hasErrors ? "has-errors" : "no-errors"}">
          <div class="status-badge">
            ${hasErrors ? "OMENS DETECTED" : "NO OMENS"}
          </div>
          <div class="status-metrics">
            ${report.summary.resilienceScore !== void 0 ? `<span>Score: ${report.summary.resilienceScore}/100${report.summary.grade ? ` (${this.escapeHtml(report.summary.grade)})` : ""}</span>` : ""}
            <span>${passRate}% rites passed</span>
            <span>${statistics.totalFindings} findings</span>
            ${report.summary.suppressedFindings && report.summary.suppressedFindings > 0 ? `<span>${report.summary.suppressedFindings} suppressed</span>` : ""}
          </div>
        </div>
      </div>
    </header>`;
      }
      renderTOC() {
        return `
    <nav class="table-of-contents">
      <h2>Contents</h2>
      <ul>
        <li><a href="#summary">Executive Summary</a></li>
        <li><a href="#severity">Omens by Severity</a></li>
        <li><a href="#category">Omens by Category</a></li>
        <li><a href="#profiles">Rite Details</a></li>
        ${this.hasScreenshots() ? '<li><a href="#apparitions">Gallery of Apparitions</a></li>' : ""}
      </ul>
    </nav>`;
      }
      renderExecutiveSummary(report, statistics) {
        return `
    <section id="summary" class="section">
      <div class="section-header">
        <h2>Executive Summary</h2>
        <div class="section-decorator"></div>
      </div>
      <div class="metrics-grid">
        ${report.summary.resilienceScore !== void 0 ? `<div class="metric-card">
          <div class="metric-value">${report.summary.resilienceScore}/100${report.summary.grade ? ` (${this.escapeHtml(report.summary.grade)})` : ""}</div>
          <div class="metric-label">Resilience Score</div>
        </div>` : ""}
        <div class="metric-card">
          <div class="metric-value">${statistics.totalProfiles}</div>
          <div class="metric-label">Rites Conducted</div>
        </div>
        <div class="metric-card">
          <div class="metric-value success">${statistics.successfulProfiles}</div>
          <div class="metric-label">Passed</div>
        </div>
        <div class="metric-card">
          <div class="metric-value ${statistics.errorCount > 0 ? "error" : "success"}">${statistics.errorCount}</div>
          <div class="metric-label">Screams</div>
        </div>
        <div class="metric-card">
          <div class="metric-value">${statistics.totalFindings}</div>
          <div class="metric-label">Total Omens</div>
        </div>
        ${report.summary.suppressedFindings && report.summary.suppressedFindings > 0 ? `<div class="metric-card">
          <div class="metric-value">${report.summary.suppressedFindings}</div>
          <div class="metric-label">Suppressed</div>
        </div>` : ""}
      </div>
      <div class="breakdown-panel">
        <h3>Omen Distribution</h3>
        <table class="distribution-table">
          <tbody>
            <tr>
              <td class="severity-label serious">Screams</td>
              <td><span class="count-badge serious">${report.summary.findingsBySeverity.error}</span></td>
            </tr>
            <tr>
              <td class="severity-label warning">Chills</td>
              <td><span class="count-badge warning">${report.summary.findingsBySeverity.warning}</span></td>
            </tr>
            <tr>
              <td class="severity-label whisper">Whispers</td>
              <td><span class="count-badge whisper">${report.summary.findingsBySeverity.info}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>`;
      }
      renderFindingsBySeverity(findings) {
        const bySeverity = this.groupBySeverity(findings);
        const severities = ["error", "warning", "info"];
        let html = `<section id="severity" class="section">
      <div class="section-header">
        <h2>Omens by Severity</h2>
        <div class="section-decorator"></div>
      </div>`;
        for (const severity of severities) {
          const items = bySeverity[severity] || [];
          const severityName = severity === "error" ? "Screams" : severity === "warning" ? "Chills" : "Whispers";
          html += `
      <div class="omen-group">
        <h3 class="severity-${severity}">
          <span class="severity-icon"></span>
          ${severityName} (${items.length})
        </h3>
        ${items.length > 0 ? `
        <table class="omen-table">
          <thead>
            <tr>
              <th>Rite</th>
              <th>Category</th>
              <th>Omen</th>
            </tr>
          </thead>
          <tbody>
            ${items.map((f) => this.renderFindingRow(f)).join("")}
          </tbody>
        </table>
        ` : '<p class="no-omens">No omens of this severity</p>'}
      </div>`;
        }
        html += `</section>`;
        return html;
      }
      renderFindingsByCategory(findings) {
        const byCategory = this.groupByCategory(findings);
        let html = `<section id="category" class="section">
      <div class="section-header">
        <h2>Omens by Category</h2>
        <div class="section-decorator"></div>
      </div>`;
        for (const [category, items] of Object.entries(byCategory)) {
          html += `
      <div class="omen-group">
        <h3>
          <span class="category-icon"></span>
          ${category} (${items.length})
        </h3>
        ${items.length > 0 ? `
        <table class="omen-table">
          <thead>
            <tr>
              <th>Severity</th>
              <th>Rite</th>
              <th>Omen</th>
            </tr>
          </thead>
          <tbody>
            ${items.map((f) => this.renderFindingRow(f)).join("")}
          </tbody>
        </table>
        ` : '<p class="no-omens">No omens in this category</p>'}
      </div>`;
        }
        html += `</section>`;
        return html;
      }
      renderProfileDetails(report) {
        let html = `<section id="profiles" class="section">
      <div class="section-header">
        <h2>Rite Details</h2>
        <div class="section-decorator"></div>
      </div>`;
        for (const profile of report.profileResults) {
          const statusIcon = profile.success ? "\u2713" : "\u2717";
          html += `
      <div class="rite-card">
        <div class="rite-header ${profile.success ? "passed" : "failed"}">
          <div class="rite-status">${statusIcon}</div>
          <div class="rite-info">
            <h3>${profile.profileName}</h3>
            <div class="rite-meta">
              <span>Duration: ${profile.duration}ms</span>
              <span>Findings: ${profile.findings.length}</span>
            </div>
          </div>
        </div>
        <div class="rite-findings">
          ${profile.findings.length > 0 ? `
            <table class="omen-table">
              <thead>
                <tr>
                  <th>Severity</th>
                  <th>Category</th>
                  <th>Omen</th>
                </tr>
              </thead>
              <tbody>
                ${profile.findings.map((f) => this.renderFindingRow(f)).join("")}
              </tbody>
            </table>
          ` : '<p class="no-omens">No omens detected</p>'}
        </div>
      </div>`;
        }
        html += `</section>`;
        return html;
      }
      renderScreenshots(report) {
        const allScreenshots = report.profileResults.flatMap((p) => p.screenshots.map((s) => ({ ...s, profile: p.profileName }))).filter((s) => s.fileName);
        if (allScreenshots.length === 0) {
          return "";
        }
        let html = `<section id="apparitions" class="section">
      <div class="section-header">
        <h2>Gallery of Apparitions</h2>
        <div class="section-decorator"></div>
      </div>
      <div class="apparition-grid">`;
        for (const screenshot of allScreenshots) {
          const src = screenshot.fileName.startsWith("screenshots/") || screenshot.fileName.startsWith("http") || screenshot.fileName.startsWith("/") ? screenshot.fileName : `screenshots/${screenshot.fileName}`;
          html += `
      <div class="apparition-plate">
        <div class="plate-header">
          <span class="plate-label">${screenshot.profile}</span>
          <span class="plate-time">${new Date(screenshot.timestamp).toLocaleTimeString()}</span>
        </div>
        <div class="plate-frame">
          <img src="${src}" alt="Apparition from ${screenshot.profile}">
        </div>
      </div>`;
        }
        html += `</div></section>`;
        return html;
      }
      renderFindingRow(finding) {
        const screenshotRef = finding.details?.screenshot;
        const screenshotSrc = screenshotRef ? screenshotRef.startsWith("screenshots/") || screenshotRef.startsWith("http") || screenshotRef.startsWith("/") ? screenshotRef : `screenshots/${screenshotRef}` : null;
        return `
    <tr>
      <td><span class="severity-mark severity-${finding.severity}">${finding.severity.toUpperCase()}</span></td>
      <td>${this.escapeHtml(finding.category)}</td>
      <td>
        <span class="omen-text">${this.escapeHtml(finding.message)}</span>
        ${screenshotSrc ? `<div class="screenshot-link"><a href="${screenshotSrc}" target="_blank">View Apparition Plate</a></div>` : ""}
      </td>
    </tr>`;
      }
      renderFooter() {
        return `
    <footer class="grimoire-footer">
      <div class="footer-seal">
        <svg viewBox="0 0 60 60" class="footer-ghost">
          <path d="M30 10 C20 10, 15 20, 15 30 C15 40, 20 50, 30 50 C40 50, 45 40, 45 30 C45 20, 40 10, 30 10" fill="none" stroke="currentColor" stroke-width="2"/>
          <circle cx="25" cy="25" r="2" fill="currentColor"/>
          <circle cx="35" cy="25" r="2" fill="currentColor"/>
          <path d="M30 35 L25 45 L35 45 Z" fill="currentColor"/>
        </svg>
      </div>
      <div class="footer-content">
        <p>Generated by <strong>HauntView v0.0.1</strong></p>
        <p>Kiroween 2026 Hackathon Submission</p>
        <p class="footer-motto">See what breaks before your users do</p>
      </div>
    </footer>`;
      }
      getStyles(theme) {
        return `
      :root {
        --primary: ${theme.primary};
        --secondary: ${theme.secondary};
        --accent: ${theme.accent};
        --bg: ${theme.bg};
        --bg-alt: ${theme.bgAlt};
        --text: ${theme.text};
        --text-muted: ${theme.textMuted};
        --border: ${theme.border};
      }

      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        font-family: 'Georgia', 'Times New Roman', serif;
        background-color: var(--bg);
        color: var(--text);
        line-height: 1.7;
        background-image: 
          radial-gradient(#8a829518 0.5px, transparent 0.5px),
          radial-gradient(ellipse at 85% 15%, rgba(45, 31, 61, 0.4), transparent 50%),
          radial-gradient(ellipse at 20% 85%, rgba(255, 121, 31, 0.12), transparent 45%);
        background-size: 20px 20px, 100% 100%, 100% 100%;
        background-attachment: fixed;
      }

      .parchment {
        max-width: 1000px;
        margin: 0 auto;
        padding: 60px 40px;
        background: linear-gradient(160deg, rgba(28, 21, 35, 0.9) 0%, rgba(15, 11, 21, 0.95) 100%);
        border: 1px solid rgba(255, 121, 31, 0.2);
        border-radius: 8px;
        box-shadow: 0 4px 24px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 157, 77, 0.08);
      }

      .grimoire-header {
        text-align: center;
        padding: 40px 0 50px;
        border-bottom: 2px solid var(--border);
        margin-bottom: 50px;
        position: relative;
      }

      .wax-seal {
        width: 80px;
        height: 80px;
        margin: 0 auto 20px;
        position: relative;
      }

      .seal-svg {
        width: 100%;
        height: 100%;
        filter: drop-shadow(0 0 12px rgba(255, 121, 31, 0.4));
      }

      .specimen-label {
        font-family: 'Courier New', monospace;
        font-size: 9px;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: var(--accent);
        background: rgba(255, 121, 31, 0.08);
        border: 1px solid rgba(255, 121, 31, 0.3);
        padding: 6px 12px;
        border-radius: 3px;
        display: inline-block;
        margin-bottom: 16px;
      }

      .header-content h1 {
        font-size: 2.8rem;
        font-weight: 600;
        letter-spacing: -0.03em;
        margin-bottom: 8px;
        color: var(--text);
      }

      .subtitle {
        font-size: 1rem;
        color: var(--text-muted);
        margin-bottom: 30px;
        font-style: italic;
      }

      .meta-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 20px;
        margin-bottom: 30px;
      }

      .meta-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 12px;
        background: rgba(28, 21, 35, 0.5);
        border: 1px solid var(--border);
        border-radius: 4px;
      }

      .meta-label {
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: var(--text-muted);
        margin-bottom: 4px;
      }

      .meta-value {
        font-family: 'Courier New', monospace;
        font-size: 13px;
        color: var(--text);
      }

      .status-banner {
        display: flex;
        gap: 20px;
        align-items: center;
        justify-content: center;
        padding: 16px;
        border-radius: 4px;
        margin-top: 20px;
      }

      .status-banner.no-errors {
        background: rgba(22, 163, 74, 0.1);
        border: 1px solid rgba(22, 163, 74, 0.3);
      }

      .status-banner.has-errors {
        background: rgba(220, 38, 38, 0.1);
        border: 1px solid rgba(220, 38, 38, 0.3);
      }

      .status-badge {
        font-family: 'Courier New', monospace;
        font-size: 12px;
        font-weight: 600;
        padding: 8px 16px;
        border-radius: 3px;
        text-transform: uppercase;
        letter-spacing: 0.1em;
      }

      .status-banner.no-errors .status-badge {
        background: rgba(22, 163, 74, 0.2);
        color: #86efac;
      }

      .status-banner.has-errors .status-badge {
        background: rgba(220, 38, 38, 0.2);
        color: #fca5a5;
      }

      .status-metrics {
        display: flex;
        gap: 20px;
        font-size: 13px;
        color: var(--text-muted);
      }

      .table-of-contents {
        background: rgba(28, 21, 35, 0.5);
        padding: 24px;
        border-radius: 6px;
        margin-bottom: 50px;
        border-left: 3px solid var(--accent);
      }

      .table-of-contents h2 {
        font-size: 1.2rem;
        margin-bottom: 16px;
        color: var(--text);
      }

      .table-of-contents ul {
        list-style: none;
      }

      .table-of-contents li {
        margin: 10px 0;
      }

      .table-of-contents a {
        color: var(--accent);
        text-decoration: none;
        font-size: 14px;
        transition: color 0.2s;
      }

      .table-of-contents a:hover {
        color: #ff9448;
        text-decoration: underline;
      }

      .section {
        margin-bottom: 60px;
      }

      .section-header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 24px;
        padding-bottom: 12px;
        border-bottom: 1px solid var(--border);
      }

      .section-header h2 {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--text);
      }

      .section-decorator {
        flex: 1;
        height: 1px;
        background: linear-gradient(90deg, var(--accent), transparent);
      }

      .metrics-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 20px;
        margin-bottom: 30px;
      }

      .metric-card {
        background: rgba(28, 21, 35, 0.5);
        padding: 24px;
        border-radius: 6px;
        text-align: center;
        border-top: 3px solid var(--accent);
      }

      .metric-value {
        font-size: 2.5rem;
        font-weight: 600;
        color: var(--accent);
        margin-bottom: 8px;
      }

      .metric-value.success {
        color: #86efac;
      }

      .metric-value.error {
        color: #fca5a5;
      }

      .metric-label {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: var(--text-muted);
      }

      .breakdown-panel {
        background: rgba(28, 21, 35, 0.5);
        padding: 24px;
        border-radius: 6px;
      }

      .breakdown-panel h3 {
        font-size: 1rem;
        margin-bottom: 16px;
        color: var(--text);
      }

      .distribution-table {
        width: 100%;
        border-collapse: collapse;
      }

      .distribution-table td {
        padding: 12px 16px;
        border-bottom: 1px solid var(--border);
      }

      .severity-label {
        font-size: 13px;
        font-weight: 500;
      }

      .severity-label.serious {
        color: #fca5a5;
      }

      .severity-label.warning {
        color: #fed7aa;
      }

      .severity-label.whisper {
        color: #93c5fd;
      }

      .count-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 12px;
        font-weight: 600;
        font-size: 12px;
      }

      .count-badge.serious {
        background: rgba(220, 38, 38, 0.2);
        color: #fca5a5;
      }

      .count-badge.warning {
        background: rgba(234, 88, 12, 0.2);
        color: #fed7aa;
      }

      .count-badge.whisper {
        background: rgba(59, 130, 246, 0.2);
        color: #93c5fd;
      }

      .omen-group {
        background: rgba(28, 21, 35, 0.5);
        padding: 24px;
        border-radius: 6px;
        margin-bottom: 20px;
      }

      .omen-group h3 {
        font-size: 1.1rem;
        margin-bottom: 16px;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .severity-icon {
        width: 8px;
        height: 8px;
        border-radius: 50%;
      }

      .severity-error .severity-icon {
        background: #dc2626;
        box-shadow: 0 0 8px rgba(220, 38, 38, 0.6);
      }

      .severity-warning .severity-icon {
        background: #ea580c;
        box-shadow: 0 0 8px rgba(234, 88, 12, 0.6);
      }

      .severity-info .severity-icon {
        background: #3b82f6;
        box-shadow: 0 0 8px rgba(59, 130, 246, 0.6);
      }

      .category-icon {
        width: 8px;
        height: 8px;
        border-radius: 2px;
        background: var(--accent);
      }

      .omen-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
      }

      .omen-table thead {
        background: rgba(255, 121, 31, 0.1);
      }

      .omen-table th {
        padding: 12px 16px;
        text-align: left;
        font-weight: 600;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--text-muted);
      }

      .omen-table td {
        padding: 12px 16px;
        border-bottom: 1px solid var(--border);
      }

      .omen-table tbody tr:hover {
        background: rgba(255, 121, 31, 0.05);
      }

      .severity-mark {
        display: inline-block;
        padding: 3px 8px;
        border-radius: 3px;
        font-size: 10px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .severity-mark.serious {
        background: rgba(220, 38, 38, 0.2);
        color: #fca5a5;
      }

      .severity-mark.warning {
        background: rgba(234, 88, 12, 0.2);
        color: #fed7aa;
      }

      .severity-mark.info {
        background: rgba(59, 130, 246, 0.2);
        color: #93c5fd;
      }

      .omen-text {
        color: var(--text);
      }

      .screenshot-link {
        margin-top: 6px;
      }

      .screenshot-link a {
        color: var(--accent);
        font-size: 11px;
        text-decoration: none;
        transition: color 0.2s;
      }

      .screenshot-link a:hover {
        color: #ff9448;
        text-decoration: underline;
      }

      .no-omens {
        color: var(--text-muted);
        font-style: italic;
        text-align: center;
        padding: 20px;
      }

      .rite-card {
        background: rgba(28, 21, 35, 0.5);
        border-radius: 6px;
        margin-bottom: 20px;
        overflow: hidden;
      }

      .rite-header {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px 20px;
        border-left: 4px solid;
      }

      .rite-header.passed {
        border-left-color: #86efac;
      }

      .rite-header.failed {
        border-left-color: #fca5a5;
      }

      .rite-status {
        font-size: 24px;
        font-weight: 600;
      }

      .rite-header.passed .rite-status {
        color: #86efac;
      }

      .rite-header.failed .rite-status {
        color: #fca5a5;
      }

      .rite-info h3 {
        font-size: 14px;
        margin-bottom: 4px;
        color: var(--text);
      }

      .rite-meta {
        display: flex;
        gap: 16px;
        font-size: 12px;
        color: var(--text-muted);
      }

      .rite-findings {
        padding: 16px 20px;
      }

      .apparition-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 20px;
      }

      .apparition-plate {
        background: rgba(28, 21, 35, 0.5);
        border-radius: 6px;
        overflow: hidden;
        border: 1px solid var(--border);
      }

      .plate-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        background: rgba(255, 121, 31, 0.05);
        border-bottom: 1px solid var(--border);
      }

      .plate-label {
        font-family: 'Courier New', monospace;
        font-size: 11px;
        color: var(--accent);
      }

      .plate-time {
        font-size: 11px;
        color: var(--text-muted);
      }

      .plate-frame {
        aspect-ratio: 16/10;
        background: #0a0711;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .plate-frame img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .grimoire-footer {
        margin-top: 60px;
        padding-top: 30px;
        border-top: 1px solid var(--border);
        display: flex;
        align-items: center;
        gap: 20px;
      }

      .footer-seal {
        width: 40px;
        height: 40px;
        flex-shrink: 0;
      }

      .footer-ghost {
        width: 100%;
        height: 100%;
        color: var(--accent);
        opacity: 0.5;
      }

      .footer-content {
        flex: 1;
      }

      .footer-content p {
        font-size: 12px;
        color: var(--text-muted);
        margin-bottom: 4px;
      }

      .footer-content strong {
        color: var(--text);
      }

      .footer-motto {
        font-style: italic;
        color: var(--accent);
      }

      @media (max-width: 768px) {
        .parchment {
          padding: 30px 20px;
        }

        .header-content h1 {
          font-size: 2rem;
        }

        .meta-grid {
          grid-template-columns: 1fr;
        }

        .metrics-grid {
          grid-template-columns: 1fr 1fr;
        }

        .omen-table {
          font-size: 12px;
        }

        .omen-table th,
        .omen-table td {
          padding: 8px 12px;
        }

        .apparition-grid {
          grid-template-columns: 1fr;
        }
      }

      @media print {
        body {
          background: white;
          color: black;
        }

        .parchment {
          box-shadow: none;
          border: 1px solid #ccc;
        }

        .table-of-contents {
          page-break-after: always;
        }

        .section {
          page-break-inside: avoid;
        }
      }
    `;
      }
      darkTheme() {
        return {
          primary: "#1c1629",
          secondary: "#0a0711",
          accent: "#ff791f",
          bg: "#0a0711",
          bgAlt: "#1c1629",
          text: "#f5f0e8",
          textMuted: "#8a8295",
          border: "#46334b"
        };
      }
      getAllFindings(report) {
        return report.profileResults.flatMap((p) => p.findings);
      }
      hasScreenshots() {
        return true;
      }
      calculateStatistics(report) {
        const allFindings = this.getAllFindings(report);
        return {
          totalProfiles: report.profileResults.length,
          successfulProfiles: report.profileResults.filter((p) => p.success).length,
          errorCount: allFindings.filter((f) => f.severity === "error").length,
          totalFindings: allFindings.length
        };
      }
      groupBySeverity(findings) {
        return {
          error: findings.filter((f) => f.severity === "error"),
          warning: findings.filter((f) => f.severity === "warning"),
          info: findings.filter((f) => f.severity === "info")
        };
      }
      groupByCategory(findings) {
        const grouped = {};
        for (const finding of findings) {
          const category = finding.category || "uncategorized";
          if (!grouped[category]) {
            grouped[category] = [];
          }
          grouped[category].push(finding);
        }
        return grouped;
      }
      escapeHtml(text) {
        if (!text) return "";
        return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
      }
    };
  }
});

// src/reports/markdown-generator.ts
var MarkdownReportGenerator;
var init_markdown_generator = __esm({
  "src/reports/markdown-generator.ts"() {
    "use strict";
    MarkdownReportGenerator = class {
      async generate(report, options) {
        const content = this.generateMarkdownContent(report, options);
        const filename = `hauntview-report-${report.id}.md`;
        return {
          format: "markdown",
          content,
          filename,
          mimeType: "text/markdown"
        };
      }
      generateMarkdownContent(report, options) {
        const findings = this.getAllFindings(report);
        const statistics = this.calculateStatistics(report);
        let markdown = "";
        markdown += this.renderHeader(report, statistics);
        markdown += this.renderTOC();
        markdown += this.renderExecutiveSummary(report, statistics);
        markdown += this.renderFindingsBySeverity(findings);
        markdown += this.renderFindingsByCategory(findings);
        markdown += this.renderProfileDetails(report);
        if (options.includeScreenshots) {
          markdown += this.renderScreenshots(report);
        }
        markdown += this.renderFooter();
        return markdown;
      }
      renderHeader(report, statistics) {
        const passRate = (statistics.successfulProfiles / statistics.totalProfiles * 100).toFixed(1);
        const status = statistics.errorCount === 0 ? "\u2705 PASS" : "\u274C ISSUES FOUND";
        const scoreLine = report.summary.resilienceScore !== void 0 ? `- **Resilience Score:** ${report.summary.resilienceScore}/100${report.summary.grade ? ` (Grade ${report.summary.grade})` : ""}
` : "";
        const suppressedLine = report.summary.suppressedFindings && report.summary.suppressedFindings > 0 ? `- **Suppressed Findings:** ${report.summary.suppressedFindings}
` : "";
        return `# \u{1F47B} HauntView Testing Report

> Comprehensive Web Testing Analysis

## Report Status: ${status}

**URL:** \`${report.url}\`  
**Generated:** ${new Date(report.startTime).toLocaleString()}  
**Duration:** ${(report.duration / 1e3).toFixed(2)}s  

### Quick Stats
${scoreLine}- **Pass Rate:** ${passRate}%
- **Profiles Run:** ${statistics.totalProfiles}
- **Profiles Passed:** ${statistics.successfulProfiles}
- **Total Findings:** ${statistics.totalFindings}
  - Errors: ${statistics.errorCount}
  - Warnings: ${statistics.warningCount}
  - Info: ${statistics.infoCount}
${suppressedLine}
---

`;
      }
      renderTOC() {
        return `## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Findings by Severity](#findings-by-severity)
3. [Findings by Category](#findings-by-category)
4. [Profile Details](#profile-details)
5. [Recommendations](#recommendations)

---

`;
      }
      renderExecutiveSummary(report, statistics) {
        let markdown = `## Executive Summary

### Overview
This HauntView test report analyzes the website against ${statistics.totalProfiles} testing profiles covering:
- Device compatibility (mobile, tablet, desktop)
- Accessibility standards
- Internationalization support
- Performance metrics
- Browser compatibility

### Results

| Metric | Value |
|--------|-------|
${report.summary.resilienceScore !== void 0 ? `| Resilience Score | ${report.summary.resilienceScore}/100${report.summary.grade ? ` (${report.summary.grade})` : ""} |
` : ""}| Total Profiles | ${statistics.totalProfiles} |
| Profiles Passed | ${statistics.successfulProfiles} |
| Total Findings | ${statistics.totalFindings} |
| Errors | ${statistics.errorCount} |
| Warnings | ${statistics.warningCount} |
| Info Messages | ${statistics.infoCount} |
${report.summary.suppressedFindings && report.summary.suppressedFindings > 0 ? `| Suppressed Findings | ${report.summary.suppressedFindings} |
` : ""}

### Key Findings

`;
        if (statistics.errorCount > 0) {
          markdown += `\u{1F534} **${statistics.errorCount} Critical Issues** - Require immediate attention

`;
        }
        if (statistics.warningCount > 0) {
          markdown += `\u{1F7E1} **${statistics.warningCount} Warnings** - Should be reviewed and fixed

`;
        }
        if (statistics.infoCount > 0) {
          markdown += `\u2139\uFE0F **${statistics.infoCount} Info Messages** - Suggestions for improvement

`;
        }
        markdown += `---

`;
        return markdown;
      }
      renderFindingsBySeverity(findings) {
        let markdown = `## Findings by Severity

`;
        const errors = findings.filter((f) => f.severity === "error");
        markdown += this.renderSeveritySection("\u{1F534} Errors", errors, errors.length > 0);
        const warnings = findings.filter((f) => f.severity === "warning");
        markdown += this.renderSeveritySection("\u{1F7E1} Warnings", warnings, warnings.length > 0);
        const infos = findings.filter((f) => f.severity === "info");
        markdown += this.renderSeveritySection("\u2139\uFE0F Information", infos, infos.length > 0);
        markdown += `---

`;
        return markdown;
      }
      renderSeveritySection(title, findings, hasFindings) {
        if (!hasFindings) {
          return `### ${title}

No findings.

`;
        }
        let markdown = `### ${title} (${findings.length})

| Profile | Category | Message |
|---------|----------|---------|
`;
        for (const finding of findings) {
          markdown += `| ${finding.profileId} | ${finding.category} | ${finding.message} |
`;
        }
        markdown += "\n";
        return markdown;
      }
      renderFindingsByCategory(findings) {
        const byCategory = this.groupByCategory(findings);
        let markdown = `## Findings by Category

`;
        for (const [category, items] of Object.entries(byCategory).sort()) {
          const errorCount = items.filter((f) => f.severity === "error").length;
          const warningCount = items.filter((f) => f.severity === "warning").length;
          const infoCount = items.filter((f) => f.severity === "info").length;
          markdown += `### \u{1F4C2} ${category} (${items.length} total)

| Severity | Count |
|----------|-------|
| \u{1F534} Error | ${errorCount} |
| \u{1F7E1} Warning | ${warningCount} |
| \u2139\uFE0F Info | ${infoCount} |

`;
          markdown += `| Profile | Message |
`;
          markdown += `|---------|----------|
`;
          for (const finding of items) {
            const severityIcon = finding.severity === "error" ? "\u{1F534}" : finding.severity === "warning" ? "\u{1F7E1}" : "\u2139\uFE0F";
            markdown += `| ${severityIcon} ${finding.profileId} | ${finding.message} |
`;
          }
          markdown += "\n";
        }
        markdown += `---

`;
        return markdown;
      }
      renderProfileDetails(report) {
        let markdown = `## Profile Details

`;
        for (const profile of report.profileResults) {
          const status = profile.success ? "\u2705" : "\u274C";
          const findingCount = profile.findings.length;
          markdown += `### ${status} ${profile.profileName}

**Duration:** ${profile.duration}ms  
**Findings:** ${findingCount}

`;
          if (findingCount === 0) {
            markdown += "No findings - this profile passed successfully!\n\n";
          } else {
            markdown += `| Severity | Category | Message |
`;
            markdown += `|----------|----------|----------|
`;
            for (const finding of profile.findings) {
              const severityIcon = finding.severity === "error" ? "\u{1F534}" : finding.severity === "warning" ? "\u{1F7E1}" : "\u2139\uFE0F";
              const plateRef = finding.details?.screenshot ? ` ([View Plate](screenshots/${finding.details.screenshot}))` : "";
              markdown += `| ${severityIcon} | ${finding.category} | ${finding.message}${plateRef} |
`;
            }
            markdown += "\n";
          }
        }
        markdown += `---

`;
        return markdown;
      }
      renderScreenshots(report) {
        const allScreenshots = report.profileResults.flatMap((p) => p.screenshots.map((s) => ({ ...s, profile: p.profileName }))).filter((s) => s.fileName);
        if (allScreenshots.length === 0) {
          return "";
        }
        let markdown = `## Spirit Photography Apparition Plates

`;
        for (const screenshot of allScreenshots) {
          const src = screenshot.fileName.startsWith("screenshots/") || screenshot.fileName.startsWith("http") || screenshot.fileName.startsWith("/") ? screenshot.fileName : `screenshots/${screenshot.fileName}`;
          markdown += `### ${screenshot.profile}

![Apparition Plate: ${screenshot.profile}](${src})  
*Captured: ${new Date(screenshot.timestamp).toLocaleTimeString()}*

`;
        }
        markdown += `---

`;
        return markdown;
      }
      renderFooter() {
        return `## Recommendations

### High Priority (Errors)
Address all critical errors immediately. These issues impact core functionality or user experience.

### Medium Priority (Warnings)
Review and fix warnings when possible. These represent best practices and accessibility concerns.

### Low Priority (Info)
Consider implementing suggestions from info messages for further optimization.

---

*Generated by **HauntView v0.0.1** | ${(/* @__PURE__ */ new Date()).toLocaleString()}*  
*Built for Kiroween 2026 Hackathon*
`;
      }
      getAllFindings(report) {
        return report.profileResults.flatMap((p) => p.findings);
      }
      calculateStatistics(report) {
        const allFindings = this.getAllFindings(report);
        return {
          totalProfiles: report.profileResults.length,
          successfulProfiles: report.profileResults.filter((p) => p.success).length,
          errorCount: allFindings.filter((f) => f.severity === "error").length,
          warningCount: allFindings.filter((f) => f.severity === "warning").length,
          infoCount: allFindings.filter((f) => f.severity === "info").length,
          totalFindings: allFindings.length
        };
      }
      groupByCategory(findings) {
        const grouped = {};
        for (const finding of findings) {
          const category = finding.category || "uncategorized";
          if (!grouped[category]) {
            grouped[category] = [];
          }
          grouped[category].push(finding);
        }
        return grouped;
      }
    };
  }
});

// src/reports/sarif-generator.ts
function mapSeverityToSarifLevel(severity) {
  switch (severity) {
    case "error":
      return "error";
    case "warning":
      return "warning";
    case "info":
    default:
      return "note";
  }
}
function deriveRuleId(finding) {
  const canonical = finding.details?.canonicalFinding;
  if (canonical?.ruleId) return canonical.ruleId;
  return `${finding.profileId}.${finding.category || finding.id}`;
}
var SarifReportGenerator;
var init_sarif_generator = __esm({
  "src/reports/sarif-generator.ts"() {
    "use strict";
    init_version();
    SarifReportGenerator = class {
      async generate(report, options) {
        void options;
        const allFindings = report.profileResults.flatMap((r) => r.findings);
        const rulesMap = /* @__PURE__ */ new Map();
        const results = allFindings.map((finding) => {
          const ruleId = deriveRuleId(finding);
          const level = mapSeverityToSarifLevel(finding.severity);
          if (!rulesMap.has(ruleId)) {
            rulesMap.set(ruleId, {
              id: ruleId,
              name: ruleId,
              shortDescription: {
                text: finding.message.slice(0, 200)
              },
              defaultConfiguration: { level },
              properties: {
                category: finding.category
              }
            });
          }
          const artifactUri = finding.location?.file || report.url;
          const logicalLocationName = finding.location?.selector || finding.profileId;
          return {
            ruleId,
            level,
            message: {
              text: `[${finding.profileId}] ${finding.message}`
            },
            locations: [
              {
                physicalLocation: {
                  artifactLocation: {
                    uri: artifactUri
                  },
                  ...finding.location?.line ? {
                    region: {
                      startLine: finding.location.line,
                      ...finding.location.column ? { startColumn: finding.location.column } : {}
                    }
                  } : {}
                },
                logicalLocations: [
                  {
                    name: logicalLocationName,
                    kind: "element"
                  }
                ]
              }
            ],
            properties: {
              profileId: finding.profileId,
              category: finding.category,
              canonicalHash: finding.canonicalHash,
              evidenceCount: finding.evidence.length
            }
          };
        });
        const sarif = {
          $schema: "https://json.schemastore.org/sarif-2.1.0.json",
          version: "2.1.0",
          runs: [
            {
              tool: {
                driver: {
                  name: "HauntView",
                  version: VERSION,
                  informationUri: "https://github.com/kingjethro999/hauntview",
                  rules: Array.from(rulesMap.values())
                }
              },
              invocations: [
                {
                  executionSuccessful: true,
                  startTimeUtc: new Date(report.startTime).toISOString(),
                  endTimeUtc: new Date(report.endTime).toISOString()
                }
              ],
              results,
              properties: {
                reportId: report.id,
                targetUrl: report.url,
                resilienceScore: report.summary.resilienceScore,
                grade: report.summary.grade
              }
            }
          ]
        };
        return {
          format: "sarif",
          content: JSON.stringify(sarif, null, 2),
          filename: `hauntview-report-${report.id}.sarif`,
          mimeType: "application/sarif+json"
        };
      }
    };
  }
});

// src/reports/zip-generator.ts
import JSZip from "jszip";
import fs3 from "fs/promises";
import path3 from "path";
var SCREENSHOTS_DIR, ZipReportGenerator;
var init_zip_generator = __esm({
  "src/reports/zip-generator.ts"() {
    "use strict";
    init_html_generator();
    init_markdown_generator();
    init_sarif_generator();
    SCREENSHOTS_DIR = path3.join(process.cwd(), ".hauntview", "screenshots");
    ZipReportGenerator = class {
      async generate(report, options) {
        const zip = new JSZip();
        const htmlGen = new HTMLReportGenerator();
        const htmlReport = await htmlGen.generate(report, {
          ...options,
          format: "html",
          includeScreenshots: true
        });
        zip.file("hauntview-report.html", htmlReport.content);
        const mdGen = new MarkdownReportGenerator();
        const mdReport = await mdGen.generate(report, {
          ...options,
          format: "markdown",
          includeScreenshots: true
        });
        zip.file("hauntview-report.md", mdReport.content);
        zip.file("hauntview-report.json", JSON.stringify(report, null, 2));
        const sarifGen = new SarifReportGenerator();
        const sarifReport = await sarifGen.generate(report, {
          ...options,
          format: "sarif",
          includeScreenshots: false
        });
        zip.file("hauntview-report.sarif", sarifReport.content);
        const screenshotsFolder = zip.folder("screenshots");
        const allScreenshots = report.profileResults.flatMap((p) => p.screenshots || []).filter((s) => s && s.fileName);
        const addedFiles = /* @__PURE__ */ new Set();
        for (const screenshot of allScreenshots) {
          if (addedFiles.has(screenshot.fileName)) continue;
          addedFiles.add(screenshot.fileName);
          const filePath = path3.join(SCREENSHOTS_DIR, screenshot.fileName);
          try {
            const buffer = await fs3.readFile(filePath);
            screenshotsFolder?.file(screenshot.fileName, buffer);
          } catch {
            const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600" fill="#0a0711">
          <rect width="800" height="600" fill="#0a0711" />
          <rect x="20" y="20" width="760" height="560" fill="none" stroke="#46334b" stroke-width="4" />
          <text x="400" y="260" font-family="serif" font-size="28" fill="#fff1dc" text-anchor="middle">HauntView Spirit Photograph</text>
          <text x="400" y="310" font-family="monospace" font-size="20" fill="#ff791f" text-anchor="middle">Profile: ${screenshot.profileId}</text>
          <text x="400" y="360" font-family="sans-serif" font-size="14" fill="#d9d3e0" text-anchor="middle">Viewport: ${screenshot.viewport?.width ?? 1280}x${screenshot.viewport?.height ?? 800}</text>
        </svg>`;
            screenshotsFolder?.file(screenshot.fileName, fallbackSvg);
          }
        }
        const zipBuffer = await zip.generateAsync({
          type: "nodebuffer",
          compression: "DEFLATE",
          compressionOptions: { level: 6 }
        });
        const filename = `hauntview-grimoire-${report.id}.zip`;
        return {
          format: "zip",
          content: zipBuffer,
          filename,
          mimeType: "application/zip"
        };
      }
    };
  }
});

// src/reports/json-generator.ts
var JSONReportGenerator;
var init_json_generator = __esm({
  "src/reports/json-generator.ts"() {
    "use strict";
    JSONReportGenerator = class {
      async generate(report, options) {
        const payload = options.includeScreenshots === false ? {
          ...report,
          profileResults: report.profileResults.map((pr) => ({
            ...pr,
            screenshots: []
          }))
        } : report;
        return {
          format: "json",
          content: JSON.stringify(payload, null, 2),
          filename: `hauntview-report-${report.id}.json`,
          mimeType: "application/json"
        };
      }
    };
  }
});

// src/reports/factory.ts
var ReportFactory;
var init_factory = __esm({
  "src/reports/factory.ts"() {
    "use strict";
    init_html_generator();
    init_markdown_generator();
    init_zip_generator();
    init_json_generator();
    init_sarif_generator();
    ReportFactory = class {
      static createGenerator(format) {
        switch (format.toLowerCase()) {
          case "html":
            return new HTMLReportGenerator();
          case "markdown":
          case "md":
            return new MarkdownReportGenerator();
          case "json":
            return new JSONReportGenerator();
          case "sarif":
            return new SarifReportGenerator();
          case "zip":
          case "bundle":
            return new ZipReportGenerator();
          default:
            throw new Error(`Unsupported report format: ${format}`);
        }
      }
      static getAvailableFormats() {
        return ["zip", "html", "markdown", "json", "sarif"];
      }
      static getFormatInfo(format) {
        const info = {
          zip: {
            mime: "application/zip",
            extension: "zip",
            description: "Complete Grimoire archive with HTML/MD reports and screenshots directory"
          },
          html: {
            mime: "text/html",
            extension: "html",
            description: "Interactive HTML report with styling and charts"
          },
          markdown: {
            mime: "text/markdown",
            extension: "md",
            description: "Clean Markdown format for easy sharing"
          },
          json: {
            mime: "application/json",
            extension: "json",
            description: "Raw JSON data for programmatic access"
          },
          sarif: {
            mime: "application/sarif+json",
            extension: "sarif",
            description: "SARIF 2.1.0 output for GitHub Code Scanning and CI pipelines"
          }
        };
        return info[format.toLowerCase()] || info.html;
      }
    };
  }
});

// src/core/concurrency-resolver.ts
import * as fs4 from "fs";
import * as path4 from "path";
import * as os from "os";
function isHostedEnvironment() {
  return process.env.RENDER === "true" || process.env.HAUNT_HOSTED === "1" || process.env.HAUNT_HOSTED === "true";
}
function isConcurrencyAllowedInHosted() {
  return process.env.HAUNT_ALLOW_CONCURRENCY === "1" || process.env.HAUNT_ALLOW_CONCURRENCY === "true";
}
function loadUserConfig() {
  try {
    const configPath = path4.join(os.homedir(), ".hauntview", "config.json");
    if (fs4.existsSync(configPath)) {
      const content = fs4.readFileSync(configPath, "utf8");
      return JSON.parse(content);
    }
  } catch {
  }
  return null;
}
function resolveConcurrency(options, configOverride) {
  const isHosted = isHostedEnvironment();
  const allowHosted = isConcurrencyAllowedInHosted();
  const userConfig = configOverride ?? loadUserConfig() ?? {};
  let rawConcurrency;
  if (options?.concurrency !== void 0) {
    rawConcurrency = Boolean(options.concurrency);
  } else if (process.env.HAUNT_CONCURRENCY !== void 0) {
    rawConcurrency = process.env.HAUNT_CONCURRENCY === "true" || process.env.HAUNT_CONCURRENCY === "1";
  } else if (userConfig.concurrency !== void 0) {
    rawConcurrency = Boolean(userConfig.concurrency);
  } else {
    rawConcurrency = false;
  }
  let rawAmount;
  if (options?.concurrencyAmount !== void 0) {
    rawAmount = Math.max(1, Math.floor(Number(options.concurrencyAmount)));
  } else if (process.env.HAUNT_CONCURRENCY_AMOUNT !== void 0) {
    const parsed = parseInt(process.env.HAUNT_CONCURRENCY_AMOUNT, 10);
    rawAmount = Number.isNaN(parsed) || parsed < 1 ? 2 : parsed;
  } else if (userConfig.concurrencyAmount !== void 0) {
    rawAmount = Math.max(1, Math.floor(Number(userConfig.concurrencyAmount)));
  } else {
    rawAmount = 2;
  }
  let effectiveConcurrency = rawConcurrency;
  let downgradedDueToHosted = false;
  if (isHosted && !allowHosted && rawConcurrency) {
    effectiveConcurrency = false;
    downgradedDueToHosted = true;
  }
  return {
    concurrency: effectiveConcurrency,
    concurrencyAmount: rawAmount,
    isHosted,
    downgradedDueToHosted
  };
}
async function executeWithConcurrency(tasks, concurrencyLimit, options) {
  const limit = Math.max(1, concurrencyLimit);
  const results = new Array(tasks.length);
  let nextTaskIndex = 0;
  async function worker() {
    while (nextTaskIndex < tasks.length) {
      const currentIndex = nextTaskIndex++;
      try {
        results[currentIndex] = await tasks[currentIndex]();
      } catch (err) {
        if (options?.onFailure) {
          results[currentIndex] = options.onFailure(currentIndex, err);
        } else {
          throw err;
        }
      }
    }
  }
  const workerCount = Math.min(limit, tasks.length);
  const workers = Array.from({ length: workerCount }, () => worker());
  await Promise.all(workers);
  return results;
}
var init_concurrency_resolver = __esm({
  "src/core/concurrency-resolver.ts"() {
    "use strict";
  }
});

// src/profiles/navigation.ts
async function navigateResilient(page, url, options = {}) {
  const timeout = options.timeout ?? 15e3;
  const settleTimeout = options.settleTimeout ?? 2500;
  await page.goto(url, { waitUntil: "domcontentloaded", timeout });
  if (typeof page.waitForLoadState === "function") {
    let timer;
    try {
      await Promise.race([
        page.waitForLoadState("load", { timeout: settleTimeout }),
        new Promise((resolve8) => {
          timer = setTimeout(resolve8, settleTimeout);
        })
      ]);
    } catch {
    } finally {
      if (timer) {
        clearTimeout(timer);
      }
    }
  }
}
var init_navigation = __esm({
  "src/profiles/navigation.ts"() {
    "use strict";
  }
});

// src/profiles/mobile.ts
var MobileProfile;
var init_mobile = __esm({
  "src/profiles/mobile.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    MobileProfile = class {
      // WCAG recommended
      constructor(profileId, profileName) {
        this.minTouchTargetSize = 48;
        this.profileId = profileId;
        this.profileName = profileName;
      }
      /**
       * Execute mobile testing profile
       */
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await navigateResilient(page, url);
          const viewportMeta = await page.locator('meta[name="viewport"]').count();
          if (viewportMeta === 0) {
            const canonical = buildFinding({
              ruleId: "mobile.viewport-meta-missing",
              rite: "mobile",
              severity: "serious",
              confidence: "observed",
              title: "Missing viewport meta tag",
              summary: 'The page has no <meta name="viewport"> tag, so mobile browsers render it at desktop width and users must zoom and pan to read content.',
              where: { selector: 'meta[name="viewport"]', url },
              evidence: [
                {
                  kind: "metric",
                  name: "viewportMetaCount",
                  value: viewportMeta,
                  unit: "elements"
                },
                {
                  kind: "dom",
                  selector: "head",
                  snippet: sanitizeUntrusted('no meta[name="viewport"] element present')
                }
              ],
              investigate: [
                'Add <meta name="viewport" content="width=device-width, initial-scale=1"> to the document head.'
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-viewport-missing`,
                profileId: this.profileId,
                severity: "error",
                category: "responsive-design",
                message: canonical.title,
                location: { file: url, line: 1 },
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
          const interactiveElements = await page.locator("button, a, input, select, textarea").all();
          for (const element of interactiveElements) {
            const box = await element.boundingBox();
            if (box) {
              const size = Math.min(box.width, box.height);
              if (size > 1 && size < this.minTouchTargetSize && await element.isVisible()) {
                const tagName = await element.evaluate((el) => el.tagName.toLowerCase()).catch(() => "element");
                const elementId = await element.getAttribute("id");
                const classAttr = await element.getAttribute("class");
                const textContent = await element.evaluate((el) => (el.textContent || "").trim().slice(0, 30)).catch(() => "");
                const selector = elementId ? `#${elementId}` : classAttr ? `${tagName}.${classAttr.split(/\s+/).filter(Boolean).slice(0, 2).join(".")}` : `${tagName}${textContent ? `[text="${textContent}"]` : ""}`;
                const canonical = buildFinding({
                  ruleId: "mobile.touch-target-too-small",
                  rite: "mobile",
                  severity: "warning",
                  confidence: "measured",
                  title: `Touch target ${Math.round(box.width)}\xD7${Math.round(box.height)}px below ${this.minTouchTargetSize}px minimum`,
                  summary: `An interactive element renders at ${Math.round(box.width)}\xD7${Math.round(box.height)}px, below the WCAG-recommended ${this.minTouchTargetSize}px minimum touch target size. Users may mis-tap on touch devices.`,
                  where: { selector, url },
                  evidence: [
                    {
                      kind: "metric",
                      name: "touchTargetMinDimension",
                      value: Math.round(size),
                      unit: "px",
                      threshold: this.minTouchTargetSize
                    },
                    {
                      kind: "dom",
                      selector,
                      snippet: sanitizeUntrusted(
                        `<${tagName}>${textContent ? ` "${textContent}"` : ""}`
                      )
                    }
                  ],
                  investigate: [
                    "Increase the element's padding or min-width/min-height so its smallest dimension is at least 48px."
                  ]
                });
                findings.push(
                  buildProfileFinding({
                    id: `${this.profileId}-small-touch-target-${findings.length + 1}`,
                    profileId: this.profileId,
                    severity: "warning",
                    category: "touch-targets",
                    message: canonical.title,
                    location: { selector },
                    details: {
                      canonicalFinding: canonical,
                      actualSize: `${Math.round(box.width)}x${Math.round(box.height)}px`,
                      recommendedSize: `${this.minTouchTargetSize}x${this.minTouchTargetSize}px`,
                      element: `<${tagName}>${textContent ? ` "${textContent}"` : ""}`
                    },
                    evidence: [...canonical.evidence]
                  })
                );
              }
            }
          }
          const scrollWidth = await page.evaluate(() => {
            return document.documentElement.scrollWidth - window.innerWidth;
          });
          if (scrollWidth > 5) {
            const canonical = buildFinding({
              ruleId: "mobile.horizontal-overflow",
              rite: "mobile",
              severity: "warning",
              confidence: "measured",
              title: `Horizontal overflow of ${scrollWidth}px on mobile viewport`,
              summary: `The document scroll width exceeds the viewport by ${scrollWidth}px, forcing horizontal scrolling on mobile devices.`,
              where: { selector: "html", url },
              evidence: [
                {
                  kind: "metric",
                  name: "horizontalOverflowPx",
                  value: scrollWidth,
                  unit: "px",
                  threshold: 5
                }
              ],
              investigate: [
                "Find the widest element (e.g. via document.elementFromPoint or devtools) and constrain it with max-width or overflow rules."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-horizontal-scroll`,
                profileId: this.profileId,
                severity: "warning",
                category: "responsive-design",
                message: canonical.title,
                details: { canonicalFinding: canonical, overflowPx: scrollWidth },
                evidence: [...canonical.evidence]
              })
            );
          }
          const images = await page.locator("img").all();
          for (const img of images) {
            const naturalWidth = await img.evaluate((el) => el.naturalWidth);
            const displayWidth = await img.evaluate((el) => el.offsetWidth);
            if (naturalWidth > 0 && displayWidth > 0 && naturalWidth > displayWidth * 1.5) {
              const oversizePercent = Math.round(naturalWidth / displayWidth * 100);
              const canonical = buildFinding({
                ruleId: "mobile.oversized-image",
                rite: "mobile",
                severity: "info",
                confidence: "measured",
                title: `Image rendered at ${oversizePercent}% of its natural size`,
                summary: `An <img> is displayed at ${Math.round(displayWidth)}px but its natural width is ${naturalWidth}px \u2014 downloading roughly ${oversizePercent}% more pixels than needed on mobile.`,
                where: { url },
                evidence: [
                  {
                    kind: "metric",
                    name: "imageOversizePercent",
                    value: oversizePercent,
                    unit: "percent",
                    threshold: 150
                  }
                ],
                investigate: ["Serve a responsively sized image (srcset/sizes) or compress the asset."]
              });
              findings.push(
                buildProfileFinding({
                  id: `${this.profileId}-oversized-image`,
                  profileId: this.profileId,
                  severity: "info",
                  category: "performance",
                  message: canonical.title,
                  details: {
                    canonicalFinding: canonical,
                    naturalWidth,
                    displayWidth
                  },
                  evidence: [...canonical.evidence]
                })
              );
            }
          }
          const bodyFontSize = await page.evaluate(() => {
            return window.getComputedStyle(document.body).fontSize;
          });
          const fontSizeValue = parseInt(bodyFontSize);
          if (fontSizeValue < 16) {
            const canonical = buildFinding({
              ruleId: "mobile.base-font-too-small",
              rite: "mobile",
              severity: "warning",
              confidence: "measured",
              title: `Base font size ${bodyFontSize} below 16px readability minimum`,
              summary: `The computed body font size is ${bodyFontSize}, below the 16px minimum recommended for readable text on mobile devices.`,
              where: { selector: "body", url },
              evidence: [
                {
                  kind: "metric",
                  name: "baseFontSizePx",
                  value: fontSizeValue,
                  unit: "px",
                  threshold: 16
                }
              ],
              investigate: ["Increase the base font size to at least 16px (1rem) for body text."]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-small-font`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical, computedFontSize: bodyFontSize },
                evidence: [...canonical.evidence]
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Mobile profile execution error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/desktop.ts
var DesktopProfile;
var init_desktop = __esm({
  "src/profiles/desktop.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    DesktopProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      /**
       * Execute desktop testing profile
       */
      async execute(page, url, context) {
        const startTime = Date.now();
        const findings = [];
        try {
          await navigateResilient(page, url);
          const clsValue = await page.evaluate(() => {
            return new Promise((resolve8) => {
              let cls = 0;
              const observer = new PerformanceObserver((entryList) => {
                for (const entry of entryList.getEntries()) {
                  const anyEntry = entry;
                  if (anyEntry.hadRecentInput) continue;
                  cls += anyEntry.value || 0;
                }
              });
              observer.observe({ type: "layout-shift", buffered: true });
              setTimeout(() => {
                observer.disconnect();
                resolve8(cls);
              }, 3e3);
            });
          });
          if (clsValue > 0.1) {
            const canonical = buildFinding({
              ruleId: "desktop.cumulative-layout-shift",
              rite: "desktop",
              severity: "warning",
              confidence: "measured",
              title: `Cumulative Layout Shift ${clsValue.toFixed(3)} exceeds 0.1 threshold`,
              summary: `The page accumulated a CLS of ${clsValue.toFixed(3)} during load, above the 0.1 "good" threshold. Layout shifts degrade readability and can cause mis-clicks.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "cumulativeLayoutShift",
                  value: Number(clsValue.toFixed(4)),
                  unit: "score",
                  threshold: 0.1
                }
              ],
              investigate: [
                "Reserve space for images/embeds with width/height attributes and avoid injecting content above existing content."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-cls-poor`,
                profileId: this.profileId,
                severity: "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, cls: clsValue },
                evidence: [...canonical.evidence]
              })
            );
          }
          const stylesheets = await page.locator('link[rel="stylesheet"]').count();
          if (stylesheets > 0) {
            const unusedStyles = await page.evaluate(() => {
              let count = 0;
              for (const sheet of document.styleSheets) {
                try {
                  for (const rule of sheet.cssRules || []) {
                    const cssRule = rule;
                    if (cssRule.selectorText) {
                      const matches = document.querySelectorAll(cssRule.selectorText).length;
                      if (matches === 0) {
                        count++;
                      }
                    }
                  }
                } catch {
                }
              }
              return count;
            });
            if (unusedStyles > 10) {
              const canonical = buildFinding({
                ruleId: "desktop.unused-css-rules",
                rite: "desktop",
                severity: "info",
                confidence: "heuristic",
                title: `Approximately ${unusedStyles} CSS rules match no elements`,
                summary: `A heuristic scan found ~${unusedStyles} CSS rules whose selectors match nothing in the DOM. Unused CSS increases parse and render cost.`,
                where: { url },
                evidence: [
                  {
                    kind: "metric",
                    name: "unusedCssRuleCount",
                    value: unusedStyles,
                    unit: "rules",
                    threshold: 10
                  }
                ],
                investigate: [
                  "Audit stylesheets with DevTools coverage or a PurgeCSS-style build step."
                ]
              });
              findings.push(
                buildProfileFinding({
                  id: `${this.profileId}-unused-css`,
                  profileId: this.profileId,
                  severity: "info",
                  category: "performance",
                  message: canonical.title,
                  details: { canonicalFinding: canonical, unusedStyles },
                  evidence: [...canonical.evidence]
                })
              );
            }
          }
          const maxWidth = await page.evaluate(() => {
            const body = document.body;
            const html = document.documentElement;
            return Math.max(body.scrollWidth, html.scrollWidth);
          });
          const viewportWidth = context.viewport.width;
          if (maxWidth > viewportWidth * 0.9) {
            const canonical = buildFinding({
              ruleId: "desktop.content-fills-viewport",
              rite: "desktop",
              severity: "info",
              confidence: "measured",
              title: `Content width ${maxWidth}px fills ${Math.round(maxWidth / viewportWidth * 100)}% of viewport`,
              summary: `The document's scroll width (${maxWidth}px) is at or beyond 90% of the ${viewportWidth}px viewport width, suggesting content stretches edge-to-edge with little breathing room.`,
              where: { selector: "body", url },
              evidence: [
                {
                  kind: "metric",
                  name: "contentWidthPx",
                  value: maxWidth,
                  unit: "px",
                  threshold: Math.round(viewportWidth * 0.9)
                }
              ],
              investigate: [
                "Consider constraining main content with a max-width container for readability."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-wide-content`,
                profileId: this.profileId,
                severity: "info",
                category: "responsive-design",
                message: canonical.title,
                details: { canonicalFinding: canonical, maxWidth, viewportWidth },
                evidence: [...canonical.evidence]
              })
            );
          }
          const imagesWithoutDimensions = await page.evaluate(() => {
            const images = Array.from(document.querySelectorAll("img"));
            return images.filter(
              (img) => !img.getAttribute("width") && !img.getAttribute("height") && !window.getComputedStyle(img).width
            ).length;
          });
          if (imagesWithoutDimensions > 0) {
            const canonical = buildFinding({
              ruleId: "desktop.images-missing-dimensions",
              rite: "desktop",
              severity: "warning",
              confidence: "measured",
              title: `${imagesWithoutDimensions} images lack width/height attributes`,
              summary: `${imagesWithoutDimensions} <img> elements have no width/height attributes or computed width, so the browser cannot reserve space before load \u2014 a common cause of layout shift.`,
              where: { selector: "img", url },
              evidence: [
                {
                  kind: "metric",
                  name: "imagesMissingDimensions",
                  value: imagesWithoutDimensions,
                  unit: "elements"
                }
              ],
              investigate: [
                "Add explicit width and height attributes (or aspect-ratio CSS) to every <img>."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-images-no-dimensions`,
                profileId: this.profileId,
                severity: "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: imagesWithoutDimensions },
                evidence: [...canonical.evidence]
              })
            );
          }
          const viewportContent = await page.locator('meta[name="viewport"]').getAttribute("content");
          if (viewportContent && viewportContent.includes("user-scalable=no")) {
            const canonical = buildFinding({
              ruleId: "desktop.user-zoom-disabled",
              rite: "desktop",
              severity: "warning",
              confidence: "observed",
              title: "Viewport meta disables user zoom",
              summary: "The viewport meta tag contains user-scalable=no, preventing pinch-zoom. This violates WCAG 1.4.4 (Resize Text) and harms low-vision users.",
              where: { selector: 'meta[name="viewport"]', url },
              evidence: [
                {
                  kind: "dom",
                  selector: 'meta[name="viewport"]',
                  snippet: sanitizeUntrusted(viewportContent)
                }
              ],
              investigate: [
                "Remove user-scalable=no and maximum-scale restrictions from the viewport meta tag."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-no-user-zoom`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical, viewportContent },
                evidence: [...canonical.evidence]
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Desktop profile execution error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/desktop-4k.ts
var Desktop4KProfile;
var init_desktop_4k = __esm({
  "src/profiles/desktop-4k.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    Desktop4KProfile = class {
      constructor(profileId = "desktop-4k", profileName = "Desktop - 4K") {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      /**
       * Execute desktop 4K testing profile
       */
      async execute(page, url, context) {
        const startTime = Date.now();
        const findings = [];
        const viewportWidth = context?.viewport?.width ?? 3840;
        try {
          await navigateResilient(page, url);
          const imageQualityIssues = await page.evaluate(() => {
            const images = Array.from(document.querySelectorAll("img"));
            let upscaledImages = 0;
            let missingSrcset = 0;
            for (const img of images) {
              const rect = img.getBoundingClientRect();
              if (rect.width > 0 && rect.height > 0) {
                if (img.naturalWidth > 0 && rect.width > img.naturalWidth * 1.5) {
                  upscaledImages++;
                }
                if (rect.width > 500 && !img.srcset && !img.closest("picture")) {
                  missingSrcset++;
                }
              }
            }
            return { upscaledImages, missingSrcset };
          });
          if (imageQualityIssues.upscaledImages > 0) {
            const canonical = buildFinding({
              ruleId: "desktop-4k.upscaled-images",
              rite: "desktop",
              severity: "warning",
              confidence: "measured",
              title: `${imageQualityIssues.upscaledImages} images upscaled beyond natural resolution`,
              summary: `${imageQualityIssues.upscaledImages} visible <img> elements render wider than 1.5\xD7 their natural pixel width on the 4K viewport, producing blurry upscaling.`,
              where: { selector: "img", url },
              evidence: [
                {
                  kind: "metric",
                  name: "upscaledImageCount",
                  value: imageQualityIssues.upscaledImages,
                  unit: "elements"
                }
              ],
              investigate: [
                "Provide higher-resolution sources via srcset or replace the assets with 2x/3x artwork."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-upscaled-images`,
                profileId: this.profileId,
                severity: "warning",
                category: "responsive-design",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: imageQualityIssues.upscaledImages },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (imageQualityIssues.missingSrcset > 0) {
            const canonical = buildFinding({
              ruleId: "desktop-4k.missing-srcset",
              rite: "desktop",
              severity: "info",
              confidence: "measured",
              title: `${imageQualityIssues.missingSrcset} large images lack srcset/<picture>`,
              summary: `${imageQualityIssues.missingSrcset} images wider than 500px have no srcset or <picture> wrapper, so 4K/high-DPI displays cannot fetch appropriately sized assets.`,
              where: { selector: "img", url },
              evidence: [
                {
                  kind: "metric",
                  name: "imagesMissingSrcset",
                  value: imageQualityIssues.missingSrcset,
                  unit: "elements"
                }
              ],
              investigate: [
                "Add srcset with 2x/3x candidates or wrap images in <picture> with media/density sources."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-missing-highdpi-images`,
                profileId: this.profileId,
                severity: "info",
                category: "responsive-design",
                message: canonical.title,
                details: {
                  canonicalFinding: canonical,
                  count: imageQualityIssues.missingSrcset
                },
                evidence: [...canonical.evidence]
              })
            );
          }
          const typographyChecks = await page.evaluate(() => {
            const textElements = Array.from(
              document.querySelectorAll("p, span, li, a, h1, h2, h3, h4, h5, h6")
            );
            let tinyTextCount = 0;
            let excessiveLineLengthCount = 0;
            for (const el of textElements) {
              const style = window.getComputedStyle(el);
              const fontSize = parseFloat(style.fontSize);
              const rect = el.getBoundingClientRect();
              if (rect.width > 0 && rect.height > 0 && el.textContent?.trim()) {
                if (fontSize < 12) {
                  tinyTextCount++;
                }
                if (el.tagName === "P" && rect.width > 1600 && (el.textContent?.length ?? 0) > 120) {
                  excessiveLineLengthCount++;
                }
              }
            }
            return { tinyTextCount, excessiveLineLengthCount };
          });
          if (typographyChecks.tinyTextCount > 0) {
            const canonical = buildFinding({
              ruleId: "desktop-4k.tiny-text",
              rite: "desktop",
              severity: "warning",
              confidence: "measured",
              title: `${typographyChecks.tinyTextCount} text elements below 12px font size`,
              summary: `${typographyChecks.tinyTextCount} visible text elements compute a font size under 12px, which is hard to read even on a large 4K display.`,
              where: { selector: "p, span, li, a, h1, h2, h3, h4, h5, h6", url },
              evidence: [
                {
                  kind: "metric",
                  name: "sub12pxTextElements",
                  value: typographyChecks.tinyTextCount,
                  unit: "elements",
                  threshold: 12
                }
              ],
              investigate: [
                "Raise font sizes below 12px; consider rem-based sizing so text scales with user settings."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-tiny-text`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: typographyChecks.tinyTextCount },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (typographyChecks.excessiveLineLengthCount > 0) {
            const canonical = buildFinding({
              ruleId: "desktop-4k.excessive-line-length",
              rite: "desktop",
              severity: "info",
              confidence: "measured",
              title: `${typographyChecks.excessiveLineLengthCount} paragraphs exceed readable line length`,
              summary: `${typographyChecks.excessiveLineLengthCount} <p> elements render wider than 1600px at 4K, producing line lengths far beyond the ~75-character ergonomic reading measure.`,
              where: { selector: "p", url },
              evidence: [
                {
                  kind: "metric",
                  name: "overlongParagraphs",
                  value: typographyChecks.excessiveLineLengthCount,
                  unit: "elements",
                  threshold: 1600
                }
              ],
              investigate: [
                "Constrain text columns with max-width (~65\u201375ch) so lines stay within a comfortable measure."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-excessive-line-length`,
                profileId: this.profileId,
                severity: "info",
                category: "responsive-design",
                message: canonical.title,
                details: {
                  canonicalFinding: canonical,
                  count: typographyChecks.excessiveLineLengthCount
                },
                evidence: [...canonical.evidence]
              })
            );
          }
          const layoutChecks = await page.evaluate((vpWidth) => {
            const body = document.body;
            const html = document.documentElement;
            const scrollWidth = Math.max(body.scrollWidth, html.scrollWidth);
            const hasHorizontalOverflow = scrollWidth > vpWidth + 5;
            const main = document.querySelector("main, #root, #__next, .container, body");
            let unconstrainedContent = false;
            if (main) {
              const style = window.getComputedStyle(main);
              const rect = main.getBoundingClientRect();
              if (style.maxWidth === "none" && rect.width >= vpWidth * 0.95) {
                unconstrainedContent = true;
              }
            }
            const fixedBackgrounds = Array.from(document.querySelectorAll("*")).filter((el) => {
              const s = window.getComputedStyle(el);
              return s.backgroundAttachment === "fixed" && s.backgroundImage !== "none";
            }).length;
            return { scrollWidth, hasHorizontalOverflow, unconstrainedContent, fixedBackgrounds };
          }, viewportWidth);
          if (layoutChecks.hasHorizontalOverflow) {
            const canonical = buildFinding({
              ruleId: "desktop-4k.horizontal-overflow",
              rite: "desktop",
              severity: "serious",
              confidence: "measured",
              title: `Horizontal overflow at 4K: ${layoutChecks.scrollWidth}px > ${viewportWidth}px viewport`,
              summary: `The document scroll width (${layoutChecks.scrollWidth}px) exceeds the ${viewportWidth}px 4K viewport width, forcing horizontal scrolling.`,
              where: { selector: "html", url },
              evidence: [
                {
                  kind: "metric",
                  name: "horizontalOverflowPx",
                  value: layoutChecks.scrollWidth - viewportWidth,
                  unit: "px",
                  threshold: 5
                }
              ],
              investigate: [
                "Identify the widest element and constrain it; check for fixed-width grids or non-wrapping content."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-horizontal-overflow`,
                profileId: this.profileId,
                severity: "error",
                category: "responsive-design",
                message: canonical.title,
                details: {
                  canonicalFinding: canonical,
                  scrollWidth: layoutChecks.scrollWidth,
                  viewportWidth
                },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (layoutChecks.unconstrainedContent) {
            const canonical = buildFinding({
              ruleId: "desktop-4k.unconstrained-layout",
              rite: "desktop",
              severity: "info",
              confidence: "heuristic",
              title: "Main content lacks max-width constraint at 4K",
              summary: "The primary content container has no max-width and spans ~the full 3840px viewport, producing excessively long lines and stretched layouts.",
              where: { selector: "main, #root, #__next, .container, body", url },
              evidence: [
                {
                  kind: "dom",
                  selector: "main, #root, #__next, .container, body",
                  snippet: sanitizeUntrusted("max-width: none computed on main container")
                }
              ],
              investigate: ["Add a max-width container (e.g. 1200\u20131400px) around primary content."]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-unconstrained-layout`,
                profileId: this.profileId,
                severity: "info",
                category: "responsive-design",
                message: canonical.title,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (layoutChecks.fixedBackgrounds > 0) {
            const canonical = buildFinding({
              ruleId: "desktop-4k.fixed-backgrounds",
              rite: "desktop",
              severity: "info",
              confidence: "measured",
              title: `${layoutChecks.fixedBackgrounds} elements use background-attachment: fixed`,
              summary: `${layoutChecks.fixedBackgrounds} elements paint a fixed background image, which forces re-compositing on scroll and can degrade frame rates on large 4K canvases.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "fixedBackgroundCount",
                  value: layoutChecks.fixedBackgrounds,
                  unit: "elements"
                }
              ],
              investigate: [
                "Prefer background-attachment: scroll or a dedicated fixed layer; test scroll performance on 4K."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-fixed-background-performance`,
                profileId: this.profileId,
                severity: "info",
                category: "performance",
                message: canonical.title,
                details: {
                  canonicalFinding: canonical,
                  count: layoutChecks.fixedBackgrounds
                },
                evidence: [...canonical.evidence]
              })
            );
          }
          const clsValue = await page.evaluate(() => {
            return new Promise((resolve8) => {
              let cls = 0;
              try {
                const observer = new PerformanceObserver((entryList) => {
                  for (const entry of entryList.getEntries()) {
                    const anyEntry = entry;
                    if (anyEntry.hadRecentInput) continue;
                    cls += anyEntry.value || 0;
                  }
                });
                observer.observe({ type: "layout-shift", buffered: true });
                setTimeout(() => {
                  observer.disconnect();
                  resolve8(cls);
                }, 1500);
              } catch {
                resolve8(0);
              }
            });
          });
          if (clsValue > 0.1) {
            const canonical = buildFinding({
              ruleId: "desktop-4k.cumulative-layout-shift",
              rite: "desktop",
              severity: "warning",
              confidence: "measured",
              title: `Cumulative Layout Shift ${clsValue.toFixed(3)} on 4K exceeds 0.1`,
              summary: `The page accumulated a CLS of ${clsValue.toFixed(3)} at the 4K viewport, above the 0.1 "good" threshold.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "cumulativeLayoutShift",
                  value: Number(clsValue.toFixed(4)),
                  unit: "score",
                  threshold: 0.1
                }
              ],
              investigate: [
                "Reserve space for images/embeds and avoid injecting content above existing content."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-cls-poor`,
                profileId: this.profileId,
                severity: "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, cls: clsValue },
                evidence: [...canonical.evidence]
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Desktop 4K profile execution error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "chromium",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/console-errors.ts
var ConsoleErrorsProfile;
var init_console_errors = __esm({
  "src/profiles/console-errors.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    ConsoleErrorsProfile = class {
      constructor(profileId, profileName) {
        this.messages = [];
        this.profileId = profileId;
        this.profileName = profileName;
      }
      /**
       * Execute console errors testing profile
       */
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        this.messages = [];
        try {
          page.on("console", (msg) => {
            this.messages.push({
              type: msg.type(),
              text: msg.text(),
              location: msg.location().url
            });
          });
          page.on("pageerror", (error) => {
            this.messages.push({
              type: "error",
              text: error.toString(),
              location: "page-error"
            });
          });
          page.on("requestfailed", (request) => {
            this.messages.push({
              type: "error",
              text: `Request failed: ${request.url()} - ${request.failure()?.errorText}`,
              location: "request-failed"
            });
          });
          await navigateResilient(page, url);
          await page.waitForTimeout(2e3);
          const swErrors = await page.evaluate(() => {
            return new Promise((resolve8) => {
              const errors = [];
              if ("serviceWorker" in navigator) {
                navigator.serviceWorker.getRegistrations().then((registrations) => {
                  registrations.forEach((reg) => {
                    if (reg.installing?.state === "redundant") {
                      errors.push("Service Worker installation failed");
                    }
                  });
                  resolve8(errors);
                });
              } else {
                resolve8([]);
              }
            });
          });
          for (const msg of this.messages) {
            let severity = "info";
            if (msg.type === "error") {
              severity = "error";
            } else if (msg.type === "warn") {
              severity = "warning";
            }
            if (this.isIgnoredMessage(msg.text)) {
              continue;
            }
            const canonicalSeverity = msg.type === "error" ? "serious" : msg.type === "warn" ? "warning" : "info";
            const canonical = buildFinding({
              ruleId: `console-errors.${msg.type}-message`,
              rite: "console-errors",
              severity: canonicalSeverity,
              confidence: "observed",
              title: `Console ${msg.type} emitted during page load`,
              summary: `The page logged a console.${msg.type} message during the test run. Console errors often indicate broken functionality; review the message text in evidence.`,
              ...msg.location ? { where: { url: sanitizeUntrusted(msg.location).text } } : {},
              evidence: [{ kind: "console", level: msg.type, text: sanitizeUntrusted(msg.text) }],
              investigate: [
                "Open the browser DevTools console, reproduce the load, and trace the message to its source."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-${msg.type}-${findings.length}`,
                profileId: this.profileId,
                severity,
                category: "console",
                message: `${msg.type.toUpperCase()}: ${msg.text}`,
                location: msg.location ? { file: msg.location } : void 0,
                details: { canonicalFinding: canonical, consoleType: msg.type },
                evidence: [...canonical.evidence]
              })
            );
          }
          for (const swError of swErrors) {
            const canonical = buildFinding({
              ruleId: "console-errors.service-worker-error",
              rite: "console-errors",
              severity: "warning",
              confidence: "observed",
              title: "Service worker reported an error during registration",
              summary: `A service worker issue was detected: ${swError}. Service worker failures can break offline support and caching.`,
              where: { url },
              evidence: [
                {
                  kind: "console",
                  level: "error",
                  text: sanitizeUntrusted(`Service Worker: ${swError}`)
                }
              ],
              investigate: [
                "Check the service worker registration code and browser console for the underlying failure."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-sw-error-${findings.length}`,
                profileId: this.profileId,
                severity: "warning",
                category: "console",
                message: `Service Worker: ${swError}`,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
          page.on("pageerror", (error) => {
            if (error.message.includes("Unhandled promise rejection")) {
              const canonical = buildFinding({
                ruleId: "console-errors.unhandled-rejection",
                rite: "console-errors",
                severity: "warning",
                confidence: "observed",
                title: "Unhandled promise rejection during page load",
                summary: "A promise rejected without a catch handler. Unhandled rejections can leave UI in a broken state and are a common source of silent failures.",
                where: { url },
                evidence: [
                  {
                    kind: "console",
                    level: "error",
                    text: sanitizeUntrusted(error.message)
                  }
                ],
                investigate: [
                  "Add .catch() handlers or try/catch around the async code that rejected."
                ]
              });
              findings.push(
                buildProfileFinding({
                  id: `${this.profileId}-unhandled-rejection-${findings.length}`,
                  profileId: this.profileId,
                  severity: "error",
                  category: "console",
                  message: `Unhandled Promise Rejection: ${error.message}`,
                  details: { canonicalFinding: canonical },
                  evidence: [...canonical.evidence]
                })
              );
            }
          });
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Console errors profile execution error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        } finally {
          page.removeAllListeners();
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
      /**
       * Check if message should be ignored
       */
      isIgnoredMessage(text) {
        const ignoredPatterns = [
          /Non-Error promise rejection captured/i,
          /Translation not found/i,
          /ResizeObserver loop limit exceeded/i,
          /Ignored an unsupported entryTypes value/i,
          /Failed to load .*google.*analytics/i,
          /Failed to load extension/i
        ];
        return ignoredPatterns.some((pattern) => pattern.test(text));
      }
    };
  }
});

// src/profiles/tablet.ts
var TabletProfile;
var init_tablet = __esm({
  "src/profiles/tablet.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    TabletProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url, context) {
        const startTime = Date.now();
        const findings = [];
        try {
          await navigateResilient(page, url);
          const viewportContent = await page.locator('meta[name="viewport"]').getAttribute("content");
          if (!viewportContent?.includes("viewport-fit")) {
            const canonical = buildFinding({
              ruleId: "tablet.viewport-fit-missing",
              rite: "tablet",
              severity: "info",
              confidence: "observed",
              title: "Missing viewport-fit=cover for tablet safe areas",
              summary: "The viewport meta tag lacks viewport-fit=cover, so content may render under the notch/home indicator safe areas on modern tablets.",
              where: { selector: 'meta[name="viewport"]', url },
              evidence: [
                {
                  kind: "dom",
                  selector: 'meta[name="viewport"]',
                  snippet: sanitizeUntrusted(viewportContent ?? "(no viewport meta tag)")
                }
              ],
              investigate: [
                "Add viewport-fit=cover to the viewport meta content and use env(safe-area-inset-*) in CSS."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-viewport-fit`,
                profileId: this.profileId,
                severity: "info",
                category: "responsive-design",
                message: canonical.title,
                details: { canonicalFinding: canonical, viewportContent },
                evidence: [...canonical.evidence]
              })
            );
          }
          const orientationMeta = await page.locator("meta").evaluateAll(
            (metas) => metas.some((m) => m.getAttribute("name") === "orientation")
          );
          if (!orientationMeta) {
            const canonical = buildFinding({
              ruleId: "tablet.orientation-meta-missing",
              rite: "tablet",
              severity: "info",
              confidence: "observed",
              title: "No orientation meta tag for tablet rotation handling",
              summary: 'The document has no <meta name="orientation"> tag, so the page does not declare how it should behave when the tablet rotates between portrait and landscape.',
              where: { selector: 'meta[name="orientation"]', url },
              evidence: [
                {
                  kind: "dom",
                  selector: "head",
                  snippet: sanitizeUntrusted('no meta[name="orientation"] element present')
                }
              ],
              investigate: [
                'Consider adding <meta name="orientation"> or ensure layout adapts via CSS media queries.'
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-orientation-meta`,
                profileId: this.profileId,
                severity: "info",
                category: "responsive-design",
                message: canonical.title,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
          const touchActionStyle = await page.evaluate(() => {
            const root = document.documentElement;
            return window.getComputedStyle(root).touchAction;
          });
          if (touchActionStyle === "pan-x pan-y") {
            const canonical = buildFinding({
              ruleId: "tablet.touch-action-pan-only",
              rite: "tablet",
              severity: "info",
              confidence: "measured",
              title: "touch-action allows double-tap zoom delay on tablets",
              summary: "The root element computes touch-action: pan-x pan-y, which permits double-tap zoom and adds a ~300ms tap delay on tablets. Setting touch-action: manipulation removes the delay.",
              where: { selector: "html", url },
              evidence: [
                {
                  kind: "metric",
                  name: "touchAction",
                  value: 0,
                  unit: "computed-style"
                },
                {
                  kind: "dom",
                  selector: "html",
                  snippet: sanitizeUntrusted(`touch-action: ${touchActionStyle}`)
                }
              ],
              investigate: [
                "Set touch-action: manipulation on interactive elements or the root to eliminate the double-tap delay."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-touch-action`,
                profileId: this.profileId,
                severity: "info",
                category: "touch-optimization",
                message: canonical.title,
                details: { canonicalFinding: canonical, touchAction: touchActionStyle },
                evidence: [...canonical.evidence]
              })
            );
          }
          const buttons = await page.locator('button, a, input[type="button"]').all();
          let smallTouchTargets = 0;
          for (const button of buttons) {
            const box = await button.boundingBox();
            if (box && await button.isVisible()) {
              const size = Math.min(box.width, box.height);
              if (size > 1 && size < 44) {
                smallTouchTargets++;
              }
            }
          }
          if (smallTouchTargets > 0) {
            const canonical = buildFinding({
              ruleId: "tablet.touch-targets-below-44px",
              rite: "tablet",
              severity: "warning",
              confidence: "measured",
              title: `${smallTouchTargets} touch targets below 44px minimum`,
              summary: `${smallTouchTargets} interactive elements have a smallest dimension under 44px, below Apple's recommended minimum touch target size for tablets.`,
              where: { selector: 'button, a, input[type="button"]', url },
              evidence: [
                {
                  kind: "metric",
                  name: "undersizedTouchTargets",
                  value: smallTouchTargets,
                  unit: "elements",
                  threshold: 44
                }
              ],
              investigate: [
                "Increase padding or min dimensions so every interactive element is at least 44\xD744px."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-small-touch-targets`,
                profileId: this.profileId,
                severity: "warning",
                category: "touch-targets",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: smallTouchTargets },
                evidence: [...canonical.evidence]
              })
            );
          }
          const landWidth = await page.evaluate(() => {
            if (window.matchMedia("(orientation: landscape)").matches) {
              return document.documentElement.scrollWidth;
            }
            return 0;
          });
          if (landWidth > context.viewport.width * 1.1) {
            const canonical = buildFinding({
              ruleId: "tablet.landscape-horizontal-overflow",
              rite: "tablet",
              severity: "warning",
              confidence: "measured",
              title: "Page overflows horizontally in tablet landscape",
              summary: `In landscape orientation the document scroll width (${landWidth}px) exceeds 110% of the ${context.viewport.width}px viewport width, causing horizontal scrolling.`,
              where: { selector: "html", url },
              evidence: [
                {
                  kind: "metric",
                  name: "landscapeScrollWidthPx",
                  value: landWidth,
                  unit: "px",
                  threshold: Math.round(context.viewport.width * 1.1)
                }
              ],
              investigate: [
                "Constrain wide elements with max-width: 100% and audit grid/flex children for fixed widths."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-landscape-overflow`,
                profileId: this.profileId,
                severity: "warning",
                category: "responsive-design",
                message: canonical.title,
                details: { canonicalFinding: canonical, landscapeWidth: landWidth },
                evidence: [...canonical.evidence]
              })
            );
          }
          const modals = await page.locator('[role="dialog"], .modal, .popup').all();
          if (modals.length > 0) {
            for (const modal of modals) {
              const box = await modal.boundingBox();
              if (box && await modal.isVisible()) {
                if (box.width > context.viewport.width * 0.9) {
                  const canonical = buildFinding({
                    ruleId: "tablet.modal-near-full-width",
                    rite: "tablet",
                    severity: "info",
                    confidence: "measured",
                    title: "Modal/dialog width approaches tablet screen edge",
                    summary: `A dialog renders ${Math.round(box.width)}px wide, over 90% of the ${context.viewport.width}px tablet viewport, leaving little margin around it.`,
                    where: { selector: '[role="dialog"], .modal, .popup', url },
                    evidence: [
                      {
                        kind: "metric",
                        name: "modalWidthRatio",
                        value: Math.round(box.width / context.viewport.width * 100),
                        unit: "percent",
                        threshold: 90
                      }
                    ],
                    investigate: [
                      "Cap modal width (e.g. max-width: 90vw) and center it with adequate margins."
                    ]
                  });
                  findings.push(
                    buildProfileFinding({
                      id: `${this.profileId}-modal-width`,
                      profileId: this.profileId,
                      severity: "info",
                      category: "responsive-design",
                      message: canonical.title,
                      details: {
                        canonicalFinding: canonical,
                        modalWidth: Math.round(box.width)
                      },
                      evidence: [...canonical.evidence]
                    })
                  );
                  break;
                }
              }
            }
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Tablet profile execution error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/performance.ts
var PerformanceProfile;
var init_performance = __esm({
  "src/profiles/performance.ts"() {
    "use strict";
    init_finding_utils();
    init_navigation();
    PerformanceProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await navigateResilient(page, url);
          const vitals = await page.evaluate(() => {
            return new Promise((resolve8) => {
              const vitalsData = {
                fcp: null,
                lcp: null,
                cls: 0,
                tbt: 0,
                ttfb: null,
                tti: null,
                domNodeCount: document.querySelectorAll("*").length,
                resourceCount: 0,
                totalResourceSize: 0
              };
              const navEntries = performance.getEntriesByType("navigation");
              if (navEntries.length > 0) {
                const nav = navEntries[0];
                if (typeof nav.responseStart === "number" && typeof nav.requestStart === "number" && nav.responseStart >= nav.requestStart) {
                  vitalsData.ttfb = nav.responseStart - nav.requestStart;
                }
              }
              const paintEntries = performance.getEntriesByType("paint");
              const fcp = paintEntries.find((e) => e.name === "first-contentful-paint");
              if (fcp) vitalsData.fcp = fcp.startTime;
              const lcpObserver = new PerformanceObserver((entryList) => {
                for (const entry of entryList.getEntries()) {
                  const lcpEntry = entry;
                  vitalsData.lcp = lcpEntry.renderTime || lcpEntry.loadTime || null;
                }
              });
              try {
                lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });
              } catch {
              }
              const clsObserver = new PerformanceObserver((entryList) => {
                for (const entry of entryList.getEntries()) {
                  const clsEntry = entry;
                  if (clsEntry.hadRecentInput) continue;
                  vitalsData.cls += clsEntry.value || 0;
                }
              });
              try {
                clsObserver.observe({ type: "layout-shift", buffered: true });
              } catch {
              }
              const tbtObserver = new PerformanceObserver((entryList) => {
                for (const entry of entryList.getEntries()) {
                  if (typeof entry.duration === "number" && entry.duration > 50) {
                    vitalsData.tbt += entry.duration - 50;
                  }
                }
              });
              try {
                tbtObserver.observe({ type: "longtask", buffered: true });
              } catch {
              }
              const resources = performance.getEntriesByType("resource");
              vitalsData.resourceCount = resources.length;
              vitalsData.totalResourceSize = resources.reduce(
                (acc, r) => acc + (r.transferSize || 0),
                0
              );
              setTimeout(() => {
                lcpObserver.disconnect();
                clsObserver.disconnect();
                tbtObserver.disconnect();
                resolve8(vitalsData);
              }, 3e3);
            });
          });
          if (vitals.ttfb !== null && vitals.ttfb > 800) {
            const canonical = buildFinding({
              ruleId: "performance.ttfb-slow",
              rite: "performance",
              severity: vitals.ttfb > 1800 ? "serious" : "warning",
              confidence: "measured",
              title: `Time to First Byte ${Math.round(vitals.ttfb)}ms exceeds 800ms`,
              summary: `TTFB was ${Math.round(vitals.ttfb)}ms, above the 800ms threshold${vitals.ttfb > 1800 ? ' and into the "poor" range' : ""}. Slow server response delays every subsequent render step.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "timeToFirstByte",
                  value: Math.round(vitals.ttfb),
                  unit: "ms",
                  threshold: 800
                }
              ],
              investigate: [
                "Optimize backend latency, add edge/CDN caching, and avoid blocking middleware before sending response headers."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-ttfb-slow`,
                profileId: this.profileId,
                severity: vitals.ttfb > 1800 ? "error" : "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, ttfb: vitals.ttfb },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (vitals.tbt > 200) {
            const canonical = buildFinding({
              ruleId: "performance.tbt-high",
              rite: "performance",
              severity: vitals.tbt > 600 ? "serious" : "warning",
              confidence: "measured",
              title: `Total Blocking Time ${Math.round(vitals.tbt)}ms exceeds 200ms`,
              summary: `Long tasks blocked the main thread for ${Math.round(vitals.tbt)}ms, above the 200ms budget${vitals.tbt > 600 ? " and into severe responsiveness lag" : ""}.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "totalBlockingTime",
                  value: Math.round(vitals.tbt),
                  unit: "ms",
                  threshold: 200
                }
              ],
              investigate: [
                "Split long JavaScript tasks, defer heavy initialization, and reduce third-party script work on load."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-tbt-high`,
                profileId: this.profileId,
                severity: vitals.tbt > 600 ? "error" : "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, tbt: vitals.tbt },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (vitals.domNodeCount > 1500) {
            const canonical = buildFinding({
              ruleId: "performance.dom-size-large",
              rite: "performance",
              severity: vitals.domNodeCount > 3e3 ? "serious" : "warning",
              confidence: "measured",
              title: `DOM node count (${vitals.domNodeCount}) exceeds 1500 elements`,
              summary: `The rendered DOM contains ${vitals.domNodeCount} nodes, above the 1500 guideline${vitals.domNodeCount > 3e3 ? " and above the 3000 critical threshold" : ""}. Large DOM trees increase layout, style, and memory cost.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "domNodeCount",
                  value: vitals.domNodeCount,
                  unit: "nodes",
                  threshold: 1500
                }
              ],
              investigate: [
                "Virtualize long lists, prune unnecessary wrapper elements, and defer off-screen UI subtrees."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-dom-size`,
                profileId: this.profileId,
                severity: vitals.domNodeCount > 3e3 ? "error" : "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, domNodeCount: vitals.domNodeCount },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (vitals.fcp && vitals.fcp > 1800) {
            const canonical = buildFinding({
              ruleId: "performance.fcp-slow",
              rite: "performance",
              severity: vitals.fcp > 3e3 ? "serious" : "warning",
              confidence: "measured",
              title: `First Contentful Paint ${Math.round(vitals.fcp)}ms exceeds 1.8s`,
              summary: `FCP was ${Math.round(vitals.fcp)}ms, above the 1800ms "good" threshold${vitals.fcp > 3e3 ? ' and into the "poor" range' : ""}. Users see a blank page until first paint.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "firstContentfulPaint",
                  value: Math.round(vitals.fcp),
                  unit: "ms",
                  threshold: 1800
                }
              ],
              investigate: [
                "Reduce render-blocking resources, optimize critical CSS, and defer non-essential JS."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-fcp-slow`,
                profileId: this.profileId,
                severity: vitals.fcp > 3e3 ? "error" : "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, fcp: vitals.fcp },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (vitals.lcp && vitals.lcp > 2500) {
            const canonical = buildFinding({
              ruleId: "performance.lcp-slow",
              rite: "performance",
              severity: vitals.lcp > 4e3 ? "serious" : "warning",
              confidence: "measured",
              title: `Largest Contentful Paint ${Math.round(vitals.lcp)}ms exceeds 2.5s`,
              summary: `LCP was ${Math.round(vitals.lcp)}ms, above the 2500ms "good" threshold${vitals.lcp > 4e3 ? ' and into the "poor" range' : ""}. The main content took too long to render.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "largestContentfulPaint",
                  value: Math.round(vitals.lcp),
                  unit: "ms",
                  threshold: 2500
                }
              ],
              investigate: [
                "Optimize the LCP element (usually a hero image or heading): preload it, compress it, and remove render-blocking chains."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-lcp-slow`,
                profileId: this.profileId,
                severity: vitals.lcp > 4e3 ? "error" : "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, lcp: vitals.lcp },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (vitals.cls > 0.1) {
            const canonical = buildFinding({
              ruleId: "performance.cls-high",
              rite: "performance",
              severity: vitals.cls > 0.25 ? "serious" : "warning",
              confidence: "measured",
              title: `Cumulative Layout Shift ${vitals.cls.toFixed(3)} exceeds 0.1`,
              summary: `CLS was ${vitals.cls.toFixed(3)}, above the 0.1 "good" threshold${vitals.cls > 0.25 ? ' and into the "poor" range' : ""}. Visible content shifts during load.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "cumulativeLayoutShift",
                  value: Number(vitals.cls.toFixed(4)),
                  unit: "score",
                  threshold: 0.1
                }
              ],
              investigate: [
                "Set width/height on images and embeds; avoid inserting content above existing content after load."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-cls-high`,
                profileId: this.profileId,
                severity: vitals.cls > 0.25 ? "error" : "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, cls: vitals.cls },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (vitals.resourceCount > 100) {
            const canonical = buildFinding({
              ruleId: "performance.resource-count-high",
              rite: "performance",
              severity: "warning",
              confidence: "measured",
              title: `Page loads ${vitals.resourceCount} resources`,
              summary: `The page requested ${vitals.resourceCount} subresources, above the recommended ~100. Excessive requests increase load time and failure surface.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "resourceCount",
                  value: vitals.resourceCount,
                  unit: "requests",
                  threshold: 100
                }
              ],
              investigate: [
                "Bundle and consolidate assets; audit third-party scripts and unused resources."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-resource-count`,
                profileId: this.profileId,
                severity: "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, resourceCount: vitals.resourceCount },
                evidence: [...canonical.evidence]
              })
            );
          }
          const sizeMb = vitals.totalResourceSize / (1024 * 1024);
          if (sizeMb > 5) {
            const canonical = buildFinding({
              ruleId: "performance.resource-size-high",
              rite: "performance",
              severity: sizeMb > 10 ? "serious" : "warning",
              confidence: "measured",
              title: `Total resource size ${sizeMb.toFixed(1)}MB exceeds 5MB`,
              summary: `The page transferred ${sizeMb.toFixed(1)}MB of resources, above the ~3MB recommendation${sizeMb > 10 ? " and into double digits" : ""}. Large payloads slow load, especially on mobile networks.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "totalResourceSize",
                  value: Number(sizeMb.toFixed(2)),
                  unit: "MB",
                  threshold: 5
                }
              ],
              investigate: [
                "Compress images, enable Brotli/gzip, code-split JS, and lazy-load below-fold assets."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-resource-size`,
                profileId: this.profileId,
                severity: sizeMb > 10 ? "error" : "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, sizeMb },
                evidence: [...canonical.evidence]
              })
            );
          }
          const unminified = await page.evaluate(() => {
            const scripts = Array.from(document.querySelectorAll("script[src]"));
            return scripts.filter((s) => {
              const src = s.getAttribute("src") || "";
              return src.includes("/src/") || src.endsWith(".js") && !src.includes(".min.");
            }).length;
          });
          if (unminified > 0) {
            const canonical = buildFinding({
              ruleId: "performance.unminified-js",
              rite: "performance",
              severity: "info",
              confidence: "heuristic",
              title: `${unminified} script(s) appear unminified`,
              summary: `${unminified} <script src> URLs look unminified (no .min. or /src/ path heuristics). Unminified JS ships extra bytes to every user.`,
              where: { selector: "script[src]", url },
              evidence: [
                {
                  kind: "metric",
                  name: "unminifiedScriptCount",
                  value: unminified,
                  unit: "scripts"
                }
              ],
              investigate: [
                "Serve minified production bundles; verify build output includes minification."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-unminified-js`,
                profileId: this.profileId,
                severity: "info",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: unminified },
                evidence: [...canonical.evidence]
              })
            );
          }
          const renderBlocking = await page.evaluate(() => {
            return performance.getEntriesByType("resource").filter((r) => {
              const url2 = r.name.toLowerCase();
              return (url2.endsWith(".css") || url2.endsWith(".js")) && r.duration > 500;
            }).length;
          });
          if (renderBlocking > 0) {
            const canonical = buildFinding({
              ruleId: "performance.render-blocking-resources",
              rite: "performance",
              severity: "warning",
              confidence: "measured",
              title: `${renderBlocking} render-blocking resources over 500ms`,
              summary: `${renderBlocking} CSS/JS resources each took over 500ms and block first render. Render-blocking chains directly delay FCP and LCP.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "slowRenderBlockingResources",
                  value: renderBlocking,
                  unit: "resources",
                  threshold: 500
                }
              ],
              investigate: [
                "Inline critical CSS, defer non-critical JS with async/defer, and reduce chain depth."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-render-blocking`,
                profileId: this.profileId,
                severity: "warning",
                category: "performance",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: renderBlocking },
                evidence: [...canonical.evidence]
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Performance profile execution error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "chromium",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/accessibility-screenreader.ts
var AccessibilityScreenReaderProfile;
var init_accessibility_screenreader = __esm({
  "src/profiles/accessibility-screenreader.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    AccessibilityScreenReaderProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await navigateResilient(page, url);
          const langAttr = await page.locator("html").getAttribute("lang");
          if (!langAttr) {
            const canonical = buildFinding({
              ruleId: "accessibility.html-lang-missing",
              rite: "accessibility",
              severity: "serious",
              confidence: "observed",
              title: "Missing lang attribute on <html>",
              summary: "The document element has no lang attribute, so screen readers cannot select the correct pronunciation rules for the page content.",
              where: { selector: "html", url },
              evidence: [
                {
                  kind: "dom",
                  selector: "html",
                  snippet: sanitizeUntrusted("<html> without lang attribute")
                }
              ],
              investigate: ['Add lang="\u2026" to the <html> element matching the page language.']
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-no-lang`,
                profileId: this.profileId,
                severity: "error",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
          const hasMain = await page.locator('main, [role="main"]').count();
          if (hasMain === 0) {
            const canonical = buildFinding({
              ruleId: "accessibility.main-landmark-missing",
              rite: "accessibility",
              severity: "warning",
              confidence: "observed",
              title: "Page has no main landmark",
              summary: 'No <main> element or role="main" landmark exists, so screen reader users cannot jump directly to the primary content.',
              where: { selector: 'main, [role="main"]', url },
              evidence: [
                {
                  kind: "metric",
                  name: "mainLandmarkCount",
                  value: hasMain,
                  unit: "elements"
                }
              ],
              investigate: ['Wrap primary content in <main> or add role="main" to the main container.']
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-no-main`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
          const headings = await page.evaluate(() => {
            const h = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6"));
            return h.map((el) => parseInt(el.tagName[1]));
          });
          if (headings.length === 0) {
            const canonical = buildFinding({
              ruleId: "accessibility.no-headings",
              rite: "accessibility",
              severity: "warning",
              confidence: "observed",
              title: "Page contains no heading elements",
              summary: "No h1\u2013h6 elements were found. Headings provide the primary navigation structure for screen reader users.",
              where: { selector: "h1, h2, h3, h4, h5, h6", url },
              evidence: [
                {
                  kind: "metric",
                  name: "headingCount",
                  value: headings.length,
                  unit: "elements"
                }
              ],
              investigate: ["Add a logical heading hierarchy starting with a single <h1>."]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-no-headings`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          } else if (headings[0] !== 1) {
            const canonical = buildFinding({
              ruleId: "accessibility.h1-not-first",
              rite: "accessibility",
              severity: "warning",
              confidence: "observed",
              title: "First heading is not <h1>",
              summary: `The document's first heading is h${headings[0] ?? 0}, not h1. Pages should begin their outline with a single top-level heading.`,
              where: { selector: "h1, h2, h3, h4, h5, h6", url },
              evidence: [
                {
                  kind: "dom",
                  selector: "h1, h2, h3, h4, h5, h6",
                  snippet: sanitizeUntrusted(
                    `first heading level: h${headings[0] ?? "none"} of ${headings.length} total`
                  )
                }
              ],
              investigate: ["Start the heading outline with one <h1> describing the page."]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-h1-missing`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical, firstHeading: headings[0] },
                evidence: [...canonical.evidence]
              })
            );
          }
          for (let i = 1; i < headings.length; i++) {
            if (headings[i] > headings[i - 1] + 1) {
              const canonical = buildFinding({
                ruleId: "accessibility.heading-level-skip",
                rite: "accessibility",
                severity: "warning",
                confidence: "observed",
                title: `Heading order skips from h${headings[i - 1]} to h${headings[i]}`,
                summary: `The heading outline jumps a level (h${headings[i - 1]} \u2192 h${headings[i]}), which disorients screen reader navigation.`,
                where: { selector: "h1, h2, h3, h4, h5, h6", url },
                evidence: [
                  {
                    kind: "dom",
                    selector: "h1, h2, h3, h4, h5, h6",
                    snippet: sanitizeUntrusted(
                      `heading sequence contains h${headings[i - 1]} followed by h${headings[i]}`
                    )
                  }
                ],
                investigate: ["Do not skip heading levels; use one level at a time down the outline."]
              });
              findings.push(
                buildProfileFinding({
                  id: `${this.profileId}-heading-order`,
                  profileId: this.profileId,
                  severity: "warning",
                  category: "accessibility",
                  message: canonical.title,
                  details: {
                    canonicalFinding: canonical,
                    fromLevel: headings[i - 1],
                    toLevel: headings[i]
                  },
                  evidence: [...canonical.evidence]
                })
              );
              break;
            }
          }
          const imgsNoAlt = await page.evaluate(() => {
            return Array.from(document.querySelectorAll("img")).filter(
              (img) => !img.getAttribute("alt") || (img.getAttribute("alt") || "").trim() === ""
            ).length;
          });
          if (imgsNoAlt > 0) {
            const canonical = buildFinding({
              ruleId: "accessibility.images-missing-alt",
              rite: "accessibility",
              severity: "serious",
              confidence: "measured",
              title: `${imgsNoAlt} images missing alt text`,
              summary: `${imgsNoAlt} <img> elements have no alt attribute or an empty one. Screen readers announce them as unlabelled graphics.`,
              where: { selector: "img", url },
              evidence: [
                {
                  kind: "metric",
                  name: "imagesMissingAlt",
                  value: imgsNoAlt,
                  unit: "elements"
                }
              ],
              investigate: ['Add descriptive alt text, or alt="" for purely decorative images.']
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-img-alt`,
                profileId: this.profileId,
                severity: "error",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: imgsNoAlt },
                evidence: [...canonical.evidence]
              })
            );
          }
          const inputs = await page.locator("input, textarea, select").all();
          let missingLabels = 0;
          for (const input2 of inputs) {
            const id = await input2.getAttribute("id");
            const ariaLabel = await input2.getAttribute("aria-label");
            const ariaLabelledBy = await input2.getAttribute("aria-labelledby");
            if (!ariaLabel && !ariaLabelledBy && id) {
              const label = await page.locator(`label[for="${id}"]`).count();
              if (label === 0) {
                missingLabels++;
              }
            }
          }
          if (missingLabels > 0) {
            const canonical = buildFinding({
              ruleId: "accessibility.inputs-missing-labels",
              rite: "accessibility",
              severity: "serious",
              confidence: "measured",
              title: `${missingLabels} form inputs missing accessible names`,
              summary: `${missingLabels} input/select/textarea elements have no associated <label>, aria-label, or aria-labelledby. Screen readers cannot announce their purpose.`,
              where: { selector: "input, textarea, select", url },
              evidence: [
                {
                  kind: "metric",
                  name: "unlabeledInputs",
                  value: missingLabels,
                  unit: "elements"
                }
              ],
              investigate: [
                "Associate a <label for>, or add aria-label / aria-labelledby to each input."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-form-labels`,
                profileId: this.profileId,
                severity: "error",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: missingLabels },
                evidence: [...canonical.evidence]
              })
            );
          }
          const skipLink = await page.locator('a[href="#main"], a[href="#content"], a[href="#main-content"], a[href^="#main"]').count();
          if (skipLink === 0) {
            const canonical = buildFinding({
              ruleId: "accessibility.skip-link-missing",
              rite: "accessibility",
              severity: "warning",
              confidence: "observed",
              title: "Missing skip-to-main-content link",
              summary: "No skip link targeting #main, #main-content, or #content was found. Keyboard and screen reader users must tab through the entire header/navigation on every page.",
              where: {
                selector: 'a[href="#main"], a[href="#content"], a[href="#main-content"]',
                url
              },
              evidence: [
                {
                  kind: "metric",
                  name: "skipLinkCount",
                  value: skipLink,
                  unit: "elements"
                }
              ],
              investigate: [
                'Add a visually-hidden "Skip to main content" link as the first focusable element.'
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-skip-link`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
          const ariaErrors = await page.evaluate(() => {
            const errors = [];
            const elements = document.querySelectorAll("[role]");
            for (const el of elements) {
              const role = el.getAttribute("role");
              if (["button", "link", "tab"].includes(role || "")) {
                const actualTag = el.tagName.toLowerCase();
                if (actualTag !== "button" && actualTag !== "a" && !el.getAttribute("aria-pressed") && !el.getAttribute("aria-selected")) {
                  errors.push(`Semantic <${actualTag}> with role="${role}"`);
                }
              }
            }
            return errors;
          });
          if (ariaErrors.length > 0) {
            const canonical = buildFinding({
              ruleId: "accessibility.aria-semantic-conflicts",
              rite: "accessibility",
              severity: "warning",
              confidence: "heuristic",
              title: `${ariaErrors.length} potential ARIA/semantic role conflicts`,
              summary: `${ariaErrors.length} elements combine a semantic HTML tag with a conflicting ARIA role, which can confuse assistive technology. First conflict: ${sanitizeUntrusted(ariaErrors[0] ?? "").text}`,
              where: { selector: "[role]", url },
              evidence: [
                {
                  kind: "dom",
                  selector: "[role]",
                  snippet: sanitizeUntrusted(ariaErrors.slice(0, 3).join(" | "))
                }
              ],
              investigate: [
                "Prefer native semantic elements over redundant ARIA roles; audit flagged elements."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-aria-conflicts`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: ariaErrors.length },
                evidence: [...canonical.evidence]
              })
            );
          }
          const focusableCount = await page.locator("a, button, input, select, textarea, [tabindex]").count();
          if (focusableCount === 0) {
            const canonical = buildFinding({
              ruleId: "accessibility.no-focusable-elements",
              rite: "accessibility",
              severity: "info",
              confidence: "observed",
              title: "Page has no keyboard-focusable elements",
              summary: "No links, buttons, inputs, or [tabindex] elements exist, so keyboard users have nothing to interact with.",
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "focusableElementCount",
                  value: focusableCount,
                  unit: "elements"
                }
              ],
              investigate: [
                "If the page is purely informational this may be acceptable; otherwise add interactive controls."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-no-focusable`,
                profileId: this.profileId,
                severity: "info",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Screen reader profile error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/accessibility-keyboard.ts
var AccessibilityKeyboardProfile;
var init_accessibility_keyboard = __esm({
  "src/profiles/accessibility-keyboard.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    AccessibilityKeyboardProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await navigateResilient(page, url);
          const positiveTabindex = await page.evaluate(() => {
            const elements = Array.from(document.querySelectorAll("[tabindex]"));
            return elements.filter(
              (el) => parseInt(el.getAttribute("tabindex") || "0") > 0
            ).length;
          });
          if (positiveTabindex > 0) {
            const canonical = buildFinding({
              ruleId: "accessibility.positive-tabindex",
              rite: "accessibility",
              severity: "warning",
              confidence: "measured",
              title: `${positiveTabindex} elements use positive tabindex`,
              summary: `${positiveTabindex} elements have tabindex > 0, which overrides the natural tab order and disorients keyboard users.`,
              where: { selector: "[tabindex]", url },
              evidence: [
                {
                  kind: "metric",
                  name: "positiveTabindexCount",
                  value: positiveTabindex,
                  unit: "elements"
                }
              ],
              investigate: [
                'Remove positive tabindex values; use tabindex="0" or fix DOM order instead.'
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-positive-tabindex`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: positiveTabindex },
                evidence: [...canonical.evidence]
              })
            );
          }
          const buttons = await page.locator("button, a, input").all();
          let nonKeyboardAccessible = 0;
          for (const button of buttons) {
            const isButton = await button.evaluate((el) => el.tagName === "BUTTON");
            const isLink = await button.evaluate((el) => el.tagName === "A");
            const isInput = await button.evaluate(
              (el) => el.tagName === "INPUT" && ["button", "submit", "reset"].includes(el.type)
            );
            if (!isButton && !isLink && !isInput) {
              const onClick = await button.getAttribute("onclick");
              if (onClick) {
                const onKeyDown = await button.getAttribute("onkeydown");
                if (!onKeyDown) {
                  nonKeyboardAccessible++;
                }
              }
            }
          }
          if (nonKeyboardAccessible > 0) {
            const canonical = buildFinding({
              ruleId: "accessibility.non-keyboard-interactive",
              rite: "accessibility",
              severity: "warning",
              confidence: "heuristic",
              title: `${nonKeyboardAccessible} clickable elements lack keyboard handlers`,
              summary: `${nonKeyboardAccessible} elements have click handlers but no keyboard equivalent, making them unreachable without a mouse.`,
              where: { selector: "[onclick]", url },
              evidence: [
                {
                  kind: "metric",
                  name: "nonKeyboardAccessibleCount",
                  value: nonKeyboardAccessible,
                  unit: "elements"
                }
              ],
              investigate: [
                "Use native <button>/<a> elements or add keydown handlers for Enter/Space."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-non-keyboard-buttons`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: nonKeyboardAccessible },
                evidence: [...canonical.evidence]
              })
            );
          }
          const focusStyles = await page.evaluate(() => {
            const styles = getComputedStyle(document.body);
            return {
              hasFocus: styles.outline !== "none"
            };
          });
          if (!focusStyles.hasFocus) {
            const canonical = buildFinding({
              ruleId: "accessibility.focus-indicator-missing",
              rite: "accessibility",
              severity: "warning",
              confidence: "heuristic",
              title: "Focus indicator may not be visible",
              summary: "The body computed style reports outline: none, suggesting focus outlines may be suppressed without a visible replacement (WCAG 2.4.7).",
              where: { selector: "body", url },
              evidence: [
                {
                  kind: "dom",
                  selector: "body",
                  snippet: sanitizeUntrusted("computed outline-style on body is none")
                }
              ],
              investigate: ["Ensure :focus-visible styles provide a clear, high-contrast indicator."]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-no-focus-styles`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
          const hasAccessKey = await page.evaluate(() => {
            return document.querySelectorAll("[accesskey]").length > 0;
          });
          if (hasAccessKey) {
            const canonical = buildFinding({
              ruleId: "accessibility.accesskey-undocumented",
              rite: "accessibility",
              severity: "info",
              confidence: "observed",
              title: "Page uses accesskey attributes",
              summary: "One or more elements define accesskey shortcuts. These should be documented for users and checked for conflicts with browser/AT shortcuts.",
              where: { selector: "[accesskey]", url },
              evidence: [{ kind: "metric", name: "accesskeyElementCount", value: 1, unit: "present" }],
              investigate: [
                "Document keyboard shortcuts in help text; prefer single-key alternatives."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-accesskey`,
                profileId: this.profileId,
                severity: "info",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
          const modals = await page.locator('[role="dialog"], .modal').all();
          if (modals.length > 0) {
            const focusTrapped = await modals[0].evaluate(() => {
              const modal = document.querySelector('[role="dialog"], .modal');
              if (!modal) return false;
              const focusableElements = modal.querySelectorAll(
                'button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])'
              );
              return focusableElements.length > 0;
            });
            if (!focusTrapped) {
              const canonical = buildFinding({
                ruleId: "accessibility.modal-no-focusable",
                rite: "accessibility",
                severity: "warning",
                confidence: "observed",
                title: "Modal dialog has no focusable elements",
                summary: 'An element matching [role="dialog"] or .modal contains no focusable descendants, trapping keyboard users with no way to interact or dismiss it.',
                where: { selector: '[role="dialog"], .modal', url },
                evidence: [{ kind: "metric", name: "modalFocusableCount", value: 0, unit: "elements" }],
                investigate: ["Ensure dialogs contain at least one focusable control and trap focus."]
              });
              findings.push(
                buildProfileFinding({
                  id: `${this.profileId}-modal-focus`,
                  profileId: this.profileId,
                  severity: "warning",
                  category: "accessibility",
                  message: canonical.title,
                  details: { canonicalFinding: canonical },
                  evidence: [...canonical.evidence]
                })
              );
            }
          }
          const formInputs = await page.locator('input[type="text"], textarea').all();
          let tabHandled = 0;
          for (const input2 of formInputs) {
            const onKeyDown = await input2.getAttribute("onkeydown");
            if (onKeyDown?.includes("Tab")) {
              tabHandled++;
            }
          }
          if (tabHandled > 0) {
            const canonical = buildFinding({
              ruleId: "accessibility.custom-tab-handling",
              rite: "accessibility",
              severity: "info",
              confidence: "heuristic",
              title: `${tabHandled} inputs intercept the Tab key`,
              summary: `${tabHandled} text inputs have custom Tab keydown handlers. Custom tab handling can break expected focus order if not carefully implemented.`,
              where: { selector: 'input[type="text"], textarea', url },
              evidence: [
                { kind: "metric", name: "tabInterceptingInputs", value: tabHandled, unit: "elements" }
              ],
              investigate: [
                "Verify custom Tab handlers preserve logical focus order and Escape behavior."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-tab-handling`,
                profileId: this.profileId,
                severity: "info",
                category: "accessibility",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: tabHandled },
                evidence: [...canonical.evidence]
              })
            );
          }
          const overlays = await page.locator('[role="dialog"], .modal, .popover').all();
          if (overlays.length > 0) {
            const hasEscapeHandler = await overlays[0].evaluate(() => {
              const el = document.querySelector('[role="dialog"], .modal, .popover');
              const listeners = window.getEventListeners?.(el);
              return listeners?.keydown?.some((l) => l.listener.toString().includes("Escape")) ?? false;
            });
            if (!hasEscapeHandler) {
              const canonical = buildFinding({
                ruleId: "accessibility.overlay-no-escape",
                rite: "accessibility",
                severity: "info",
                confidence: "heuristic",
                title: "Overlay/modal lacks detected Escape handler",
                summary: "An overlay element exists but no Escape keydown listener was detected. Users expect Escape to dismiss modals and popovers.",
                where: { selector: '[role="dialog"], .modal, .popover', url },
                evidence: [
                  {
                    kind: "dom",
                    selector: '[role="dialog"], .modal, .popover',
                    snippet: sanitizeUntrusted("no Escape keydown listener detected")
                  }
                ],
                investigate: ["Add an Escape key handler that closes the overlay and returns focus."]
              });
              findings.push(
                buildProfileFinding({
                  id: `${this.profileId}-escape-close`,
                  profileId: this.profileId,
                  severity: "info",
                  category: "accessibility",
                  message: canonical.title,
                  details: { canonicalFinding: canonical },
                  evidence: [...canonical.evidence]
                })
              );
            }
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Keyboard profile error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/accessibility-visual.ts
var AccessibilityVisualProfile;
var init_accessibility_visual = __esm({
  "src/profiles/accessibility-visual.ts"() {
    "use strict";
    init_contracts();
    init_navigation();
    AccessibilityVisualProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await navigateResilient(page, url);
          const contrastIssues = await page.evaluate(() => {
            const issues = [];
            function getLuminance(r, g, b) {
              const [rs, gs, bs] = [r, g, b].map((x) => {
                x = x / 255;
                return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
              });
              return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
            }
            function parseRgba(str) {
              const match = str.match(
                /rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/
              );
              if (!match) return [0, 0, 0, 1];
              return [
                parseInt(match[1], 10),
                parseInt(match[2], 10),
                parseInt(match[3], 10),
                match[4] !== void 0 ? parseFloat(match[4]) : 1
              ];
            }
            function composite(fgRgba, bgRgb) {
              const [r, g, b, a] = fgRgba;
              return [
                Math.round(r * a + bgRgb[0] * (1 - a)),
                Math.round(g * a + bgRgb[1] * (1 - a)),
                Math.round(b * a + bgRgb[2] * (1 - a))
              ];
            }
            function getContrast(rgb1, rgb2) {
              const l1 = getLuminance(rgb1[0], rgb1[1], rgb1[2]);
              const l2 = getLuminance(rgb2[0], rgb2[1], rgb2[2]);
              const lighter = Math.max(l1, l2);
              const darker = Math.min(l1, l2);
              return (lighter + 0.05) / (darker + 0.05);
            }
            const textElements = document.querySelectorAll(
              "p, span, a, button, label, h1, h2, h3, h4, h5, h6"
            );
            function getEffectiveBg(element) {
              const layers = [];
              let current = element;
              while (current) {
                const style = window.getComputedStyle(current);
                const bg = style.backgroundColor;
                if (bg && bg !== "transparent") {
                  const rgba = parseRgba(bg);
                  if (rgba[3] > 0) {
                    layers.unshift(rgba);
                    if (rgba[3] >= 0.99) break;
                  }
                }
                const bgImg = style.backgroundImage;
                if (bgImg && bgImg.includes("gradient")) {
                  const m = bgImg.match(/rgba?\s*\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)/);
                  if (m) {
                    const rgba = parseRgba(m[0]);
                    if (rgba[3] > 0) {
                      layers.unshift(rgba);
                      if (rgba[3] >= 0.99) break;
                    }
                  }
                }
                current = current.parentElement;
              }
              let acc = [10, 7, 17];
              for (const layer of layers) {
                acc = composite(layer, acc);
              }
              return acc;
            }
            for (const el of textElements) {
              const style = window.getComputedStyle(el);
              const bgRgb = getEffectiveBg(el);
              const fgRgba = parseRgba(style.color);
              const fgRgb = [fgRgba[0], fgRgba[1], fgRgba[2]];
              if (el.offsetHeight > 0 && (el.textContent?.trim().length ?? 0) > 0) {
                const contrast = getContrast(fgRgb, bgRgb);
                if (contrast < 4.5) {
                  issues.push({
                    text: el.textContent?.substring(0, 50),
                    contrast: contrast.toFixed(2),
                    level: contrast >= 3 ? "AA-large" : "fail"
                  });
                }
              }
            }
            return issues;
          });
          if (contrastIssues.length > 0) {
            const failCount = contrastIssues.filter((i) => i.level === "fail").length;
            findings.push({
              id: `${this.profileId}-contrast-ratio`,
              profileId: this.profileId,
              severity: failCount > 0 ? "error" : "warning",
              category: "accessibility",
              message: `${contrastIssues.length} text elements have insufficient color contrast (< 4.5:1)`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("contrast ratio") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const colorOnlyInfo = await page.evaluate(() => {
            const issues = [];
            const elements = document.querySelectorAll(
              '[style*="color"], [class*="red"], [class*="green"], [class*="error"], [class*="success"]'
            );
            for (const el of elements) {
              const text = el.textContent?.trim();
              if (text && text.length < 10 && !text.includes("\u2022") && !text.includes("\u2713") && !text.includes("\xD7")) {
                issues.push(text);
              }
            }
            return issues;
          });
          if (colorOnlyInfo.length > 0) {
            findings.push({
              id: `${this.profileId}-color-only`,
              profileId: this.profileId,
              severity: "warning",
              category: "accessibility",
              message: `Found ${colorOnlyInfo.length} elements that may use color alone to convey meaning`,
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("color only") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const highContrastSupport = await page.evaluate(() => {
            return window.matchMedia("(prefers-contrast: more)").matches;
          });
          if (!highContrastSupport) {
            findings.push({
              id: `${this.profileId}-high-contrast`,
              profileId: this.profileId,
              severity: "info",
              category: "accessibility",
              message: "Consider adding high-contrast mode support with prefers-contrast media query",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("high contrast") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const forcedColorsSupport = await page.evaluate(() => {
            return window.matchMedia("(forced-colors: active)").matches;
          });
          if (!forcedColorsSupport) {
            findings.push({
              id: `${this.profileId}-forced-colors`,
              profileId: this.profileId,
              severity: "info",
              category: "accessibility",
              message: "Consider testing with forced colors mode (Windows High Contrast)",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("forced colors") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const bgImageText = await page.evaluate(() => {
            let count = 0;
            const allElements = document.querySelectorAll("*");
            for (const el of allElements) {
              const style = window.getComputedStyle(el);
              const bgImg = style.backgroundImage || "";
              if (bgImg.includes("url(") && (el.textContent?.trim().length ?? 0) > 0) {
                count++;
              }
            }
            return count;
          });
          if (bgImageText > 0) {
            findings.push({
              id: `${this.profileId}-bg-image-text`,
              profileId: this.profileId,
              severity: "warning",
              category: "accessibility",
              message: `${bgImageText} elements have text over background images, verify contrast`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("bg image text") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const allowsZoom = await page.evaluate(() => {
            const viewport = document.querySelector('meta[name="viewport"]');
            const content = viewport?.getAttribute("content") || "";
            return !content.includes("user-scalable=no");
          });
          if (!allowsZoom) {
            findings.push({
              id: `${this.profileId}-no-zoom`,
              profileId: this.profileId,
              severity: "warning",
              category: "accessibility",
              message: "Page disables user zoom, violates visual accessibility guidelines",
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("no zoom") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Visual profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: [
              { kind: "dom", selector: "body", snippet: sanitizeUntrusted("execution error") }
            ],
            timestamp: Date.now(),
            isClassified: false
          });
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/accessibility-cognitive.ts
var AccessibilityCognitiveProfile;
var init_accessibility_cognitive = __esm({
  "src/profiles/accessibility-cognitive.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    AccessibilityCognitiveProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await navigateResilient(page, url);
          const complexity = await page.evaluate(() => {
            const elements = document.querySelectorAll("*");
            return {
              elements: elements.length,
              forms: document.querySelectorAll("form").length,
              inputs: document.querySelectorAll("input, select, textarea").length,
              buttons: document.querySelectorAll('button, a[role="button"]').length,
              animations: document.querySelectorAll('[style*="animation"], [style*="transition"]').length,
              nested: Math.max(
                ...Array.from(elements).map((el) => {
                  let depth = 0;
                  let parent = el.parentElement;
                  while (parent) {
                    depth++;
                    parent = parent.parentElement;
                  }
                  return depth;
                })
              )
            };
          });
          if (complexity.elements > 500) {
            const canonical = buildFinding({
              ruleId: "accessibility-cognitive.dom-too-large",
              rite: "accessibility",
              severity: "warning",
              confidence: "measured",
              title: `Page has ${complexity.elements} DOM elements`,
              summary: `The DOM contains ${complexity.elements} elements, above the ~500 threshold where cognitive load and assistive-technology navigation degrade.`,
              where: { selector: "body", url },
              evidence: [
                {
                  kind: "metric",
                  name: "domElementCount",
                  value: complexity.elements,
                  unit: "elements",
                  threshold: 500
                }
              ],
              investigate: [
                "Reduce DOM size: paginate, lazy-render sections, and remove unused markup."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-too-many-elements`,
                profileId: this.profileId,
                severity: "warning",
                category: "cognitive",
                message: canonical.title,
                details: { canonicalFinding: canonical, elementCount: complexity.elements },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (complexity.nested > 15) {
            const canonical = buildFinding({
              ruleId: "accessibility-cognitive.deep-nesting",
              rite: "accessibility",
              severity: "info",
              confidence: "measured",
              title: `Maximum DOM nesting depth is ${complexity.nested} levels`,
              summary: `The deepest element sits ${complexity.nested} levels below <html>, making the structure hard to parse for assistive technology and maintainers.`,
              where: { selector: "body", url },
              evidence: [
                {
                  kind: "metric",
                  name: "maxDomDepth",
                  value: complexity.nested,
                  unit: "levels",
                  threshold: 15
                }
              ],
              investigate: ["Flatten deeply nested wrappers; prefer semantic landmarks over div-soup."]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-deep-nesting`,
                profileId: this.profileId,
                severity: "info",
                category: "cognitive",
                message: canonical.title,
                details: { canonicalFinding: canonical, maxDepth: complexity.nested },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (complexity.animations > 10) {
            const canonical = buildFinding({
              ruleId: "accessibility-cognitive.excessive-animation",
              rite: "accessibility",
              severity: "info",
              confidence: "measured",
              title: `${complexity.animations} animated elements on page`,
              summary: `${complexity.animations} elements use CSS animation/transition inline styles, which can overwhelm users with cognitive or vestibular sensitivities.`,
              where: { url },
              evidence: [
                {
                  kind: "metric",
                  name: "animatedElementCount",
                  value: complexity.animations,
                  unit: "elements",
                  threshold: 10
                }
              ],
              investigate: [
                "Reduce simultaneous animations and ensure prefers-reduced-motion is honored."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-excessive-animation`,
                profileId: this.profileId,
                severity: "info",
                category: "cognitive",
                message: canonical.title,
                details: { canonicalFinding: canonical, animationCount: complexity.animations },
                evidence: [...canonical.evidence]
              })
            );
          }
          const autoplay = await page.locator("audio[autoplay], video[autoplay]").count();
          if (autoplay > 0) {
            const canonical = buildFinding({
              ruleId: "accessibility-cognitive.autoplay-media",
              rite: "accessibility",
              severity: "warning",
              confidence: "observed",
              title: `${autoplay} media element(s) auto-play`,
              summary: `${autoplay} <audio>/<video> element(s) have the autoplay attribute, which can distract or distress users and violates WCAG 1.4.2 (audio control).`,
              where: { selector: "audio[autoplay], video[autoplay]", url },
              evidence: [
                { kind: "metric", name: "autoplayMediaCount", value: autoplay, unit: "elements" }
              ],
              investigate: ["Remove autoplay or require explicit user initiation before playback."]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-autoplay`,
                profileId: this.profileId,
                severity: "warning",
                category: "cognitive",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: autoplay },
                evidence: [...canonical.evidence]
              })
            );
          }
          const reducedMotion = await page.evaluate(() => {
            return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          });
          if (!reducedMotion) {
            const canonical = buildFinding({
              ruleId: "accessibility-cognitive.no-reduced-motion",
              rite: "accessibility",
              severity: "info",
              confidence: "observed",
              title: "No prefers-reduced-motion handling detected",
              summary: "The user agent reports no reduced-motion preference was set during testing, and the page should still honor the media query for users who do set it.",
              where: { url },
              evidence: [
                {
                  kind: "dom",
                  selector: "html",
                  snippet: sanitizeUntrusted(
                    'matchMedia("(prefers-reduced-motion: reduce)").matches === false'
                  )
                }
              ],
              investigate: [
                "Wrap animations/transitions in @media (prefers-reduced-motion: no-preference) or provide a reduce variant."
              ]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-no-reduced-motion`,
                profileId: this.profileId,
                severity: "info",
                category: "cognitive",
                message: canonical.title,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
          if (complexity.forms > 0) {
            const formComplexity = await page.evaluate(() => {
              const forms = document.querySelectorAll("form");
              const issues = [];
              for (const form of forms) {
                const inputs = form.querySelectorAll("input, select, textarea").length;
                const labels = form.querySelectorAll("label").length;
                if (inputs > 15) {
                  issues.push(`Form with ${inputs} fields, consider multi-step`);
                }
                if (inputs > labels) {
                  issues.push(`${inputs - labels} form fields missing labels`);
                }
              }
              return issues;
            });
            if (formComplexity.length > 0) {
              const canonical = buildFinding({
                ruleId: "accessibility-cognitive.form-complexity",
                rite: "accessibility",
                severity: "info",
                confidence: "observed",
                title: `Form complexity issue: ${formComplexity[0]}`,
                summary: `A form on the page triggered complexity heuristics: ${formComplexity[0]}. Long or unlabelled forms increase cognitive load.`,
                where: { selector: "form", url },
                evidence: [
                  {
                    kind: "dom",
                    selector: "form",
                    snippet: sanitizeUntrusted(formComplexity[0] ?? "")
                  },
                  { kind: "metric", name: "formCount", value: complexity.forms, unit: "forms" }
                ],
                investigate: [
                  "Split long forms into steps and ensure every field has a visible label."
                ]
              });
              findings.push(
                buildProfileFinding({
                  id: `${this.profileId}-form-complexity`,
                  profileId: this.profileId,
                  severity: "info",
                  category: "cognitive",
                  message: canonical.title,
                  details: { canonicalFinding: canonical, issues: formComplexity },
                  evidence: [...canonical.evidence]
                })
              );
            }
          }
          const instructionsCheck = await page.evaluate(() => {
            const text = document.body.textContent?.toLowerCase() || "";
            const hasInstructions2 = text.includes("step") || text.includes("instructions") || text.includes("how to") || text.includes("guide");
            return { hasInstructions: hasInstructions2, snippet: (document.body.textContent ?? "").slice(0, 200) };
          });
          const hasInstructions = typeof instructionsCheck === "boolean" ? instructionsCheck : instructionsCheck.hasInstructions;
          const instructionsSnippet = typeof instructionsCheck === "object" ? instructionsCheck.snippet ?? "" : "";
          if (!hasInstructions) {
            const canonical = buildFinding({
              ruleId: "accessibility-cognitive.no-instructions",
              rite: "accessibility",
              severity: "info",
              confidence: "heuristic",
              title: "Page lacks clear instructions or guidance",
              summary: "Body text contains no instructional keywords (step/instructions/how to/guide). Users with cognitive disabilities benefit from explicit guidance.",
              where: { selector: "body", url },
              evidence: [
                {
                  kind: "dom",
                  selector: "body",
                  snippet: sanitizeUntrusted(instructionsSnippet)
                }
              ],
              investigate: ['Add a short "how to" section or step-by-step guidance for key tasks.']
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-no-instructions`,
                profileId: this.profileId,
                severity: "info",
                category: "cognitive",
                message: canonical.title,
                details: { canonicalFinding: canonical },
                evidence: [...canonical.evidence]
              })
            );
          }
          const abbreviations = await page.locator("abbr").count();
          const abbreviationsWithTitle = await page.locator("abbr[title]").count();
          if (abbreviations > 0 && abbreviationsWithTitle < abbreviations) {
            const unexplained = abbreviations - abbreviationsWithTitle;
            const canonical = buildFinding({
              ruleId: "accessibility-cognitive.unexplained-abbreviations",
              rite: "accessibility",
              severity: "info",
              confidence: "measured",
              title: `${unexplained} abbreviations lack title/explanation`,
              summary: `${unexplained} of ${abbreviations} <abbr> elements have no title attribute, so their expansions are unavailable to users.`,
              where: { selector: "abbr", url },
              evidence: [
                {
                  kind: "metric",
                  name: "unexplainedAbbreviations",
                  value: unexplained,
                  unit: "elements"
                }
              ],
              investigate: ["Add a title attribute or <dfn> markup to every abbreviation."]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-unexplained-abbr`,
                profileId: this.profileId,
                severity: "info",
                category: "cognitive",
                message: canonical.title,
                details: {
                  canonicalFinding: canonical,
                  total: abbreviations,
                  withTitle: abbreviationsWithTitle
                },
                evidence: [...canonical.evidence]
              })
            );
          }
          const avgWordLength = await page.evaluate(() => {
            const text = document.body.innerText || "";
            const words = text.split(/\s+/).filter((w) => w.length > 0);
            if (words.length === 0) return 0;
            const totalChars = words.reduce((sum, w) => sum + w.length, 0);
            return totalChars / words.length;
          });
          if (avgWordLength > 7) {
            const canonical = buildFinding({
              ruleId: "accessibility-cognitive.complex-language",
              rite: "accessibility",
              severity: "info",
              confidence: "measured",
              title: `Average word length ${avgWordLength.toFixed(1)} characters`,
              summary: `Body text averages ${avgWordLength.toFixed(1)} characters per word, above the ~7 char guideline for easy readability.`,
              where: { selector: "body", url },
              evidence: [
                {
                  kind: "metric",
                  name: "averageWordLengthChars",
                  value: Number(avgWordLength.toFixed(2)),
                  unit: "chars",
                  threshold: 7
                }
              ],
              investigate: ["Prefer shorter words and sentences; split long compound words."]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-complex-language`,
                profileId: this.profileId,
                severity: "info",
                category: "cognitive",
                message: canonical.title,
                details: { canonicalFinding: canonical, avgWordLength },
                evidence: [...canonical.evidence]
              })
            );
          }
          const paragraphs = await page.evaluate(() => {
            return Array.from(document.querySelectorAll("p")).filter((p) => {
              const words = p.textContent?.split(/\s+/).length || 0;
              return words > 100;
            }).length;
          });
          if (paragraphs > 0) {
            const canonical = buildFinding({
              ruleId: "accessibility-cognitive.long-paragraphs",
              rite: "accessibility",
              severity: "info",
              confidence: "measured",
              title: `${paragraphs} paragraphs exceed 100 words`,
              summary: `${paragraphs} <p> element(s) contain over 100 words each, forming walls of text that are hard to scan.`,
              where: { selector: "p", url },
              evidence: [
                {
                  kind: "metric",
                  name: "overlongParagraphCount",
                  value: paragraphs,
                  unit: "elements",
                  threshold: 100
                }
              ],
              investigate: ["Break long paragraphs into shorter chunks with subheadings or lists."]
            });
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-long-paragraphs`,
                profileId: this.profileId,
                severity: "info",
                category: "cognitive",
                message: canonical.title,
                details: { canonicalFinding: canonical, count: paragraphs },
                evidence: [...canonical.evidence]
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Cognitive profile error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/i18n-rtl.ts
var I18nRTLProfile;
var init_i18n_rtl = __esm({
  "src/profiles/i18n-rtl.ts"() {
    "use strict";
    init_contracts();
    init_navigation();
    I18nRTLProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await page.addInitScript(() => {
            Object.defineProperty(navigator, "language", { value: "ar-SA", writable: false });
          });
          await navigateResilient(page, url);
          const dir = await page.locator("html").getAttribute("dir");
          if (!dir || dir !== "rtl") {
            findings.push({
              id: `${this.profileId}-no-rtl-dir`,
              profileId: this.profileId,
              severity: "error",
              category: "i18n",
              message: 'Missing or incorrect dir="rtl" attribute on html element',
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("no rtl dir") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const textAlign = await page.evaluate(() => {
            const body = document.body;
            return window.getComputedStyle(body).textAlign;
          });
          if (!["inherit", "initial", "auto", "start"].includes(textAlign)) {
            findings.push({
              id: `${this.profileId}-hardcoded-text-align`,
              profileId: this.profileId,
              severity: "warning",
              category: "i18n",
              message: `Text align hardcoded to "${textAlign}", should use logical properties or start/end`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("hardcoded text align") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const stylesUseLR = await page.evaluate(() => {
            let count = 0;
            const elements = document.querySelectorAll("[style]");
            for (const el of elements) {
              const style = el.getAttribute("style") || "";
              if (style.includes("margin-left") || style.includes("margin-right") || style.includes("padding-left") || style.includes("padding-right")) {
                count++;
              }
            }
            return count;
          });
          if (stylesUseLR > 5) {
            findings.push({
              id: `${this.profileId}-physical-properties`,
              profileId: this.profileId,
              severity: "warning",
              category: "i18n",
              message: `${stylesUseLR} elements use physical properties (left/right) instead of logical`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("physical properties") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const images = await page.locator("img").all();
          let arrowImages = 0;
          for (const img of images) {
            const src = await img.getAttribute("src");
            const alt = await img.getAttribute("alt");
            if ((src?.includes("arrow") || src?.includes("chevron")) && !alt?.includes("rtl")) {
              arrowImages++;
            }
          }
          if (arrowImages > 0) {
            findings.push({
              id: `${this.profileId}-directional-images`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: `${arrowImages} directional images may need RTL-specific versions`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("directional images") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const hasRounded = await page.evaluate(() => {
            const elements = document.querySelectorAll('[style*="border-radius"]');
            return elements.length > 0;
          });
          if (hasRounded) {
            findings.push({
              id: `${this.profileId}-rounded-checks`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Page uses border-radius, verify appearance in RTL context",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("rounded checks") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const flexDir = await page.evaluate(() => {
            let hasExplicitDir = false;
            const elements = document.querySelectorAll('[style*="flex-direction"]');
            for (const el of elements) {
              const dir2 = el.getAttribute("style");
              if (dir2?.includes("flex-direction: row")) {
                hasExplicitDir = true;
                break;
              }
            }
            return hasExplicitDir;
          });
          if (flexDir) {
            findings.push({
              id: `${this.profileId}-flexbox-direction`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Flexbox direction hardcoded, consider auto-direction in RTL",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("flexbox direction") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const numbers = await page.evaluate(() => {
            const text = document.body.innerText;
            const arabicNumbers = text.match(/٠|١|٢|٣|٤|٥|٦|٧|٨|٩/g);
            const latinNumbers = text.match(/0|1|2|3|4|5|6|7|8|9/g);
            return {
              hasArabic: !!arabicNumbers,
              hasLatin: !!latinNumbers
            };
          });
          if (numbers.hasLatin && !numbers.hasArabic) {
            findings.push({
              id: `${this.profileId}-no-arabic-numerals`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Page uses Latin numerals, consider Arabic numerals for RTL",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("no arabic numerals") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const formCount = await page.locator("form").count();
          if (formCount > 0) {
            const formDir = await page.locator("form").first().getAttribute("dir");
            if (!formDir) {
              findings.push({
                id: `${this.profileId}-form-no-dir`,
                profileId: this.profileId,
                severity: "info",
                category: "i18n",
                message: "Form elements should inherit or explicitly set dir attribute",
                evidence: [
                  { kind: "dom", selector: "body", snippet: sanitizeUntrusted("form no dir") }
                ],
                timestamp: Date.now(),
                isClassified: false
              });
            }
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `RTL profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: [
              { kind: "dom", selector: "body", snippet: sanitizeUntrusted("execution error") }
            ],
            timestamp: Date.now(),
            isClassified: false
          });
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/i18n-cjk.ts
var I18nCJKProfile;
var init_i18n_cjk = __esm({
  "src/profiles/i18n-cjk.ts"() {
    "use strict";
    init_contracts();
    init_navigation();
    I18nCJKProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await page.addInitScript(() => {
            Object.defineProperty(navigator, "language", { value: "ja-JP", writable: false });
          });
          await navigateResilient(page, url);
          const lang = await page.locator("html").getAttribute("lang");
          if (!lang?.startsWith("ja")) {
            findings.push({
              id: `${this.profileId}-no-ja-lang`,
              profileId: this.profileId,
              severity: "warning",
              category: "i18n",
              message: "Page lang attribute not set to Japanese",
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("no ja lang") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const fontFamily = await page.evaluate(() => {
            return window.getComputedStyle(document.body).fontFamily;
          });
          const hasCJKFont = fontFamily.includes("Noto Sans CJK") || fontFamily.includes("Source Han Sans") || fontFamily.includes("HiraginoSans") || fontFamily.includes("\u30E1\u30A4\u30EA\u30AA");
          if (!hasCJKFont && !fontFamily.includes("system-ui")) {
            findings.push({
              id: `${this.profileId}-no-cjk-font`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: `Font stack "${fontFamily}" may not include CJK support`,
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("no cjk font") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const lineBreaking = await page.evaluate(() => {
            return window.getComputedStyle(document.body).wordBreak;
          });
          if (lineBreaking === "normal") {
            findings.push({
              id: `${this.profileId}-line-breaking`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Consider word-break properties for CJK text",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("line breaking") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const hasRuby = await page.locator("ruby").count();
          if (hasRuby === 0) {
            findings.push({
              id: `${this.profileId}-no-ruby`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "No ruby annotations (furigana) found, consider adding for kanji",
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("no ruby") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const cjkPunctuation = await page.evaluate(() => {
            const text = document.body.innerText;
            const cjkPunc = /[、。「」『』（）・]/g;
            return text.match(cjkPunc)?.length || 0;
          });
          if (cjkPunctuation === 0) {
            findings.push({
              id: `${this.profileId}-no-cjk-punct`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Page contains no CJK-specific punctuation, may use ASCII substitutes",
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("no cjk punct") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const textOrientation = await page.evaluate(() => {
            const elements = document.querySelectorAll('[style*="writing-mode"]');
            return elements.length > 0;
          });
          if (!textOrientation) {
            findings.push({
              id: `${this.profileId}-vertical-text`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Page lacks vertical text support, common in Japanese",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("vertical text") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const letterSpacing = await page.evaluate(() => {
            return window.getComputedStyle(document.body).letterSpacing;
          });
          if (letterSpacing !== "normal" && letterSpacing !== "0px") {
            findings.push({
              id: `${this.profileId}-letter-spacing`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: `Letter-spacing "${letterSpacing}" may distort CJK text`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("letter spacing") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const hasNumbers = await page.evaluate(() => {
            const text = document.body.innerText;
            return /[0-9]/g.test(text);
          });
          if (hasNumbers) {
            findings.push({
              id: `${this.profileId}-number-format`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Page contains numbers, verify proper locale-specific formatting",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("number format") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const dates = await page.evaluate(() => {
            const text = document.body.innerText;
            const isoDate = /\d{4}-\d{2}-\d{2}/g;
            return text.match(isoDate)?.length || 0;
          });
          if (dates > 0) {
            findings.push({
              id: `${this.profileId}-date-format`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: `${dates} dates using ISO format, consider Japanese format`,
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("date format") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `CJK profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: [
              { kind: "dom", selector: "body", snippet: sanitizeUntrusted("execution error") }
            ],
            timestamp: Date.now(),
            isClassified: false
          });
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/i18n-mixed.ts
var I18nMixedProfile;
var init_i18n_mixed = __esm({
  "src/profiles/i18n-mixed.ts"() {
    "use strict";
    init_contracts();
    init_navigation();
    I18nMixedProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await page.addInitScript(() => {
            Object.defineProperty(navigator, "language", { value: "hi-IN", writable: false });
          });
          await navigateResilient(page, url);
          const lang = await page.locator("html").getAttribute("lang");
          if (!lang?.startsWith("hi")) {
            findings.push({
              id: `${this.profileId}-no-hi-lang`,
              profileId: this.profileId,
              severity: "warning",
              category: "i18n",
              message: "Page lang attribute not set to Hindi",
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("no hi lang") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const fontFamily = await page.evaluate(() => {
            return window.getComputedStyle(document.body).fontFamily;
          });
          const hasDevanagariFont = fontFamily.includes("Noto Sans Devanagari") || fontFamily.includes("Noto Serif Devanagari") || fontFamily.includes("Mangal") || fontFamily.includes("Kokila");
          if (!hasDevanagariFont && !fontFamily.includes("system-ui")) {
            findings.push({
              id: `${this.profileId}-no-devanagari-font`,
              profileId: this.profileId,
              severity: "warning",
              category: "i18n",
              message: `Font stack "${fontFamily}" may not support Devanagari script`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("no devanagari font") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const diacritics = await page.evaluate(() => {
            const text = document.body.innerText;
            const devanagariDiacritics = text.match(/[\u093E-\u0944]/g);
            return devanagariDiacritics?.length || 0;
          });
          if (diacritics === 0) {
            findings.push({
              id: `${this.profileId}-no-diacritics`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Page contains no Devanagari diacritics/vowel signs",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("no diacritics") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const ligatures = await page.evaluate(() => {
            return window.getComputedStyle(document.body).fontVariantLigatures;
          });
          if (ligatures === "none") {
            findings.push({
              id: `${this.profileId}-no-ligatures`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Ligatures disabled (font-variant-ligatures: none), needed for complex scripts",
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("no ligatures") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const lineHeight = await page.evaluate(() => {
            return window.getComputedStyle(document.body).lineHeight;
          });
          if (lineHeight === "normal") {
            findings.push({
              id: `${this.profileId}-line-height`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Consider explicit line-height > 1.2 for complex script readability",
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("line height") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const textRendering = await page.evaluate(() => {
            return window.getComputedStyle(document.body).textRendering;
          });
          if (textRendering !== "geometricPrecision" && textRendering !== "optimizeLegibility") {
            findings.push({
              id: `${this.profileId}-text-rendering`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: `text-rendering: "${textRendering}", consider optimizeLegibility for complex scripts`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("text rendering") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const wordSpacing = await page.evaluate(() => {
            return window.getComputedStyle(document.body).wordSpacing;
          });
          if (wordSpacing !== "normal" && wordSpacing !== "0px") {
            findings.push({
              id: `${this.profileId}-word-spacing`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: `word-spacing: "${wordSpacing}" may distort complex script rendering`,
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("word spacing") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const scriptMix = await page.evaluate(() => {
            const text = document.body.innerText;
            const hasDevanagari = /[\u0900-\u097F]/.test(text);
            const hasLatin = /[a-zA-Z]/.test(text);
            const hasNumbers = /[0-9]/.test(text);
            return { hasDevanagari, hasLatin, hasNumbers };
          });
          if (scriptMix.hasLatin && scriptMix.hasDevanagari) {
            findings.push({
              id: `${this.profileId}-script-mixing`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Page mixes Latin and Devanagari scripts, verify rendering",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("script mixing") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const currency = await page.evaluate(() => {
            const text = document.body.innerText;
            return {
              hasRupeSymbol: text.includes("\u20B9"),
              hasNumbers: /[0-9]/.test(text)
            };
          });
          if (currency.hasNumbers && !currency.hasRupeSymbol) {
            findings.push({
              id: `${this.profileId}-currency`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Page has numbers but no rupee symbol (\u20B9), verify currency formatting",
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("currency") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const vowelRendering = await page.evaluate(() => {
            const elements = document.querySelectorAll("body *");
            let count = 0;
            for (const el of elements) {
              const text = el.textContent || "";
              if (/[\u093F\u0940][\u0915-\u0939]/.test(text)) {
                count++;
              }
            }
            return count;
          });
          if (vowelRendering > 0) {
            findings.push({
              id: `${this.profileId}-vowel-order`,
              profileId: this.profileId,
              severity: "info",
              category: "i18n",
              message: "Verify vowel sign placement in complex script rendering",
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("vowel order") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Mixed scripts profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: [
              { kind: "dom", selector: "body", snippet: sanitizeUntrusted("execution error") }
            ],
            timestamp: Date.now(),
            isClassified: false
          });
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/browser-firefox.ts
var BrowserFirefoxProfile;
var init_browser_firefox = __esm({
  "src/profiles/browser-firefox.ts"() {
    "use strict";
    init_contracts();
    init_navigation();
    BrowserFirefoxProfile = class {
      constructor(profileId = "browser-firefox", profileName = "Browser - Firefox") {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      /**
       * Execute Firefox compatibility testing profile
       */
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        const consoleErrors = [];
        const onConsole = (msg) => {
          if (msg.type() === "error") {
            consoleErrors.push(msg.text());
          }
        };
        page.on("console", onConsole);
        try {
          await navigateResilient(page, url);
          const cssPrefixIssues = await page.evaluate(() => {
            const issues = [];
            let hasWebkitScrollbar = false;
            let hasStandardScrollbar = false;
            let hasWebkitBackdrop = false;
            let hasStandardBackdrop = false;
            let hasWebkitClipText = false;
            for (const sheet of Array.from(document.styleSheets)) {
              try {
                for (const rule of Array.from(sheet.cssRules || [])) {
                  const cssText = rule.cssText || "";
                  if (cssText.includes("::-webkit-scrollbar")) {
                    hasWebkitScrollbar = true;
                  }
                  if (cssText.includes("scrollbar-width") || cssText.includes("scrollbar-color")) {
                    hasStandardScrollbar = true;
                  }
                  if (cssText.includes("-webkit-backdrop-filter")) {
                    hasWebkitBackdrop = true;
                  }
                  if (/(?:^|[^-])backdrop-filter\s*:/.test(cssText)) {
                    hasStandardBackdrop = true;
                  }
                  if (cssText.includes("-webkit-background-clip: text")) {
                    hasWebkitClipText = true;
                  }
                }
              } catch {
              }
            }
            if (hasWebkitScrollbar && !hasStandardScrollbar) {
              issues.push("custom-scrollbar");
            }
            if (hasWebkitBackdrop && !hasStandardBackdrop) {
              issues.push("backdrop-filter");
            }
            if (hasWebkitClipText) {
              issues.push("background-clip-text");
            }
            return issues;
          });
          if (cssPrefixIssues.includes("custom-scrollbar")) {
            findings.push({
              id: `${this.profileId}-webkit-scrollbar`,
              profileId: this.profileId,
              severity: "warning",
              category: "browser-compatibility",
              message: "Page uses ::-webkit-scrollbar without standard scrollbar-width / scrollbar-color, ignored in Firefox",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("webkit scrollbar") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          if (cssPrefixIssues.includes("backdrop-filter")) {
            findings.push({
              id: `${this.profileId}-webkit-backdrop`,
              profileId: this.profileId,
              severity: "warning",
              category: "browser-compatibility",
              message: "Page uses -webkit-backdrop-filter without standard backdrop-filter, will not render blur in Firefox",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("webkit backdrop") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          if (cssPrefixIssues.includes("background-clip-text")) {
            findings.push({
              id: `${this.profileId}-background-clip-text`,
              profileId: this.profileId,
              severity: "info",
              category: "browser-compatibility",
              message: "Page uses -webkit-background-clip: text; verify text fill color fallback is defined for Firefox",
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("background clip text") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const jsCompatibility = await page.evaluate(() => {
            const issues = [];
            const scripts = Array.from(document.querySelectorAll("script"));
            const inlineScriptContent = scripts.map((s) => s.textContent || "").join("\n");
            if (inlineScriptContent.includes("navigator.userAgentData") && !inlineScriptContent.includes("navigator.userAgent")) {
              issues.push("userAgentData-without-fallback");
            }
            if (inlineScriptContent.includes("webkitSpeechRecognition") && !inlineScriptContent.includes("SpeechRecognition")) {
              issues.push("webkitSpeechRecognition-only");
            }
            if (inlineScriptContent.includes("webkitAudioContext") && !inlineScriptContent.includes("AudioContext")) {
              issues.push("webkitAudioContext-only");
            }
            return issues;
          });
          for (const issue of jsCompatibility) {
            findings.push({
              id: `${this.profileId}-${issue}`,
              profileId: this.profileId,
              severity: "error",
              category: "browser-compatibility",
              message: `Script relies on WebKit-specific API "${issue}" without standard fallback, breaks in Firefox`,
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("check") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const formAppearanceIssues = await page.evaluate(() => {
            let unstyledAppearance = 0;
            const selectsAndButtons = Array.from(
              document.querySelectorAll('select, button, input[type="button"]')
            );
            for (const el of selectsAndButtons) {
              const style = window.getComputedStyle(el);
              const hasWebkitAppearance = style["-webkit-appearance"];
              const hasMozAppearance = style["-moz-appearance"];
              if (hasWebkitAppearance === "none" && hasMozAppearance !== "none" && style.appearance !== "none") {
                unstyledAppearance++;
              }
            }
            return unstyledAppearance;
          });
          if (formAppearanceIssues > 0) {
            findings.push({
              id: `${this.profileId}-appearance-property`,
              profileId: this.profileId,
              severity: "info",
              category: "browser-compatibility",
              message: `${formAppearanceIssues} controls use -webkit-appearance without standard appearance or -moz-appearance`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("appearance property") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          if (consoleErrors.length > 0) {
            findings.push({
              id: `${this.profileId}-console-errors`,
              profileId: this.profileId,
              severity: "error",
              category: "console-errors",
              message: `${consoleErrors.length} JavaScript console errors encountered in Firefox engine`,
              details: { errors: consoleErrors.slice(0, 5) },
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("console errors") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Firefox profile execution error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: [
              { kind: "dom", selector: "body", snippet: sanitizeUntrusted("execution error") }
            ],
            timestamp: Date.now(),
            isClassified: false
          });
        } finally {
          page.off("console", onConsole);
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "firefox",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/browser-edge.ts
var BrowserEdgeProfile;
var init_browser_edge = __esm({
  "src/profiles/browser-edge.ts"() {
    "use strict";
    init_contracts();
    init_navigation();
    BrowserEdgeProfile = class {
      constructor(profileId = "browser-edge", profileName = "Browser - Edge") {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      /**
       * Execute Edge compatibility testing profile
       */
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        const consoleErrors = [];
        const onConsole = (msg) => {
          if (msg.type() === "error") {
            consoleErrors.push(msg.text());
          }
        };
        page.on("console", onConsole);
        try {
          await navigateResilient(page, url);
          const forcedColorsAudit = await page.evaluate(() => {
            let svgIconsWithoutFillOrCurrentColor = 0;
            let forcedColorsAdjustNone = 0;
            const svgs = Array.from(document.querySelectorAll("svg"));
            for (const svg of svgs) {
              const style = window.getComputedStyle(svg);
              const fill = style.fill;
              const stroke = style.stroke;
              const attrFill = svg.getAttribute("fill");
              const attrStroke = svg.getAttribute("stroke");
              const hasCurrentColor = attrFill === "currentColor" || attrStroke === "currentColor" || fill === "currentColor" || stroke === "currentColor";
              if (!hasCurrentColor && style.borderWidth === "0px") {
                svgIconsWithoutFillOrCurrentColor++;
              }
            }
            const allElements = Array.from(document.querySelectorAll("*"));
            for (const el of allElements) {
              const style = window.getComputedStyle(el);
              if (style["forced-color-adjust"] === "none") {
                forcedColorsAdjustNone++;
              }
            }
            return { svgIconsWithoutFillOrCurrentColor, forcedColorsAdjustNone };
          });
          if (forcedColorsAudit.forcedColorsAdjustNone > 0) {
            findings.push({
              id: `${this.profileId}-forced-colors-none`,
              profileId: this.profileId,
              severity: "warning",
              category: "accessibility",
              message: `${forcedColorsAudit.forcedColorsAdjustNone} elements disable forced colors (forced-color-adjust: none), may be unreadable in Windows High Contrast on Edge`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("forced colors none") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          if (forcedColorsAudit.svgIconsWithoutFillOrCurrentColor > 10) {
            findings.push({
              id: `${this.profileId}-svg-high-contrast`,
              profileId: this.profileId,
              severity: "info",
              category: "accessibility",
              message: `${forcedColorsAudit.svgIconsWithoutFillOrCurrentColor} SVG icons do not use currentColor, verify visibility in Windows High Contrast on Edge`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("svg high contrast") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const sniffingIssues = await page.evaluate(() => {
            const scripts = Array.from(document.querySelectorAll("script"));
            const scriptText = scripts.map((s) => s.textContent || "").join("\n");
            const issues = [];
            if (scriptText.includes("/Chrome/.test") && !scriptText.includes("Edg")) {
              issues.push("ua-sniffing-chrome-only");
            }
            return issues;
          });
          if (sniffingIssues.includes("ua-sniffing-chrome-only")) {
            findings.push({
              id: `${this.profileId}-ua-sniffing`,
              profileId: this.profileId,
              severity: "warning",
              category: "browser-compatibility",
              message: "Inline script appears to sniff for Chrome without checking for Edge (Edg/), risking incorrect feature branches",
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("ua sniffing") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const windowsPwaChecks = await page.evaluate(() => {
            const hasManifest = Boolean(document.querySelector('link[rel="manifest"]'));
            const hasThemeColor = Boolean(document.querySelector('meta[name="theme-color"]'));
            const hasTileColor = Boolean(
              document.querySelector('meta[name="msapplication-TileColor"]')
            );
            return { hasManifest, hasThemeColor, hasTileColor };
          });
          if (!windowsPwaChecks.hasManifest) {
            findings.push({
              id: `${this.profileId}-pwa-manifest`,
              profileId: this.profileId,
              severity: "info",
              category: "browser-compatibility",
              message: 'Missing web app manifest (<link rel="manifest">) for Edge PWA and Windows installability',
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("pwa manifest") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          if (consoleErrors.length > 0) {
            findings.push({
              id: `${this.profileId}-console-errors`,
              profileId: this.profileId,
              severity: "error",
              category: "console-errors",
              message: `${consoleErrors.length} JavaScript console errors encountered during Edge evaluation`,
              details: { errors: consoleErrors.slice(0, 5) },
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("console errors") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Edge profile execution error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: [
              { kind: "dom", selector: "body", snippet: sanitizeUntrusted("execution error") }
            ],
            timestamp: Date.now(),
            isClassified: false
          });
        } finally {
          page.off("console", onConsole);
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "chromium-edge",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/browser-legacy.ts
var BrowserLegacyProfile;
var init_browser_legacy = __esm({
  "src/profiles/browser-legacy.ts"() {
    "use strict";
    init_contracts();
    init_navigation();
    BrowserLegacyProfile = class {
      constructor(profileId = "browser-legacy", profileName = "Browser - Legacy") {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      /**
       * Execute legacy browser fallback detection profile
       */
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await navigateResilient(page, url);
          const xUaCompatible = await page.locator('meta[http-equiv="X-UA-Compatible"]').getAttribute("content", { timeout: 2e3 }).catch(() => null);
          if (!xUaCompatible || !xUaCompatible.includes("IE=edge")) {
            findings.push({
              id: `${this.profileId}-missing-x-ua-compatible`,
              profileId: this.profileId,
              severity: "info",
              category: "browser-compatibility",
              message: 'Missing <meta http-equiv="X-UA-Compatible" content="IE=edge"> tag to prevent IE compatibility view mode',
              evidence: [
                {
                  kind: "dom",
                  selector: "body",
                  snippet: sanitizeUntrusted("missing x ua compatible")
                }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const cssAudit = await page.evaluate(() => {
            let cssVarCount = 0;
            let cssGridCount = 0;
            let cssClampCount = 0;
            for (const sheet of Array.from(document.styleSheets)) {
              try {
                for (const rule of Array.from(sheet.cssRules || [])) {
                  const cssText = rule.cssText || "";
                  if (cssText.includes("var(--")) {
                    cssVarCount++;
                  }
                  if (cssText.includes("display: grid") || cssText.includes("display: inline-grid")) {
                    cssGridCount++;
                  }
                  if (cssText.includes("clamp(") || cssText.includes("min(") || cssText.includes("max(")) {
                    cssClampCount++;
                  }
                }
              } catch {
              }
            }
            return { cssVarCount, cssGridCount, cssClampCount };
          });
          if (cssAudit.cssVarCount > 0) {
            findings.push({
              id: `${this.profileId}-css-variables`,
              profileId: this.profileId,
              severity: "warning",
              category: "browser-compatibility",
              message: `CSS Custom Properties (var(--*)) detected in ${cssAudit.cssVarCount} rules; unsupported in IE11 and legacy browsers without build-time post-processing`,
              details: { count: cssAudit.cssVarCount },
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("css variables") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          if (cssAudit.cssGridCount > 0) {
            findings.push({
              id: `${this.profileId}-css-grid`,
              profileId: this.profileId,
              severity: "warning",
              category: "browser-compatibility",
              message: `Modern CSS Grid detected in ${cssAudit.cssGridCount} rules; IE11 requires -ms-grid prefixes or flexbox/float fallbacks`,
              details: { count: cssAudit.cssGridCount },
              evidence: [{ kind: "dom", selector: "body", snippet: sanitizeUntrusted("css grid") }],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          if (cssAudit.cssClampCount > 0) {
            findings.push({
              id: `${this.profileId}-css-clamp-min-max`,
              profileId: this.profileId,
              severity: "info",
              category: "browser-compatibility",
              message: `CSS clamp(), min(), or max() functions used in ${cssAudit.cssClampCount} rules; ignored in IE11 and legacy browsers`,
              details: { count: cssAudit.cssClampCount },
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("css clamp min max") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const esCheck = await page.evaluate(() => {
            const scripts = Array.from(
              document.querySelectorAll('script:not([type="application/ld+json"])')
            );
            const inlineCode = scripts.map((s) => s.textContent || "").join("\n");
            const detectedFeatures = [];
            if (/(=>\s*\{|=>\s*[a-zA-Z0-9_\$])/g.test(inlineCode)) {
              detectedFeatures.push("arrow-functions");
            }
            if (/\?\.\w+|\?\?/g.test(inlineCode)) {
              detectedFeatures.push("optional-chaining-or-nullish-coalescing");
            }
            if (/\basync\s+function|\basync\s*\(/g.test(inlineCode)) {
              detectedFeatures.push("async-await");
            }
            return detectedFeatures;
          });
          for (const feature of esCheck) {
            findings.push({
              id: `${this.profileId}-untranspiled-${feature}`,
              profileId: this.profileId,
              severity: "error",
              category: "browser-compatibility",
              message: `Untranspiled modern JavaScript syntax ("${feature}") detected in inline script; causes fatal syntax errors in legacy browsers / IE11`,
              evidence: [
                { kind: "dom", selector: "body", snippet: sanitizeUntrusted("untranspiled ") }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
          const fallbackAudit = await page.evaluate(() => {
            const hasNoscript = Boolean(document.querySelector("noscript"));
            const bodyText = document.body.textContent?.toLowerCase() || "";
            const hasUnsupportedBrowserWarning = bodyText.includes("browser is not supported") || bodyText.includes("unsupported browser") || bodyText.includes("please update your browser") || bodyText.includes("outdated browser");
            return { hasNoscript, hasUnsupportedBrowserWarning };
          });
          if (!fallbackAudit.hasUnsupportedBrowserWarning && !fallbackAudit.hasNoscript) {
            findings.push({
              id: `${this.profileId}-no-unsupported-browser-warning`,
              profileId: this.profileId,
              severity: "info",
              category: "browser-compatibility",
              message: "No unsupported browser warning banner or <noscript> tag detected to gracefully notify legacy browser users",
              evidence: [
                {
                  kind: "dom",
                  selector: "body",
                  snippet: sanitizeUntrusted("no unsupported browser warning")
                }
              ],
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Legacy browser profile execution error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: [
              { kind: "dom", selector: "body", snippet: sanitizeUntrusted("execution error") }
            ],
            timestamp: Date.now(),
            isClassified: false
          });
        }
        const endTime = Date.now();
        const metadata = await page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "trident-emulation",
            browserVersion: metadata || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/browser-webkit.ts
var BrowserWebKitProfile;
var init_browser_webkit = __esm({
  "src/profiles/browser-webkit.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    BrowserWebKitProfile = class {
      constructor(profileId = "browser-webkit", profileName = "Browser - WebKit") {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      /**
       * Execute WebKit / Safari compatibility testing profile
       */
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        const consoleErrors = [];
        const onConsole = (msg) => {
          if (msg.type() === "error") {
            consoleErrors.push(msg.text());
          }
        };
        const onPageError = (err) => {
          consoleErrors.push(err.message || String(err));
        };
        page.on("console", onConsole);
        if (typeof page.on === "function") {
          page.on("pageerror", onPageError);
        }
        try {
          await navigateResilient(page, url);
          const audit = await page.evaluate(() => {
            let hasBackdrop = false;
            let hasWebkitBackdrop = false;
            let hasUserSelect = false;
            let hasWebkitUserSelect = false;
            let unsafe100vhCount = 0;
            for (const sheet of Array.from(document.styleSheets)) {
              try {
                for (const rule of Array.from(sheet.cssRules || [])) {
                  const cssText = rule.cssText || "";
                  if (/(?:^|[^-])backdrop-filter\s*:/.test(cssText)) {
                    hasBackdrop = true;
                  }
                  if (cssText.includes("-webkit-backdrop-filter")) {
                    hasWebkitBackdrop = true;
                  }
                  if (/(?:^|[^-])user-select\s*:/.test(cssText)) {
                    hasUserSelect = true;
                  }
                  if (cssText.includes("-webkit-user-select")) {
                    hasWebkitUserSelect = true;
                  }
                  if (/\b100vh\b/i.test(cssText) && !/\b100[ds]vh\b|-webkit-fill-available/i.test(cssText)) {
                    unsafe100vhCount++;
                  }
                }
              } catch {
              }
            }
            const brokenStickySelectors = [];
            const allElements = Array.from(document.querySelectorAll("*"));
            for (const el of allElements) {
              const cs = window.getComputedStyle(el);
              if (cs.position === "sticky") {
                let parent = el.parentElement;
                while (parent && parent !== document.documentElement) {
                  const pcs = window.getComputedStyle(parent);
                  if (pcs.overflow === "hidden" || pcs.overflowY === "hidden") {
                    const tag = el.tagName.toLowerCase();
                    const id = el.id ? `#${el.id}` : "";
                    brokenStickySelectors.push(`${tag}${id}`);
                    break;
                  }
                  parent = parent.parentElement;
                }
              }
              if (brokenStickySelectors.length >= 5) break;
            }
            return {
              missingWebkitBackdrop: hasBackdrop && !hasWebkitBackdrop,
              missingWebkitUserSelect: hasUserSelect && !hasWebkitUserSelect,
              unsafe100vhCount,
              brokenStickySelectors
            };
          });
          if (audit.missingWebkitBackdrop) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-webkit-backdrop-filter`,
                profileId: this.profileId,
                severity: "warning",
                category: "browser-compatibility",
                message: "Page uses backdrop-filter without -webkit-backdrop-filter fallback for Safari/WebKit",
                evidence: [
                  {
                    kind: "dom",
                    selector: 'style, link[rel="stylesheet"]',
                    snippet: sanitizeUntrusted("backdrop-filter without -webkit-backdrop-filter")
                  }
                ]
              })
            );
          }
          if (audit.missingWebkitUserSelect) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-webkit-user-select`,
                profileId: this.profileId,
                severity: "info",
                category: "browser-compatibility",
                message: "Page uses user-select without -webkit-user-select prefix required by older Safari versions",
                evidence: [
                  {
                    kind: "dom",
                    selector: 'style, link[rel="stylesheet"]',
                    snippet: sanitizeUntrusted("user-select without -webkit-user-select")
                  }
                ]
              })
            );
          }
          if (audit.unsafe100vhCount > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-unsafe-100vh`,
                profileId: this.profileId,
                severity: "warning",
                category: "browser-compatibility",
                message: `${audit.unsafe100vhCount} CSS rule(s) use 100vh without 100dvh/100svh fallback (causes iOS Safari viewport overflow)`,
                details: { ruleCount: audit.unsafe100vhCount },
                evidence: [
                  {
                    kind: "metric",
                    name: "unsafe100vhRules",
                    value: audit.unsafe100vhCount,
                    unit: "rules"
                  }
                ]
              })
            );
          }
          if (audit.brokenStickySelectors.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-sticky-overflow-hidden`,
                profileId: this.profileId,
                severity: "warning",
                category: "browser-compatibility",
                message: `${audit.brokenStickySelectors.length} position:sticky element(s) sit inside an overflow:hidden ancestor, breaking sticky behavior in WebKit`,
                location: { selector: audit.brokenStickySelectors[0] },
                details: { selectors: audit.brokenStickySelectors },
                evidence: [
                  {
                    kind: "dom",
                    selector: audit.brokenStickySelectors[0],
                    snippet: sanitizeUntrusted(
                      `sticky inside overflow:hidden (${audit.brokenStickySelectors.join(", ")})`
                    )
                  }
                ]
              })
            );
          }
          if (consoleErrors.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-console-errors`,
                profileId: this.profileId,
                severity: "error",
                category: "console-errors",
                message: `${consoleErrors.length} JavaScript console errors encountered in WebKit engine`,
                details: { errors: consoleErrors.slice(0, 5) },
                evidence: [
                  {
                    kind: "console",
                    level: "error",
                    text: sanitizeUntrusted(consoleErrors[0])
                  }
                ]
              })
            );
          }
        } catch (error) {
          const msg = error instanceof Error ? error.message : String(error);
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `WebKit profile execution error: ${msg}`,
              evidence: executionErrorEvidence(msg)
            })
          );
        } finally {
          if (typeof page.off === "function") {
            page.off("console", onConsole);
            page.off("pageerror", onPageError);
          }
        }
        const endTime = Date.now();
        const browserVersion = page.context().browser()?.version();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion: browserVersion || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/browser-mobile-safari.ts
var BrowserMobileSafariProfile;
var init_browser_mobile_safari = __esm({
  "src/profiles/browser-mobile-safari.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    BrowserMobileSafariProfile = class {
      constructor(profileId = "browser-mobile-safari", profileName = "Browser - Mobile Safari") {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        const consoleErrors = [];
        const onConsole = (msg) => {
          if (msg.type() === "error") {
            consoleErrors.push(msg.text());
          }
        };
        const onPageError = (err) => {
          consoleErrors.push(err.message || String(err));
        };
        page.on("console", onConsole);
        if (typeof page.on === "function") {
          page.on("pageerror", onPageError);
        }
        try {
          await navigateResilient(page, url);
          const audit = await page.evaluate(() => {
            const smallFontInputs = [];
            const inputs = Array.from(document.querySelectorAll("input, select, textarea"));
            for (const el of inputs) {
              const rect = el.getBoundingClientRect();
              if (rect.width === 0 && rect.height === 0) continue;
              const fontSize = parseFloat(window.getComputedStyle(el).fontSize || "16");
              if (Number.isFinite(fontSize) && fontSize < 16) {
                const tag = el.tagName.toLowerCase();
                const id = el.id ? `#${el.id}` : "";
                const name = el.getAttribute("name") ? `[name="${el.getAttribute("name")}"]` : "";
                smallFontInputs.push({
                  selector: `${tag}${id}${name}`,
                  fontSize: Math.round(fontSize * 10) / 10
                });
                if (smallFontInputs.length >= 10) break;
              }
            }
            let unsafe100vhCount = 0;
            let hasSafeAreaRule = false;
            for (const sheet of Array.from(document.styleSheets)) {
              try {
                for (const rule of Array.from(sheet.cssRules || [])) {
                  const cssText = rule.cssText || "";
                  if (/\b100vh\b/i.test(cssText) && !/\b100[ds]vh\b|-webkit-fill-available/i.test(cssText)) {
                    unsafe100vhCount++;
                  }
                  if (/safe-area-inset-bottom/i.test(cssText)) {
                    hasSafeAreaRule = true;
                  }
                }
              } catch {
              }
            }
            const fixedBottomNoSafeArea = [];
            if (!hasSafeAreaRule) {
              for (const el of Array.from(document.querySelectorAll("*"))) {
                const cs = window.getComputedStyle(el);
                if (cs.position === "fixed") {
                  const rect = el.getBoundingClientRect();
                  if (rect.height > 0 && rect.bottom >= window.innerHeight - 4) {
                    const tag = el.tagName.toLowerCase();
                    const id = el.id ? `#${el.id}` : "";
                    fixedBottomNoSafeArea.push(`${tag}${id}`);
                    if (fixedBottomNoSafeArea.length >= 5) break;
                  }
                }
              }
            }
            const horizontalOverflowPx = Math.max(
              0,
              Math.round(document.documentElement.scrollWidth - document.documentElement.clientWidth)
            );
            return {
              smallFontInputs,
              unsafe100vhCount,
              fixedBottomNoSafeArea,
              horizontalOverflowPx
            };
          });
          if (audit.smallFontInputs.length > 0) {
            const minFont = Math.min(...audit.smallFontInputs.map((i) => i.fontSize));
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-ios-input-zoom`,
                profileId: this.profileId,
                severity: "warning",
                category: "browser-compatibility",
                message: `${audit.smallFontInputs.length} form field(s) have font-size < 16px (min ${minFont}px), causing forced iOS Safari zoom on focus`,
                location: { selector: audit.smallFontInputs[0].selector },
                details: { smallFontInputs: audit.smallFontInputs },
                evidence: audit.smallFontInputs.slice(0, 5).map((item) => ({
                  kind: "dom",
                  selector: item.selector,
                  snippet: sanitizeUntrusted(
                    `font-size: ${item.fontSize}px (< 16px triggers iOS zoom)`
                  )
                }))
              })
            );
          }
          if (audit.unsafe100vhCount > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-unsafe-100vh`,
                profileId: this.profileId,
                severity: "info",
                category: "browser-compatibility",
                message: `${audit.unsafe100vhCount} stylesheet rule(s) use 100vh without 100dvh/100svh fallback on Mobile Safari`,
                evidence: [
                  {
                    kind: "metric",
                    name: "unsafe100vhRules",
                    value: audit.unsafe100vhCount,
                    unit: "rules",
                    threshold: 0
                  }
                ]
              })
            );
          }
          if (audit.fixedBottomNoSafeArea.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-safe-area-bottom`,
                profileId: this.profileId,
                severity: "info",
                category: "browser-compatibility",
                message: `${audit.fixedBottomNoSafeArea.length} fixed bottom element(s) lack safe-area-inset-bottom clearance for notched iPhones`,
                location: { selector: audit.fixedBottomNoSafeArea[0] },
                evidence: [
                  {
                    kind: "dom",
                    selector: audit.fixedBottomNoSafeArea[0],
                    snippet: sanitizeUntrusted(
                      `Fixed bottom elements without env(safe-area-inset-bottom): ${audit.fixedBottomNoSafeArea.join(", ")}`
                    )
                  }
                ]
              })
            );
          }
          if (audit.horizontalOverflowPx > 2) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-horizontal-overflow`,
                profileId: this.profileId,
                severity: audit.horizontalOverflowPx > 40 ? "error" : "warning",
                category: "layout",
                message: `Mobile Safari horizontal overflow of ${audit.horizontalOverflowPx}px detected`,
                evidence: [
                  {
                    kind: "metric",
                    name: "horizontalOverflowPx",
                    value: audit.horizontalOverflowPx,
                    unit: "px",
                    threshold: 2
                  }
                ]
              })
            );
          }
          if (consoleErrors.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-console-errors`,
                profileId: this.profileId,
                severity: "error",
                category: "browser-compatibility",
                message: `${consoleErrors.length} runtime error(s) in Mobile Safari / WebKit`,
                evidence: consoleErrors.slice(0, 5).map((text) => ({
                  kind: "console",
                  level: "error",
                  text: sanitizeUntrusted(text)
                }))
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Mobile Safari compatibility test error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        } finally {
          if (typeof page.off === "function") {
            page.off("console", onConsole);
            page.off("pageerror", onPageError);
          }
        }
        const endTime = Date.now();
        const browserVersion = page.context().browser()?.version() ?? "unknown";
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "webkit",
            browserVersion,
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/browser-dark-mode.ts
var BrowserDarkModeProfile;
var init_browser_dark_mode = __esm({
  "src/profiles/browser-dark-mode.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    BrowserDarkModeProfile = class {
      constructor(profileId = "browser-dark-mode", profileName = "Browser - Dark Mode") {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(browser, url, profileContext, screenshotManager) {
        const startTime = Date.now();
        const findings = [];
        const consoleErrors = [];
        const viewport = profileContext?.viewport ?? {
          width: 1280,
          height: 800,
          deviceScaleFactor: 1,
          isMobile: false,
          hasTouch: false
        };
        let screenshotMeta = null;
        const context = await browser.newContext({
          colorScheme: "dark",
          viewport: { width: viewport.width, height: viewport.height }
        });
        const page = await context.newPage();
        const onConsole = (msg) => {
          if (msg.type() === "error") {
            consoleErrors.push(msg.text());
          }
        };
        const onPageError = (err) => {
          consoleErrors.push(err.message || String(err));
        };
        page.on("console", onConsole);
        if (typeof page.on === "function") {
          page.on("pageerror", onPageError);
        }
        try {
          await navigateResilient(page, url);
          if (screenshotManager) {
            try {
              screenshotMeta = await screenshotManager.captureScreenshot(
                page,
                this.profileId,
                url,
                viewport,
                { fullPage: false }
              );
            } catch (screenshotErr) {
              console.warn(`Could not capture screenshot for ${this.profileId}:`, screenshotErr);
            }
          }
          const audit = await page.evaluate(() => {
            const parseRgb = (raw) => {
              const m = raw.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
              if (!m) return null;
              return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] !== void 0 ? Number(m[4]) : 1];
            };
            const relativeLuminance = (r, g, b) => {
              const toLinear = (v) => {
                const s = v / 255;
                return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
              };
              return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
            };
            const contrastRatio = (c1, c2) => {
              const l1 = relativeLuminance(c1[0], c1[1], c1[2]);
              const l2 = relativeLuminance(c2[0], c2[1], c2[2]);
              const bright = Math.max(l1, l2);
              const dark = Math.min(l1, l2);
              return (bright + 0.05) / (dark + 0.05);
            };
            const findEffectiveBg = (el) => {
              let cur = el;
              while (cur) {
                const bg = parseRgb(window.getComputedStyle(cur).backgroundColor);
                if (bg && bg[3] > 0.1) return bg;
                cur = cur.parentElement;
              }
              return [255, 255, 255, 1];
            };
            const prefersDarkMatched = window.matchMedia("(prefers-color-scheme: dark)").matches;
            const bodyStyle = window.getComputedStyle(document.body || document.documentElement);
            const bodyBgRaw = bodyStyle.backgroundColor;
            const bodyColorRaw = bodyStyle.color;
            const bodyBg = parseRgb(bodyBgRaw);
            const bodyLum = bodyBg ? relativeLuminance(bodyBg[0], bodyBg[1], bodyBg[2]) : 1;
            const bodyStaysPureWhite = bodyBg !== null && bodyBg[0] >= 250 && bodyBg[1] >= 250 && bodyBg[2] >= 250;
            const lowContrastSamples = [];
            const textCandidates = Array.from(
              document.querySelectorAll("h1, h2, h3, p, a, button, label, span")
            );
            for (const el of textCandidates) {
              if (lowContrastSamples.length >= 6) break;
              if ((el.textContent || "").trim().length < 2) continue;
              const rect = el.getBoundingClientRect();
              if (rect.width === 0 || rect.height === 0) continue;
              const cs = window.getComputedStyle(el);
              const fg = parseRgb(cs.color);
              const bg = findEffectiveBg(el);
              if (!fg) continue;
              const ratio = Math.round(contrastRatio(fg, bg) * 100) / 100;
              if (ratio < 3) {
                const tag = el.tagName.toLowerCase();
                const id = el.id ? `#${el.id}` : "";
                lowContrastSamples.push({
                  selector: `${tag}${id}`,
                  ratio,
                  fg: cs.color,
                  bg: `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`
                });
              }
            }
            const transparentImagesOnDarkBg = [];
            if (bodyLum < 0.2) {
              for (const img of Array.from(document.querySelectorAll("img"))) {
                if (transparentImagesOnDarkBg.length >= 5) break;
                const src = (img.getAttribute("src") || "").toLowerCase();
                if (src.endsWith(".png") || src.endsWith(".svg")) {
                  const cs = window.getComputedStyle(img);
                  const bg = parseRgb(cs.backgroundColor);
                  const isTransparent = !bg || bg[3] === 0;
                  if (isTransparent) {
                    transparentImagesOnDarkBg.push(src.slice(0, 120));
                  }
                }
              }
            }
            return {
              prefersDarkMatched,
              bodyBackground: bodyBgRaw,
              bodyColor: bodyColorRaw,
              bodyStaysPureWhite,
              lowContrastSamples,
              transparentImagesOnDarkBg
            };
          });
          if (audit.bodyStaysPureWhite) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-no-dark-adaptation`,
                profileId: this.profileId,
                severity: "info",
                category: "browser-compatibility",
                message: "Page background remains stark white (rgb(255,255,255)) under prefers-color-scheme: dark",
                details: {
                  prefersDarkMatched: audit.prefersDarkMatched,
                  bodyBackground: audit.bodyBackground,
                  canonicalFinding: { confidence: "observed" }
                },
                evidence: [
                  {
                    kind: "metric",
                    name: "darkModePureWhiteBackground",
                    value: 1,
                    unit: "boolean",
                    threshold: 0
                  }
                ]
              })
            );
          }
          if (audit.lowContrastSamples.length > 0) {
            const minRatio = Math.min(...audit.lowContrastSamples.map((s) => s.ratio));
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-low-contrast`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: `${audit.lowContrastSamples.length} text element(s) fall below 3.0:1 contrast in dark mode (lowest ${minRatio}:1)`,
                location: { selector: audit.lowContrastSamples[0].selector },
                details: {
                  samples: audit.lowContrastSamples,
                  canonicalFinding: { confidence: "measured" }
                },
                evidence: audit.lowContrastSamples.slice(0, 5).map((sample) => ({
                  kind: "dom",
                  selector: sample.selector,
                  snippet: sanitizeUntrusted(
                    `contrast ${sample.ratio}:1 (${sample.fg} on ${sample.bg})`
                  )
                }))
              })
            );
          }
          if (audit.transparentImagesOnDarkBg.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-transparent-img-dark-bg`,
                profileId: this.profileId,
                severity: "info",
                category: "browser-compatibility",
                message: `${audit.transparentImagesOnDarkBg.length} transparent PNG/SVG image(s) rendered over a dark background \u2014 verify visibility`,
                details: {
                  images: audit.transparentImagesOnDarkBg,
                  canonicalFinding: { confidence: "heuristic" }
                },
                evidence: audit.transparentImagesOnDarkBg.slice(0, 5).map((src) => ({
                  kind: "dom",
                  selector: `img[src*="${src.slice(0, 40)}"]`,
                  snippet: sanitizeUntrusted(src)
                }))
              })
            );
          }
          if (consoleErrors.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-console-errors`,
                profileId: this.profileId,
                severity: "error",
                category: "browser-compatibility",
                message: `${consoleErrors.length} runtime error(s) under dark color scheme`,
                evidence: consoleErrors.slice(0, 5).map((text) => ({
                  kind: "console",
                  level: "error",
                  text: sanitizeUntrusted(text)
                }))
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Dark mode profile error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        } finally {
          if (typeof page.off === "function") {
            page.off("console", onConsole);
            page.off("pageerror", onPageError);
          }
          await context.close();
        }
        const endTime = Date.now();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: screenshotMeta ? [screenshotMeta] : [],
          metadata: {
            browserEngine: "chromium",
            browserVersion: browser.version() || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/browser-forced-colors.ts
var BrowserForcedColorsProfile;
var init_browser_forced_colors = __esm({
  "src/profiles/browser-forced-colors.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    BrowserForcedColorsProfile = class {
      constructor(profileId = "browser-forced-colors", profileName = "Browser - Forced Colors") {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(browser, url, profileContext, screenshotManager) {
        const startTime = Date.now();
        const findings = [];
        const consoleErrors = [];
        const viewport = profileContext?.viewport ?? {
          width: 1280,
          height: 800,
          deviceScaleFactor: 1,
          isMobile: false,
          hasTouch: false
        };
        let screenshotMeta = null;
        const context = await browser.newContext({
          forcedColors: "active",
          viewport: { width: viewport.width, height: viewport.height }
        });
        const page = await context.newPage();
        const onConsole = (msg) => {
          if (msg.type() === "error") {
            consoleErrors.push(msg.text());
          }
        };
        const onPageError = (err) => {
          consoleErrors.push(err.message || String(err));
        };
        page.on("console", onConsole);
        if (typeof page.on === "function") {
          page.on("pageerror", onPageError);
        }
        try {
          await navigateResilient(page, url);
          if (screenshotManager) {
            try {
              screenshotMeta = await screenshotManager.captureScreenshot(
                page,
                this.profileId,
                url,
                viewport,
                { fullPage: false }
              );
            } catch (screenshotErr) {
              console.warn(`Could not capture screenshot for ${this.profileId}:`, screenshotErr);
            }
          }
          const audit = await page.evaluate(() => {
            const describeEl = (el) => {
              const tag = el.tagName.toLowerCase();
              const id = el.id ? `#${el.id}` : "";
              return `${tag}${id}`;
            };
            const forcedColorsMatched = window.matchMedia("(forced-colors: active)").matches;
            const missingOutlineControls = [];
            const controls = Array.from(
              document.querySelectorAll('a, button, input, select, textarea, [role="button"]')
            );
            for (const el of controls) {
              if (missingOutlineControls.length >= 6) break;
              const rect = el.getBoundingClientRect();
              if (rect.width === 0 || rect.height === 0) continue;
              const cs = window.getComputedStyle(el);
              const outlineSuppressed = cs.outlineStyle === "none";
              const borderWidth = parseFloat(cs.borderTopWidth || "0") + parseFloat(cs.borderRightWidth || "0") + parseFloat(cs.borderBottomWidth || "0") + parseFloat(cs.borderLeftWidth || "0");
              if (outlineSuppressed && borderWidth === 0) {
                missingOutlineControls.push(describeEl(el));
              }
            }
            const hardcodedSvgSelectors = [];
            for (const svg of Array.from(document.querySelectorAll("svg"))) {
              if (hardcodedSvgSelectors.length >= 6) break;
              const shapes = Array.from(svg.querySelectorAll("path, circle, rect, polygon, line"));
              const usesHardcoded = [svg, ...shapes].some((node) => {
                const fill = (node.getAttribute("fill") || "").trim().toLowerCase();
                const stroke = (node.getAttribute("stroke") || "").trim().toLowerCase();
                const badFill = fill !== "" && fill !== "none" && fill !== "currentcolor" && !fill.startsWith("url(");
                const badStroke = stroke !== "" && stroke !== "none" && stroke !== "currentcolor" && !stroke.startsWith("url(");
                return badFill || badStroke;
              });
              if (usesHardcoded) {
                hardcodedSvgSelectors.push(describeEl(svg));
              }
            }
            const boxShadowOnlyContainers = [];
            for (const el of Array.from(
              document.querySelectorAll("div, section, article, aside, nav")
            )) {
              if (boxShadowOnlyContainers.length >= 5) break;
              const rect = el.getBoundingClientRect();
              if (rect.width < 40 || rect.height < 40) continue;
              const cs = window.getComputedStyle(el);
              const hasShadow = cs.boxShadow && cs.boxShadow !== "none";
              const borderWidth = parseFloat(cs.borderTopWidth || "0");
              if (hasShadow && borderWidth === 0) {
                boxShadowOnlyContainers.push(describeEl(el));
              }
            }
            return {
              forcedColorsMatched,
              missingOutlineControls,
              hardcodedSvgSelectors,
              boxShadowOnlyContainers
            };
          });
          if (audit.missingOutlineControls.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-outline-suppressed`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: `${audit.missingOutlineControls.length} control(s) suppress outlines with zero border in forced-colors mode`,
                location: { selector: audit.missingOutlineControls[0] },
                details: { controls: audit.missingOutlineControls },
                evidence: audit.missingOutlineControls.slice(0, 5).map((selector) => ({
                  kind: "dom",
                  selector,
                  snippet: sanitizeUntrusted(
                    `${selector}: outline-style: none with 0px border disappears in High Contrast`
                  )
                }))
              })
            );
          }
          if (audit.hardcodedSvgSelectors.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-hardcoded-svg`,
                profileId: this.profileId,
                severity: "info",
                category: "browser-compatibility",
                message: `${audit.hardcodedSvgSelectors.length} inline <svg> element(s) use hardcoded fill/stroke instead of currentColor`,
                location: { selector: audit.hardcodedSvgSelectors[0] },
                evidence: audit.hardcodedSvgSelectors.slice(0, 5).map((selector) => ({
                  kind: "dom",
                  selector,
                  snippet: sanitizeUntrusted(`${selector}: hardcoded SVG fill/stroke`)
                }))
              })
            );
          }
          if (audit.boxShadowOnlyContainers.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-box-shadow-boundaries`,
                profileId: this.profileId,
                severity: "info",
                category: "browser-compatibility",
                message: `${audit.boxShadowOnlyContainers.length} container(s) rely solely on box-shadow without a transparent/solid border`,
                location: { selector: audit.boxShadowOnlyContainers[0] },
                evidence: audit.boxShadowOnlyContainers.slice(0, 5).map((selector) => ({
                  kind: "dom",
                  selector,
                  snippet: sanitizeUntrusted(
                    `${selector}: add 1px solid transparent border for High Contrast`
                  )
                }))
              })
            );
          }
          if (consoleErrors.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-console-errors`,
                profileId: this.profileId,
                severity: "error",
                category: "browser-compatibility",
                message: `${consoleErrors.length} runtime error(s) in forced-colors mode`,
                evidence: consoleErrors.slice(0, 5).map((text) => ({
                  kind: "console",
                  level: "error",
                  text: sanitizeUntrusted(text)
                }))
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Forced colors profile error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        } finally {
          if (typeof page.off === "function") {
            page.off("console", onConsole);
            page.off("pageerror", onPageError);
          }
          await context.close();
        }
        const endTime = Date.now();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: screenshotMeta ? [screenshotMeta] : [],
          metadata: {
            browserEngine: "chromium",
            browserVersion: browser.version() || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/browser-zoom-reflow.ts
var BrowserZoomReflowProfile;
var init_browser_zoom_reflow = __esm({
  "src/profiles/browser-zoom-reflow.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    BrowserZoomReflowProfile = class {
      constructor(profileId = "browser-zoom-reflow", profileName = "Browser - 200% Zoom & Reflow") {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(browser, url, profileContext, screenshotManager) {
        const startTime = Date.now();
        const findings = [];
        const viewport = profileContext?.viewport ?? {
          width: 320,
          height: 640,
          deviceScaleFactor: 1,
          isMobile: true,
          hasTouch: true
        };
        let screenshotMeta = null;
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: viewport.deviceScaleFactor ?? 1
        });
        const page = await context.newPage();
        try {
          await navigateResilient(page, url);
          if (screenshotManager) {
            try {
              screenshotMeta = await screenshotManager.captureScreenshot(
                page,
                this.profileId,
                url,
                viewport,
                { fullPage: false }
              );
            } catch (screenshotErr) {
              console.warn(`Could not capture screenshot for ${this.profileId}:`, screenshotErr);
            }
          }
          const audit = await page.evaluate(() => {
            const describeEl = (el) => {
              const tag = el.tagName.toLowerCase();
              const id = el.id ? `#${el.id}` : "";
              return `${tag}${id}`;
            };
            const reflowOverflowPx = Math.max(
              0,
              Math.round(document.documentElement.scrollWidth - document.documentElement.clientWidth)
            );
            const offscreenControls = [];
            for (const el of Array.from(
              document.querySelectorAll('a, button, input, select, textarea, [role="button"]')
            )) {
              if (offscreenControls.length >= 6) break;
              const rect = el.getBoundingClientRect();
              if (rect.width === 0 || rect.height === 0) continue;
              if (rect.right > document.documentElement.clientWidth + 4 || rect.left < -4) {
                offscreenControls.push(describeEl(el));
              }
            }
            const prevFontSize = document.documentElement.style.fontSize;
            document.documentElement.style.fontSize = "200%";
            const clippedTextContainersAfterZoom = [];
            for (const el of Array.from(
              document.querySelectorAll("p, div, span, a, button, h1, h2, h3, label, li")
            )) {
              if (clippedTextContainersAfterZoom.length >= 6) break;
              if ((el.textContent || "").trim().length < 5) continue;
              const rect = el.getBoundingClientRect();
              if (rect.width === 0 || rect.height === 0) continue;
              const cs = window.getComputedStyle(el);
              if ((cs.overflow === "hidden" || cs.overflowY === "hidden" || cs.overflowX === "hidden") && (el.scrollHeight > el.clientHeight + 8 || el.scrollWidth > el.clientWidth + 8)) {
                clippedTextContainersAfterZoom.push(describeEl(el));
              }
            }
            const zoomOverflowPx = Math.max(
              0,
              Math.round(document.documentElement.scrollWidth - document.documentElement.clientWidth)
            );
            document.documentElement.style.fontSize = prevFontSize;
            return {
              reflowOverflowPx,
              offscreenControls,
              clippedTextContainersAfterZoom,
              zoomOverflowPx
            };
          });
          if (audit.reflowOverflowPx > 2) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-reflow-overflow`,
                profileId: this.profileId,
                severity: audit.reflowOverflowPx > 40 ? "error" : "warning",
                category: "accessibility",
                message: `WCAG 1.4.10 Reflow failure: ${audit.reflowOverflowPx}px horizontal overflow at 320px width`,
                evidence: [
                  {
                    kind: "metric",
                    name: "reflowHorizontalOverflowPx",
                    value: audit.reflowOverflowPx,
                    unit: "px",
                    threshold: 2
                  }
                ]
              })
            );
          }
          if (audit.offscreenControls.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-offscreen-controls`,
                profileId: this.profileId,
                severity: "warning",
                category: "layout",
                message: `${audit.offscreenControls.length} interactive control(s) overflow outside the 320px viewport`,
                location: { selector: audit.offscreenControls[0] },
                evidence: audit.offscreenControls.slice(0, 5).map((selector) => ({
                  kind: "dom",
                  selector,
                  snippet: sanitizeUntrusted(`${selector} clipped horizontally at 320px width`)
                }))
              })
            );
          }
          if (audit.clippedTextContainersAfterZoom.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-zoom-clipped-text`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: `WCAG 1.4.4 Text Resize failure: ${audit.clippedTextContainersAfterZoom.length} container(s) clip text at 200% zoom`,
                location: { selector: audit.clippedTextContainersAfterZoom[0] },
                evidence: audit.clippedTextContainersAfterZoom.slice(0, 5).map((selector) => ({
                  kind: "dom",
                  selector,
                  snippet: sanitizeUntrusted(
                    `${selector}: text overflows overflow:hidden box when scaled to 200%`
                  )
                }))
              })
            );
          }
          if (audit.zoomOverflowPx > audit.reflowOverflowPx + 10) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-zoom-overflow`,
                profileId: this.profileId,
                severity: "warning",
                category: "accessibility",
                message: `200% text scaling increased horizontal overflow to ${audit.zoomOverflowPx}px`,
                evidence: [
                  {
                    kind: "metric",
                    name: "zoom200HorizontalOverflowPx",
                    value: audit.zoomOverflowPx,
                    unit: "px",
                    threshold: 10
                  }
                ]
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Zoom & reflow profile error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        } finally {
          await context.close();
        }
        const endTime = Date.now();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: screenshotMeta ? [screenshotMeta] : [],
          metadata: {
            browserEngine: "chromium",
            browserVersion: browser.version() || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/browser-privacy-strict.ts
var BrowserPrivacyStrictProfile;
var init_browser_privacy_strict = __esm({
  "src/profiles/browser-privacy-strict.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    BrowserPrivacyStrictProfile = class {
      constructor(profileId = "browser-privacy-strict", profileName = "Browser - Strict Privacy") {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(browser, url, profileContext, screenshotManager) {
        const startTime = Date.now();
        const findings = [];
        const pageErrors = [];
        const consoleErrors = [];
        const viewport = profileContext?.viewport ?? {
          width: 1280,
          height: 800,
          deviceScaleFactor: 1,
          isMobile: false,
          hasTouch: false
        };
        let screenshotMeta = null;
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          serviceWorkers: "block"
        });
        if (typeof context.addInitScript === "function") {
          await context.addInitScript(() => {
            const deny = (kind) => () => {
              throw new DOMException(`${kind} access denied by strict privacy policy`, "SecurityError");
            };
            try {
              Object.defineProperty(window, "localStorage", {
                configurable: true,
                get: deny("localStorage")
              });
              Object.defineProperty(window, "sessionStorage", {
                configurable: true,
                get: deny("sessionStorage")
              });
            } catch {
            }
          });
        }
        const page = await context.newPage();
        const onPageError = (err) => {
          pageErrors.push(err.message || String(err));
        };
        const onConsole = (msg) => {
          if (msg.type() === "error") {
            consoleErrors.push(msg.text());
          }
        };
        page.on("pageerror", onPageError);
        page.on("console", onConsole);
        try {
          await navigateResilient(page, url);
          if (screenshotManager) {
            try {
              screenshotMeta = await screenshotManager.captureScreenshot(
                page,
                this.profileId,
                url,
                viewport,
                { fullPage: false }
              );
            } catch (screenshotErr) {
              console.warn(`Could not capture screenshot for ${this.profileId}:`, screenshotErr);
            }
          }
          const audit = await page.evaluate(() => {
            let storageBlockedActive = false;
            try {
              void window.localStorage;
            } catch {
              storageBlockedActive = true;
            }
            const textLength = (document.body?.innerText || "").trim().length;
            return { textLength, storageBlockedActive };
          });
          if (pageErrors.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-uncaught-storage-crash`,
                profileId: this.profileId,
                severity: "error",
                category: "resilience",
                message: `${pageErrors.length} uncaught runtime crash(es) when Web Storage is blocked (strict privacy / ITP)`,
                details: { pageErrors, storageBlockedActive: audit.storageBlockedActive },
                evidence: pageErrors.slice(0, 5).map((text) => ({
                  kind: "console",
                  level: "error",
                  text: sanitizeUntrusted(text)
                }))
              })
            );
          }
          if (audit.textLength < 20) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-blank-render`,
                profileId: this.profileId,
                severity: "error",
                category: "resilience",
                message: `Blank or minimal render (${audit.textLength} chars) when storage & service workers are blocked`,
                evidence: [
                  {
                    kind: "dom",
                    selector: "body",
                    snippet: sanitizeUntrusted(
                      `body.innerText length ${audit.textLength} (< 20 chars) under strict privacy mode`
                    )
                  }
                ]
              })
            );
          }
          if (consoleErrors.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-console-errors`,
                profileId: this.profileId,
                severity: "warning",
                category: "browser-compatibility",
                message: `${consoleErrors.length} console error(s) logged when Web Storage is unavailable`,
                evidence: consoleErrors.slice(0, 5).map((text) => ({
                  kind: "console",
                  level: "error",
                  text: sanitizeUntrusted(text)
                }))
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Strict privacy profile error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        } finally {
          if (typeof page.off === "function") {
            page.off("pageerror", onPageError);
            page.off("console", onConsole);
          }
          await context.close();
        }
        const endTime = Date.now();
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: screenshotMeta ? [screenshotMeta] : [],
          metadata: {
            browserEngine: "chromium",
            browserVersion: browser.version() || "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/browser-print.ts
var BrowserPrintProfile;
var init_browser_print = __esm({
  "src/profiles/browser-print.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    BrowserPrintProfile = class {
      constructor(profileId = "browser-print", profileName = "Browser - Print Media") {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await navigateResilient(page, url);
          await page.emulateMedia({ media: "print" });
          const audit = await page.evaluate(() => {
            const describeEl = (el) => {
              const tag = el.tagName.toLowerCase();
              const id = el.id ? `#${el.id}` : "";
              return `${tag}${id}`;
            };
            const visibleTextLength = (document.body?.innerText || "").trim().length;
            const scrollWidthPx = Math.round(document.documentElement.scrollWidth || 0);
            const fixedElementSelectors = [];
            for (const el of Array.from(document.querySelectorAll("*"))) {
              if (fixedElementSelectors.length >= 6) break;
              const cs = window.getComputedStyle(el);
              if (cs.position === "fixed" && cs.display !== "none" && cs.visibility !== "hidden") {
                fixedElementSelectors.push(describeEl(el));
              }
            }
            const brokenImageSrcs = [];
            for (const img of Array.from(document.querySelectorAll("img"))) {
              if (brokenImageSrcs.length >= 6) break;
              const cs = window.getComputedStyle(img);
              if (cs.display === "none" || cs.visibility === "hidden") continue;
              if (img.complete && img.naturalWidth === 0) {
                brokenImageSrcs.push((img.getAttribute("src") || "(no src)").slice(0, 120));
              }
            }
            return {
              visibleTextLength,
              scrollWidthPx,
              fixedElementSelectors,
              brokenImageSrcs
            };
          });
          if (audit.visibleTextLength < 20) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-empty-print`,
                profileId: this.profileId,
                severity: "error",
                category: "browser-compatibility",
                message: `Print view renders empty/hidden content (${audit.visibleTextLength} visible chars under @media print)`,
                evidence: [
                  {
                    kind: "dom",
                    selector: "body",
                    snippet: sanitizeUntrusted(
                      `Visible print text length ${audit.visibleTextLength} chars (< 20 threshold)`
                    )
                  }
                ]
              })
            );
          }
          if (audit.scrollWidthPx > 794) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-print-overflow`,
                profileId: this.profileId,
                severity: "warning",
                category: "layout",
                message: `Print layout width (${audit.scrollWidthPx}px) exceeds 794px A4/Letter page width and may clip right edge`,
                evidence: [
                  {
                    kind: "metric",
                    name: "printScrollWidthPx",
                    value: audit.scrollWidthPx,
                    unit: "px",
                    threshold: 794
                  }
                ]
              })
            );
          }
          if (audit.fixedElementSelectors.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-fixed-in-print`,
                profileId: this.profileId,
                severity: "info",
                category: "layout",
                message: `${audit.fixedElementSelectors.length} position:fixed element(s) remain active under @media print and may overlap printed text`,
                location: { selector: audit.fixedElementSelectors[0] },
                evidence: audit.fixedElementSelectors.slice(0, 5).map((selector) => ({
                  kind: "dom",
                  selector,
                  snippet: sanitizeUntrusted(`${selector} stays position:fixed in @media print`)
                }))
              })
            );
          }
          if (audit.brokenImageSrcs.length > 0) {
            findings.push(
              buildProfileFinding({
                id: `${this.profileId}-broken-print-images`,
                profileId: this.profileId,
                severity: "warning",
                category: "images",
                message: `${audit.brokenImageSrcs.length} broken image(s) visible in print media view`,
                evidence: audit.brokenImageSrcs.slice(0, 5).map((src) => ({
                  kind: "dom",
                  selector: "img",
                  snippet: sanitizeUntrusted(`Broken image in print view: ${src}`)
                }))
              })
            );
          }
        } catch (error) {
          findings.push(
            buildProfileFinding({
              id: `${this.profileId}-execution-error`,
              profileId: this.profileId,
              severity: "error",
              category: "execution",
              message: `Print media profile error: ${error instanceof Error ? error.message : String(error)}`,
              evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error))
            })
          );
        } finally {
          if (typeof page.emulateMedia === "function") {
            await page.emulateMedia({ media: "screen" }).catch(() => void 0);
          }
        }
        const endTime = Date.now();
        const browserVersion = page.context().browser()?.version() ?? "unknown";
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "chromium",
            browserVersion,
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/image-failure.ts
var ImageFailureProfile;
var init_image_failure = __esm({
  "src/profiles/image-failure.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    ImageFailureProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await page.route("**/*", (route) => {
            if (route.request().resourceType() === "image") {
              route.abort();
            } else {
              route.continue();
            }
          });
          await navigateResilient(page, url);
          await page.screenshot({ fullPage: false });
          const captureId = `image-failure-${Date.now()}`;
          const evalResult = await page.evaluate(() => {
            const imgs = Array.from(document.querySelectorAll("img"));
            const missingAlt = [];
            const missingDimensions = [];
            imgs.forEach((img, idx) => {
              const sel = img.id ? `img#${img.id}` : img.className ? `img.${img.className.split(" ")[0]}` : `img:nth-of-type(${idx + 1})`;
              const outerSnippet = img.outerHTML.slice(0, 200);
              if (!img.hasAttribute("alt")) {
                missingAlt.push({ selector: sel, snippet: outerSnippet });
              }
              if (!img.hasAttribute("width") || !img.hasAttribute("height")) {
                missingDimensions.push({ selector: sel, snippet: outerSnippet });
              }
            });
            return {
              missingAlt,
              missingDimensions,
              scrollHeight: document.body.scrollHeight
            };
          });
          if (evalResult.missingAlt.length > 0) {
            const first = evalResult.missingAlt[0];
            const canonical = buildFinding({
              ruleId: "image-failure.missing-alt",
              rite: "image-failure",
              severity: "warning",
              confidence: "observed",
              title: `${evalResult.missingAlt.length} image(s) missing alt attribute`,
              summary: `Images without alt attributes are inaccessible to screen readers. ${evalResult.missingAlt.length} instance(s) found.`,
              where: { selector: first?.selector },
              evidence: [
                { kind: "screenshot", captureId },
                {
                  kind: "dom",
                  selector: first?.selector ?? "img",
                  snippet: sanitizeUntrusted(first?.snippet ?? "")
                }
              ],
              investigate: [
                "Add descriptive alt attributes to all meaningful images.",
                'Use alt="" for decorative images.'
              ]
            });
            findings.push({
              id: `${this.profileId}-missing-alt`,
              profileId: this.profileId,
              severity: "warning",
              category: "accessibility",
              message: canonical.title,
              evidence: [...canonical.evidence],
              details: {
                canonicalFinding: canonical,
                count: evalResult.missingAlt.length
              },
              timestamp: Date.now(),
              isClassified: false
            });
          }
          if (evalResult.missingDimensions.length > 0) {
            const first = evalResult.missingDimensions[0];
            const canonical = buildFinding({
              ruleId: "image-failure.no-dimensions",
              rite: "image-failure",
              severity: "info",
              confidence: "heuristic",
              title: `${evalResult.missingDimensions.length} image(s) missing width/height attributes`,
              summary: `Images without explicit width and height can cause cumulative layout shift (CLS) when they load.`,
              where: { selector: first?.selector },
              evidence: [
                { kind: "screenshot", captureId },
                {
                  kind: "dom",
                  selector: first?.selector ?? "img",
                  snippet: sanitizeUntrusted(first?.snippet ?? "")
                }
              ],
              investigate: [
                "Add explicit width and height attributes or use CSS aspect-ratio to prevent layout shift."
              ]
            });
            findings.push({
              id: `${this.profileId}-no-dimensions`,
              profileId: this.profileId,
              severity: "info",
              category: "performance",
              message: canonical.title,
              evidence: [...canonical.evidence],
              details: {
                canonicalFinding: canonical,
                count: evalResult.missingDimensions.length
              },
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Image failure profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
            timestamp: Date.now(),
            isClassified: false
          });
        }
        const endTime = Date.now();
        const browserVersion = page.context().browser()?.version() ?? "unknown";
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "chromium",
            browserVersion,
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/font-failure.ts
function isFontRequest(url, resourceType) {
  if (resourceType === "font") return true;
  return FONT_URL_PATTERNS.some((p) => p.test(url));
}
var FONT_URL_PATTERNS, FontFailureProfile;
var init_font_failure = __esm({
  "src/profiles/font-failure.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    FONT_URL_PATTERNS = [
      /\.woff2?(\?.*)?$/i,
      /\.ttf(\?.*)?$/i,
      /\.otf(\?.*)?$/i,
      /\.eot(\?.*)?$/i,
      /fonts\.googleapis\.com/i,
      /fonts\.gstatic\.com/i,
      /use\.typekit\.net/i,
      /cdn\.fonts\.net/i
    ];
    FontFailureProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          const blockedFontUrls = [];
          await page.route("**/*", (route) => {
            const req = route.request();
            if (isFontRequest(req.url(), req.resourceType())) {
              blockedFontUrls.push(req.url());
              route.abort();
            } else {
              route.continue();
            }
          });
          const baselineHeight = 0;
          await navigateResilient(page, url);
          const postNavHeight = await page.evaluate(() => document.body.scrollHeight);
          const screenshotBuffer = await page.screenshot({ fullPage: false });
          void screenshotBuffer;
          const captureId = `font-failure-${Date.now()}`;
          const bodyTextLen = await page.evaluate(() => document.body.innerText.length);
          const heightChanged = postNavHeight !== baselineHeight && blockedFontUrls.length > 0;
          if (heightChanged || blockedFontUrls.length > 0) {
            const blockedUrl = blockedFontUrls[0] ?? "https://fonts.googleapis.com/css2?family=Dummy";
            const canonical = buildFinding({
              ruleId: "font-failure.layout-shift",
              rite: "font-failure",
              severity: "warning",
              confidence: "measured",
              title: `Font blocking caused potential layout shift (${blockedFontUrls.length} font request(s) blocked)`,
              summary: `When fonts fail to load, fallback fonts can change line heights and element sizes, causing cumulative layout shift. ${blockedFontUrls.length} font resource(s) were blocked.`,
              evidence: [
                { kind: "screenshot", captureId },
                {
                  kind: "request",
                  url: sanitizeUntrusted(blockedUrl).text,
                  method: "GET",
                  failure: "blocked by font-failure rite"
                }
              ],
              investigate: [
                "Use font-display: swap or optional to minimize layout shift from font loading.",
                "Define explicit line-heights and letter-spacing to reduce fallback font divergence.",
                `Blocked font URL(s): ${blockedFontUrls.slice(0, 3).join(", ")}`
              ]
            });
            findings.push({
              id: `${this.profileId}-layout-shift`,
              profileId: this.profileId,
              severity: "warning",
              category: "performance",
              message: canonical.title,
              evidence: [...canonical.evidence],
              details: {
                canonicalFinding: canonical,
                blockedFonts: blockedFontUrls.slice(0, 10),
                bodyTextLength: bodyTextLen
              },
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Font failure profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
            timestamp: Date.now(),
            isClassified: false
          });
        }
        const endTime = Date.now();
        const browserVersion = page.context().browser()?.version() ?? "unknown";
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "chromium",
            browserVersion,
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/js-disabled.ts
var JsDisabledProfile;
var init_js_disabled = __esm({
  "src/profiles/js-disabled.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    JsDisabledProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(browser, url, profileContext, screenshotManager) {
        const startTime = Date.now();
        const findings = [];
        const viewport = profileContext?.viewport ?? {
          width: 1280,
          height: 800,
          deviceScaleFactor: 1,
          isMobile: false,
          hasTouch: false
        };
        let screenshotMeta = null;
        const context = await browser.newContext({
          javaScriptEnabled: false,
          viewport: { width: viewport.width, height: viewport.height }
        });
        const page = await context.newPage();
        try {
          await page.goto(url, { waitUntil: "domcontentloaded", timeout: 3e4 });
          const captureId = `js-disabled-${Date.now()}`;
          if (screenshotManager) {
            try {
              screenshotMeta = await screenshotManager.captureScreenshot(
                page,
                this.profileId,
                url,
                viewport,
                { fullPage: false }
              );
            } catch (screenshotErr) {
              console.warn(`Could not capture screenshot for ${this.profileId}:`, screenshotErr);
            }
          } else {
            await page.screenshot({ fullPage: false }).catch(() => Buffer.alloc(0));
          }
          const evalResult = await page.evaluate(() => {
            const textLen = (document.body?.innerText ?? "").length;
            const hasNoscript = document.querySelector("noscript") !== null;
            const rootEmpty = (document.querySelector("#root,#app,[data-reactroot]")?.childElementCount ?? 1) === 0;
            const bodySnippet = (document.body?.innerHTML ?? "").slice(0, 200);
            return { textLen, hasNoscript, rootEmpty, bodySnippet };
          });
          const isEmpty = evalResult.textLen < 100 || evalResult.rootEmpty;
          if (isEmpty && !evalResult.hasNoscript) {
            const canonical = buildFinding({
              ruleId: "js-disabled.empty-content",
              rite: "js-disabled",
              severity: "warning",
              confidence: "observed",
              title: "Page renders no content without JavaScript and has no <noscript> fallback",
              summary: "When JavaScript is disabled the page body contains fewer than 100 characters and no <noscript> element is present. Users on assistive technologies or with JS blocked see a blank page.",
              evidence: [
                { kind: "screenshot", captureId },
                {
                  kind: "dom",
                  selector: "body",
                  snippet: sanitizeUntrusted(evalResult.bodySnippet)
                }
              ],
              investigate: [
                "Add a <noscript> element with a meaningful fallback message.",
                "Consider server-side rendering to provide content without JavaScript."
              ]
            });
            findings.push({
              id: `${this.profileId}-empty-content`,
              profileId: this.profileId,
              severity: "warning",
              category: "resilience",
              message: canonical.title,
              evidence: [...canonical.evidence],
              details: { canonicalFinding: canonical, textLength: evalResult.textLen },
              timestamp: Date.now(),
              isClassified: false
            });
          } else if (isEmpty && evalResult.hasNoscript) {
            const canonical = buildFinding({
              ruleId: "js-disabled.noscript-fallback",
              rite: "js-disabled",
              severity: "info",
              confidence: "observed",
              title: "Page has a <noscript> fallback but renders little content without JavaScript",
              summary: "A <noscript> element is present, but the page body is nearly empty without JavaScript. The noscript fallback may need more content.",
              evidence: [
                { kind: "screenshot", captureId },
                {
                  kind: "dom",
                  selector: "noscript",
                  snippet: sanitizeUntrusted(evalResult.bodySnippet)
                }
              ],
              investigate: ["Review the <noscript> element content to ensure it is helpful to users."]
            });
            findings.push({
              id: `${this.profileId}-noscript-fallback`,
              profileId: this.profileId,
              severity: "info",
              category: "resilience",
              message: canonical.title,
              evidence: [...canonical.evidence],
              details: { canonicalFinding: canonical, textLength: evalResult.textLen },
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `JS disabled profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
            timestamp: Date.now(),
            isClassified: false
          });
        } finally {
          await context.close();
        }
        const endTime = Date.now();
        const browserVersion = browser.version();
        if (screenshotMeta) {
          for (const finding of findings) {
            if (!finding.details) finding.details = {};
            finding.details.screenshot = screenshotMeta.fileName;
          }
        }
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: screenshotMeta ? [screenshotMeta] : [],
          metadata: {
            browserEngine: "chromium",
            browserVersion,
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/reduced-motion.ts
var ReducedMotionProfile;
var init_reduced_motion = __esm({
  "src/profiles/reduced-motion.ts"() {
    "use strict";
    init_finding_utils();
    init_navigation();
    ReducedMotionProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(browser, url, profileContext, screenshotManager) {
        const startTime = Date.now();
        const findings = [];
        const viewport = profileContext?.viewport ?? {
          width: 1280,
          height: 800,
          deviceScaleFactor: 1,
          isMobile: false,
          hasTouch: false
        };
        let screenshotMeta = null;
        const context = await browser.newContext({
          reducedMotion: "reduce",
          forcedColors: "none",
          viewport: { width: viewport.width, height: viewport.height }
        });
        const page = await context.newPage();
        try {
          await navigateResilient(page, url);
          const captureId = `reduced-motion-${Date.now()}`;
          if (screenshotManager) {
            try {
              screenshotMeta = await screenshotManager.captureScreenshot(
                page,
                this.profileId,
                url,
                viewport,
                { fullPage: false }
              );
            } catch (screenshotErr) {
              console.warn(`Could not capture screenshot for ${this.profileId}:`, screenshotErr);
            }
          } else {
            await page.screenshot({ fullPage: false }).catch(() => Buffer.alloc(0));
          }
          const runningCount = await page.evaluate(() => {
            return document.getAnimations().filter((a) => a.playState === "running").length;
          });
          if (runningCount > 0) {
            const canonical = buildFinding({
              ruleId: "reduced-motion.animations-persist",
              rite: "reduced-motion",
              severity: "warning",
              confidence: "observed",
              title: `${runningCount} animation(s) still running under prefers-reduced-motion: reduce`,
              summary: `Users who request reduced motion via OS/browser settings may still see ${runningCount} running animation(s). This can cause discomfort or harm for users with vestibular disorders.`,
              evidence: [
                {
                  kind: "metric",
                  name: "runningAnimationsUnderReducedMotion",
                  value: runningCount,
                  unit: "count",
                  threshold: 0
                },
                { kind: "screenshot", captureId }
              ],
              investigate: [
                "Wrap animation CSS in `@media (prefers-reduced-motion: no-preference)` blocks.",
                "Alternatively use `@media (prefers-reduced-motion: reduce)` to set animation-duration to 0.001ms.",
                `${runningCount} animation(s) detected via document.getAnimations() with playState === 'running'.`
              ]
            });
            findings.push({
              id: `${this.profileId}-animations-persist`,
              profileId: this.profileId,
              severity: "warning",
              category: "accessibility",
              message: canonical.title,
              evidence: [...canonical.evidence],
              details: { canonicalFinding: canonical, runningAnimations: runningCount },
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Reduced motion profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
            timestamp: Date.now(),
            isClassified: false
          });
        } finally {
          await context.close();
        }
        const endTime = Date.now();
        const browserVersion = browser.version();
        if (screenshotMeta) {
          for (const finding of findings) {
            if (!finding.details) finding.details = {};
            finding.details.screenshot = screenshotMeta.fileName;
          }
        }
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: screenshotMeta ? [screenshotMeta] : [],
          metadata: {
            browserEngine: "chromium",
            browserVersion,
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/offline.ts
var OfflineProfile;
var init_offline = __esm({
  "src/profiles/offline.ts"() {
    "use strict";
    init_finding_utils();
    init_navigation();
    OfflineProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(browser, url, profileContext, screenshotManager) {
        const startTime = Date.now();
        const findings = [];
        const viewport = profileContext?.viewport ?? {
          width: 1280,
          height: 800,
          deviceScaleFactor: 1,
          isMobile: false,
          hasTouch: false
        };
        let screenshotMeta = null;
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height }
        });
        const page = await context.newPage();
        try {
          await navigateResilient(page, url);
          const swRegistered = await page.evaluate(async () => {
            if (!("serviceWorker" in navigator)) return false;
            try {
              const regs = await navigator.serviceWorker.getRegistrations();
              return regs.length > 0;
            } catch {
              return false;
            }
          });
          await context.setOffline(true);
          await page.reload({ waitUntil: "domcontentloaded", timeout: 15e3 }).catch(() => {
          });
          const captureId = `offline-${Date.now()}`;
          if (screenshotManager) {
            try {
              screenshotMeta = await screenshotManager.captureScreenshot(
                page,
                this.profileId,
                url,
                viewport,
                { fullPage: false }
              );
            } catch (screenshotErr) {
              console.warn(`Could not capture screenshot for ${this.profileId}:`, screenshotErr);
            }
          } else {
            await page.screenshot({ fullPage: false }).catch(() => Buffer.alloc(0));
          }
          const visibleTextLen = await page.evaluate(() => (document.body?.innerText ?? "").length).catch(() => 0);
          const hasMinimalContent = visibleTextLen < 50;
          if (!swRegistered && hasMinimalContent) {
            const canonical = buildFinding({
              ruleId: "offline.no-sw-fallback",
              rite: "offline",
              severity: "info",
              confidence: "observed",
              title: "No service worker or offline fallback detected",
              summary: "When the network is unavailable the page shows no content and no service worker is registered to provide an offline fallback.",
              evidence: [
                {
                  kind: "metric",
                  name: "serviceWorkerRegistered",
                  value: 0,
                  unit: "boolean"
                },
                { kind: "screenshot", captureId }
              ],
              investigate: [
                "Register a service worker with a cache-first or stale-while-revalidate strategy.",
                "Add an offline fallback page (e.g. /offline.html) to improve resilience."
              ]
            });
            findings.push({
              id: `${this.profileId}-no-sw-fallback`,
              profileId: this.profileId,
              severity: "info",
              category: "resilience",
              message: canonical.title,
              evidence: [...canonical.evidence],
              details: {
                canonicalFinding: canonical,
                serviceWorkerRegistered: swRegistered,
                visibleTextLength: visibleTextLen
              },
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Offline profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
            timestamp: Date.now(),
            isClassified: false
          });
        } finally {
          await context.close();
        }
        const endTime = Date.now();
        const browserVersion = browser.version();
        if (screenshotMeta) {
          for (const finding of findings) {
            if (!finding.details) finding.details = {};
            finding.details.screenshot = screenshotMeta.fileName;
          }
        }
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: screenshotMeta ? [screenshotMeta] : [],
          metadata: {
            browserEngine: "chromium",
            browserVersion,
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/lib/server/url-safety.ts
import ipaddr from "ipaddr.js";
import { z as z3 } from "zod";
function isSafeIp(ipString, allowLocal = true) {
  if (!ipaddr.isValid(ipString)) {
    return false;
  }
  if (ipString === "169.254.169.254") {
    return false;
  }
  const parsed = ipaddr.parse(ipString);
  if (parsed.kind() === "ipv6") {
    const ipv6 = parsed;
    if (ipv6.isIPv4MappedAddress()) {
      return isSafeIp(ipv6.toIPv4Address().toString(), allowLocal);
    }
  }
  const range = parsed.range();
  const alwaysBlockedRanges = [
    "linkLocal",
    // covers 169.254.0.0/16 (including cloud metadata)
    "multicast",
    "broadcast",
    "carrierGradeNat",
    "unspecified"
  ];
  if (alwaysBlockedRanges.includes(range)) {
    return false;
  }
  if (parsed.kind() === "ipv6") {
    const ipv6 = parsed;
    const firstByte = ipv6.parts[0] >> 8;
    const isUniqueLocal = (firstByte & 254) === 252;
    if (isUniqueLocal) {
      return process.env.HAUNT_ALLOW_PRIVATE === "1";
    }
  }
  if (range === "loopback") {
    return allowLocal;
  }
  if (range === "private") {
    return process.env.HAUNT_ALLOW_PRIVATE === "1";
  }
  return true;
}
function validateTargetUrl(input2, options = { allowLocal: true }) {
  const allowLocal = options.allowLocal ?? true;
  const parsedZod = TargetUrlSchema.safeParse(input2.trim());
  if (!parsedZod.success) {
    return {
      valid: false,
      error: parsedZod.error.issues[0]?.message || "Invalid URL format"
    };
  }
  let parsed;
  try {
    parsed = new URL(input2.trim());
  } catch {
    return { valid: false, error: "Could not parse URL" };
  }
  const hostname = parsed.hostname.toLowerCase();
  const rawHost = hostname.startsWith("[") && hostname.endsWith("]") ? hostname.slice(1, -1) : hostname;
  const isLocalHostName = rawHost === "localhost" || rawHost.endsWith(".localhost") || rawHost.endsWith(".local") || rawHost.endsWith(".test");
  if (isLocalHostName) {
    if (!allowLocal) {
      return { valid: false, error: "Localhost destinations are not allowed in this mode" };
    }
    return { valid: true, normalizedUrl: parsed.toString() };
  }
  if (ipaddr.isValid(rawHost)) {
    if (!isSafeIp(rawHost, allowLocal)) {
      return {
        valid: false,
        error: `IP address ${rawHost} is blocked for safety reasons`
      };
    }
  }
  return { valid: true, normalizedUrl: parsed.toString() };
}
var TargetUrlSchema;
var init_url_safety = __esm({
  "src/lib/server/url-safety.ts"() {
    "use strict";
    TargetUrlSchema = z3.string().min(1, "Target URL is required").max(2048, "URL exceeds maximum length of 2048 characters").refine(
      (val) => {
        try {
          const parsed = new URL(val);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message: "Only http:// and https:// protocols are supported" }
    ).refine(
      (val) => {
        try {
          const parsed = new URL(val);
          return !parsed.username && !parsed.password;
        } catch {
          return false;
        }
      },
      { message: "URLs containing embedded credentials are not allowed" }
    );
  }
});

// src/profiles/broken-links.ts
import pLimit from "p-limit";
function sleep(ms) {
  return new Promise((resolve8) => setTimeout(resolve8, ms));
}
async function fetchWithSafeRedirects(startUrl, method) {
  let currentUrl = startUrl;
  const visited = /* @__PURE__ */ new Set([currentUrl]);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(currentUrl, {
        method,
        redirect: "manual",
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!REDIRECT_STATUSES.has(res.status)) {
        return { status: res.status, method };
      }
      const location = res.headers.get("location");
      if (!location) {
        return { status: res.status, method };
      }
      const nextUrl = new URL(location, currentUrl).toString();
      if (visited.has(nextUrl)) {
        return { status: 0, method, failure: "Redirect loop detected" };
      }
      const safety = validateTargetUrl(nextUrl, { allowLocal: true });
      if (!safety.valid) {
        return {
          status: 0,
          method,
          failure: `Blocked redirect target: ${safety.error ?? "unsafe URL"}`
        };
      }
      visited.add(nextUrl);
      currentUrl = safety.normalizedUrl || nextUrl;
    } catch (err) {
      clearTimeout(timer);
      return { status: 0, method, failure: String(err) };
    }
  }
  return { status: 0, method, failure: `Exceeded maximum redirects (${MAX_REDIRECTS})` };
}
async function probeUrl(url) {
  const headRes = await fetchWithSafeRedirects(url, "HEAD");
  if (headRes.status !== 0 && headRes.status !== 400 && headRes.status !== 405 && headRes.status !== 501) {
    return headRes;
  }
  if ("failure" in headRes && (headRes.failure.startsWith("Blocked redirect target:") || headRes.failure === "Redirect loop detected")) {
    return headRes;
  }
  return fetchWithSafeRedirects(url, "GET");
}
var CONCURRENCY, TIMEOUT_MS, INTER_REQUEST_DELAY_MS, MAX_REDIRECTS, REDIRECT_STATUSES, BrokenLinksProfile;
var init_broken_links = __esm({
  "src/profiles/broken-links.ts"() {
    "use strict";
    init_url_safety();
    init_contracts();
    init_finding_utils();
    init_navigation();
    CONCURRENCY = 5;
    TIMEOUT_MS = 8e3;
    INTER_REQUEST_DELAY_MS = 100;
    MAX_REDIRECTS = 5;
    REDIRECT_STATUSES = /* @__PURE__ */ new Set([301, 302, 303, 307, 308]);
    BrokenLinksProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          await navigateResilient(page, url);
          const pageOrigin = new URL(url).origin;
          const hrefs = await page.evaluate((origin) => {
            const anchors = Array.from(document.querySelectorAll("a[href]"));
            const seen = /* @__PURE__ */ new Set();
            const results = [];
            for (const a of anchors) {
              const href = a.href;
              if (!href || seen.has(href)) continue;
              seen.add(href);
              try {
                const u = new URL(href);
                if ((u.protocol === "http:" || u.protocol === "https:") && u.origin === origin && u.hash === "") {
                  results.push(href);
                }
              } catch {
              }
              if (results.length >= 100) break;
            }
            return results;
          }, pageOrigin);
          if (hrefs.length === 0) {
            const endTime2 = Date.now();
            const browserVersion2 = page.context().browser()?.version() ?? "unknown";
            return {
              profileId: this.profileId,
              profileName: this.profileName,
              success: true,
              startTime,
              endTime: endTime2,
              duration: endTime2 - startTime,
              findings: [],
              screenshots: [],
              metadata: {
                browserEngine: "chromium",
                browserVersion: browserVersion2 ?? "unknown",
                nodeVersion: process.version
              }
            };
          }
          const limit = pLimit(CONCURRENCY);
          const probeResults = await Promise.all(
            hrefs.map(
              (href) => limit(async () => {
                await sleep(INTER_REQUEST_DELAY_MS);
                const result = await probeUrl(href);
                return { href, ...result };
              })
            )
          );
          for (const probe of probeResults) {
            const safeUrl = sanitizeUntrusted(probe.href).text;
            if (probe.status === 404 || probe.status === 410) {
              const canonical = buildFinding({
                ruleId: "broken-links.not-found",
                rite: "broken-links",
                severity: "warning",
                confidence: "observed",
                title: `Same-origin link returned ${probe.status}: ${safeUrl.slice(0, 60)}`,
                summary: `A same-origin anchor link returned HTTP ${probe.status}, indicating a broken or removed page.`,
                where: { url: safeUrl },
                evidence: [
                  {
                    kind: "request",
                    url: safeUrl,
                    method: probe.method,
                    status: probe.status
                  }
                ],
                investigate: [
                  `Fix or redirect the URL: ${safeUrl}`,
                  "Check your sitemap and internal linking for stale references."
                ]
              });
              findings.push({
                id: `${this.profileId}-not-found-${findings.length}`,
                profileId: this.profileId,
                severity: "warning",
                category: "links",
                message: canonical.title,
                evidence: [...canonical.evidence],
                details: { canonicalFinding: canonical },
                timestamp: Date.now(),
                isClassified: false
              });
            } else if (probe.status === 401 || probe.status === 403 || probe.status === 429) {
              const canonical = buildFinding({
                ruleId: "broken-links.auth-required",
                rite: "broken-links",
                severity: "info",
                confidence: "observed",
                title: `Link returned ${probe.status} (inconclusive): ${safeUrl.slice(0, 60)}`,
                summary: `A same-origin link returned HTTP ${probe.status}. This may indicate an auth wall, rate-limit, or intentional restriction rather than a broken link.`,
                where: { url: safeUrl },
                evidence: [
                  {
                    kind: "request",
                    url: safeUrl,
                    method: probe.method,
                    status: probe.status
                  }
                ],
                investigate: [
                  "Verify whether this URL is intentionally restricted.",
                  "If the link should be public, investigate the access control configuration."
                ]
              });
              findings.push({
                id: `${this.profileId}-auth-required-${findings.length}`,
                profileId: this.profileId,
                severity: "info",
                category: "links",
                message: canonical.title,
                evidence: [...canonical.evidence],
                details: { canonicalFinding: canonical },
                timestamp: Date.now(),
                isClassified: false
              });
            } else if (probe.status >= 500) {
              const canonical = buildFinding({
                ruleId: "broken-links.server-error",
                rite: "broken-links",
                severity: "warning",
                confidence: "observed",
                title: `Link returned server error ${probe.status}: ${safeUrl.slice(0, 60)}`,
                summary: `A same-origin link returned HTTP ${probe.status}, indicating a server-side error on that page.`,
                where: { url: safeUrl },
                evidence: [
                  {
                    kind: "request",
                    url: safeUrl,
                    method: probe.method,
                    status: probe.status
                  }
                ],
                investigate: [`Investigate server logs for errors on: ${safeUrl}`]
              });
              findings.push({
                id: `${this.profileId}-server-error-${findings.length}`,
                profileId: this.profileId,
                severity: "warning",
                category: "links",
                message: canonical.title,
                evidence: [...canonical.evidence],
                details: { canonicalFinding: canonical },
                timestamp: Date.now(),
                isClassified: false
              });
            }
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Broken links profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
            timestamp: Date.now(),
            isClassified: false
          });
        }
        const endTime = Date.now();
        const browserVersion = page.context().browser()?.version() ?? "unknown";
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "chromium",
            browserVersion: browserVersion ?? "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/network-resilience.ts
var NetworkResilienceProfile;
var init_network_resilience = __esm({
  "src/profiles/network-resilience.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    NetworkResilienceProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(browser, url, profileContext, screenshotManager) {
        const startTime = Date.now();
        const findings = [];
        const viewport = profileContext?.viewport ?? {
          width: 1280,
          height: 800,
          deviceScaleFactor: 1,
          isMobile: false,
          hasTouch: false
        };
        let screenshotMeta = null;
        const baselineContext = await browser.newContext();
        const baselinePage = await baselineContext.newPage();
        const baselineApiUrls = [];
        try {
          baselinePage.on("requestfinished", (req) => {
            const rt = req.resourceType();
            if (rt === "xhr" || rt === "fetch") {
              baselineApiUrls.push(req.url());
            }
          });
          await navigateResilient(baselinePage, url);
        } finally {
          await baselineContext.close();
        }
        if (baselineApiUrls.length === 0) {
          const endTime2 = Date.now();
          const browserVersion2 = browser.version();
          return {
            profileId: this.profileId,
            profileName: this.profileName,
            success: true,
            startTime,
            endTime: endTime2,
            duration: endTime2 - startTime,
            findings: [],
            screenshots: [],
            metadata: {
              browserEngine: "chromium",
              browserVersion: browserVersion2,
              nodeVersion: process.version
            }
          };
        }
        const failContext = await browser.newContext();
        const failPage = await failContext.newPage();
        const pageErrors = [];
        const failedUrls = [];
        try {
          failPage.on("pageerror", (err) => {
            pageErrors.push(err.message);
          });
          await failPage.route("**/*", (route) => {
            const rt = route.request().resourceType();
            if (rt === "xhr" || rt === "fetch") {
              failedUrls.push(route.request().url());
              route.abort();
            } else {
              route.continue();
            }
          });
          await navigateResilient(failPage, url).catch(() => {
          });
          const captureId = `network-resilience-${Date.now()}`;
          if (screenshotManager) {
            try {
              screenshotMeta = await screenshotManager.captureScreenshot(
                failPage,
                this.profileId,
                url,
                viewport,
                { fullPage: false }
              );
            } catch (screenshotErr) {
              console.warn(`Could not capture screenshot for ${this.profileId}:`, screenshotErr);
            }
          } else {
            await failPage.screenshot({ fullPage: false }).catch(() => Buffer.alloc(0));
          }
          const visibleLen = await failPage.evaluate(() => (document.body?.innerText ?? "").length).catch(() => 0);
          const hasIssues = pageErrors.length > 0 || visibleLen < 50;
          if (hasIssues) {
            const firstFailedUrl = failedUrls[0] ?? url;
            const canonical = buildFinding({
              ruleId: "network-resilience.api-failure",
              rite: "network-resilience",
              severity: "warning",
              confidence: "observed",
              title: `Page shows errors or blank content when API requests are blocked`,
              summary: `When all XHR/fetch requests are aborted, the page ${pageErrors.length > 0 ? "throws JavaScript errors" : "renders minimal content"}. The page does not degrade gracefully when the network is unreliable.`,
              evidence: [
                {
                  kind: "request",
                  url: sanitizeUntrusted(firstFailedUrl).text,
                  method: "GET",
                  failure: "aborted by network-resilience rite"
                },
                { kind: "screenshot", captureId }
              ],
              investigate: [
                "Add error boundaries or loading/error states for each API call.",
                "Show a meaningful fallback UI when requests fail.",
                `${failedUrls.length} API request(s) were blocked: ${failedUrls.slice(0, 3).join(", ")}`,
                ...pageErrors.length > 0 ? [`Page errors observed: ${pageErrors.slice(0, 2).join("; ")}`] : []
              ]
            });
            findings.push({
              id: `${this.profileId}-api-failure`,
              profileId: this.profileId,
              severity: "warning",
              category: "resilience",
              message: canonical.title,
              evidence: [...canonical.evidence],
              details: {
                canonicalFinding: canonical,
                blockedRequests: failedUrls.length,
                pageErrors: pageErrors.slice(0, 5),
                visibleContentLength: visibleLen
              },
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Network resilience profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
            timestamp: Date.now(),
            isClassified: false
          });
        } finally {
          await failContext.close();
        }
        const endTime = Date.now();
        const browserVersion = browser.version();
        if (screenshotMeta) {
          for (const finding of findings) {
            if (!finding.details) finding.details = {};
            finding.details.screenshot = screenshotMeta.fileName;
          }
        }
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: screenshotMeta ? [screenshotMeta] : [],
          metadata: {
            browserEngine: "chromium",
            browserVersion,
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/security-hygiene.ts
function analyzeSetCookieHeader(rawCookie, isHttps) {
  const parts = rawCookie.split(";").map((part) => part.trim());
  const nameValue = parts[0] || "";
  const eqIndex = nameValue.indexOf("=");
  const cookieName = (eqIndex > 0 ? nameValue.slice(0, eqIndex) : nameValue).trim() || "(unnamed)";
  const lowerAttrs = parts.slice(1).map((a) => a.toLowerCase());
  const hasHttpOnly = lowerAttrs.some((a) => a === "httponly");
  const hasSameSite = lowerAttrs.some((a) => a.startsWith("samesite="));
  const hasSecure = lowerAttrs.some((a) => a === "secure");
  const missingFlags = [];
  if (!hasHttpOnly) missingFlags.push("HttpOnly");
  if (!hasSameSite) missingFlags.push("SameSite");
  if (isHttps && !hasSecure) missingFlags.push("Secure");
  if (missingFlags.length === 0) return null;
  return { name: cookieName, missingFlags };
}
var HEADER_RULES, SecurityHygieneProfile;
var init_security_hygiene = __esm({
  "src/profiles/security-hygiene.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    HEADER_RULES = [
      {
        name: "content-security-policy",
        severity: "warning",
        ruleId: "security-hygiene.missing-csp",
        httpsOnly: false,
        title: "Content-Security-Policy header is missing",
        summary: "A missing CSP header leaves the page vulnerable to cross-site scripting (XSS) and data injection attacks."
      },
      {
        name: "x-content-type-options",
        severity: "info",
        ruleId: "security-hygiene.missing-xcto",
        httpsOnly: false,
        title: "X-Content-Type-Options header is missing",
        summary: "Without X-Content-Type-Options: nosniff, browsers may MIME-sniff responses away from the declared content type."
      },
      {
        name: "referrer-policy",
        severity: "info",
        ruleId: "security-hygiene.missing-referrer-policy",
        httpsOnly: false,
        title: "Referrer-Policy header is missing",
        summary: "A missing Referrer-Policy may leak sensitive URL information to third-party origins via the Referer header."
      },
      {
        name: "x-frame-options",
        severity: "warning",
        ruleId: "security-hygiene.missing-xfo",
        httpsOnly: false,
        title: "X-Frame-Options header is missing",
        summary: "Without X-Frame-Options or an equivalent frame-ancestors CSP directive, the page is potentially vulnerable to clickjacking."
      },
      {
        name: "strict-transport-security",
        severity: "warning",
        ruleId: "security-hygiene.missing-hsts",
        httpsOnly: true,
        title: "Strict-Transport-Security header is missing on HTTPS",
        summary: "HSTS is absent on an HTTPS page. Without it, browsers may allow downgrade attacks to plain HTTP."
      },
      {
        name: "permissions-policy",
        severity: "info",
        ruleId: "security-hygiene.missing-permissions-policy",
        httpsOnly: false,
        title: "Permissions-Policy header is missing",
        summary: "Without Permissions-Policy, embedded frames and scripts may retain access to sensitive browser features such as camera, microphone, or geolocation."
      },
      {
        name: "cross-origin-opener-policy",
        severity: "info",
        ruleId: "security-hygiene.missing-coop",
        httpsOnly: false,
        title: "Cross-Origin-Opener-Policy header is missing",
        summary: "Adding Cross-Origin-Opener-Policy helps isolate the browsing context group against cross-origin window opener attacks."
      }
    ];
    SecurityHygieneProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(page, url) {
        const startTime = Date.now();
        const findings = [];
        try {
          const isHttps = url.toLowerCase().startsWith("https://");
          let responseHeaders = {};
          let docResponse = null;
          const mixedContentUrls = [];
          page.on("response", (response) => {
            const req = response.request();
            if (req.isNavigationRequest() && req.resourceType() === "document") {
              responseHeaders = response.headers();
              docResponse = response;
            }
            const resUrl = response.url();
            if (isHttps && resUrl.startsWith("http://") && mixedContentUrls.length < 10) {
              if (!mixedContentUrls.includes(resUrl)) {
                mixedContentUrls.push(resUrl);
              }
            }
          });
          await navigateResilient(page, url);
          const normalizedHeaders = {};
          for (const [k, v] of Object.entries(responseHeaders)) {
            normalizedHeaders[k.toLowerCase()] = v;
          }
          const cspValue = normalizedHeaders["content-security-policy"];
          const hasCspFrameAncestors = Boolean(cspValue && /frame-ancestors\b/i.test(cspValue));
          for (const rule of HEADER_RULES) {
            if (rule.httpsOnly && !isHttps) continue;
            if (rule.ruleId === "security-hygiene.missing-xfo" && hasCspFrameAncestors) {
              continue;
            }
            const headerValue = normalizedHeaders[rule.name];
            if (headerValue === void 0) {
              const canonical = buildFinding({
                ruleId: rule.ruleId,
                rite: "security-hygiene",
                severity: rule.severity,
                confidence: "observed",
                title: rule.title,
                summary: rule.summary,
                evidence: [
                  {
                    kind: "header",
                    name: rule.name,
                    value: void 0,
                    expected: "should be present"
                  }
                ],
                investigate: [
                  `Add the ${rule.name} response header to your server or CDN configuration.`
                ]
              });
              findings.push({
                id: `${this.profileId}-${rule.ruleId}`,
                profileId: this.profileId,
                severity: rule.severity,
                category: "security",
                message: canonical.title,
                evidence: [...canonical.evidence],
                details: { canonicalFinding: canonical },
                timestamp: Date.now(),
                isClassified: false
              });
            }
          }
          if (cspValue) {
            const hasUnsafeEval = /'unsafe-eval'/i.test(cspValue);
            const hasWildcardDefaultSrc = /(?:^|;)\s*default-src\s+[^;]*\*/i.test(cspValue);
            if (hasUnsafeEval || hasWildcardDefaultSrc) {
              const reasons = [];
              if (hasUnsafeEval) reasons.push("'unsafe-eval'");
              if (hasWildcardDefaultSrc) reasons.push("wildcard default-src *");
              const canonical = buildFinding({
                ruleId: "security-hygiene.weak-csp",
                rite: "security-hygiene",
                severity: "warning",
                confidence: "observed",
                title: `Weak Content-Security-Policy (${reasons.join(", ")})`,
                summary: "The Content-Security-Policy header uses overly permissive directives that weaken XSS protection.",
                evidence: [
                  {
                    kind: "header",
                    name: "content-security-policy",
                    value: sanitizeUntrusted(cspValue),
                    expected: "avoid 'unsafe-eval' and wildcard default-src *"
                  }
                ],
                investigate: [
                  "Remove 'unsafe-eval' and replace wildcard default-src * with explicit trusted origins or nonces."
                ]
              });
              findings.push({
                id: `${this.profileId}-weak-csp`,
                profileId: this.profileId,
                severity: "warning",
                category: "security",
                message: canonical.title,
                evidence: [...canonical.evidence],
                details: { canonicalFinding: canonical },
                timestamp: Date.now(),
                isClassified: false
              });
            }
          }
          const rawCookies = [];
          if (docResponse && typeof docResponse.headersArray === "function") {
            try {
              const headersList = await docResponse.headersArray();
              for (const h of headersList) {
                if (h.name.toLowerCase() === "set-cookie" && h.value) {
                  rawCookies.push(h.value);
                }
              }
            } catch {
            }
          }
          if (rawCookies.length === 0 && normalizedHeaders["set-cookie"]) {
            rawCookies.push(
              ...normalizedHeaders["set-cookie"].split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
            );
          }
          const insecureCookies = rawCookies.map((c) => analyzeSetCookieHeader(c, isHttps)).filter((res) => res !== null);
          if (insecureCookies.length > 0) {
            const cookieSummary = insecureCookies.map((c) => `${c.name} (missing: ${c.missingFlags.join(", ")})`).join("; ");
            const canonical = buildFinding({
              ruleId: "security-hygiene.insecure-cookie",
              rite: "security-hygiene",
              severity: "warning",
              confidence: "observed",
              title: `${insecureCookies.length} Set-Cookie header(s) missing security attributes`,
              summary: "Session or application cookies should include HttpOnly, SameSite, and (on HTTPS) Secure flags to prevent theft or CSRF.",
              evidence: insecureCookies.slice(0, 5).map((c) => ({
                kind: "header",
                name: "set-cookie",
                value: sanitizeUntrusted(`${c.name}: missing ${c.missingFlags.join(", ")}`),
                expected: isHttps ? "HttpOnly; SameSite; Secure" : "HttpOnly; SameSite"
              })),
              investigate: [`Add missing attributes on cookies: ${cookieSummary}`]
            });
            findings.push({
              id: `${this.profileId}-insecure-cookie`,
              profileId: this.profileId,
              severity: "warning",
              category: "security",
              message: canonical.title,
              evidence: [...canonical.evidence],
              details: { canonicalFinding: canonical },
              timestamp: Date.now(),
              isClassified: false
            });
          }
          if (typeof page.evaluate === "function") {
            try {
              const unsafeBlankLinks = await page.evaluate(() => {
                const links = Array.from(document.querySelectorAll('a[target="_blank"]'));
                const unsafe = [];
                for (const link of links) {
                  const rel = (link.getAttribute("rel") || "").toLowerCase().split(/\s+/);
                  if (!rel.includes("noopener") && !rel.includes("noreferrer")) {
                    unsafe.push(link.outerHTML.slice(0, 150));
                  }
                }
                return { total: links.length, unsafeCount: unsafe.length, sample: unsafe[0] || "" };
              });
              if (unsafeBlankLinks && unsafeBlankLinks.unsafeCount > 0) {
                const canonical = buildFinding({
                  ruleId: "security-hygiene.reverse-tabnabbing",
                  rite: "security-hygiene",
                  severity: "info",
                  confidence: "observed",
                  title: `${unsafeBlankLinks.unsafeCount} target="_blank" link(s) missing rel="noopener"`,
                  summary: 'External links using target="_blank" without rel="noopener" (or noreferrer) can expose window.opener in older browsers.',
                  where: { selector: 'a[target="_blank"]', url },
                  evidence: [
                    {
                      kind: "dom",
                      selector: 'a[target="_blank"]',
                      snippet: sanitizeUntrusted(
                        unsafeBlankLinks.sample || `${unsafeBlankLinks.unsafeCount} unsafe link(s)`
                      )
                    }
                  ],
                  investigate: ['Add rel="noopener noreferrer" to links opening a new tab.']
                });
                findings.push({
                  id: `${this.profileId}-reverse-tabnabbing`,
                  profileId: this.profileId,
                  severity: "info",
                  category: "security",
                  message: canonical.title,
                  evidence: [...canonical.evidence],
                  details: { canonicalFinding: canonical },
                  timestamp: Date.now(),
                  isClassified: false
                });
              }
            } catch {
            }
          }
          if (mixedContentUrls.length > 0) {
            const canonical = buildFinding({
              ruleId: "security-hygiene.mixed-content",
              rite: "security-hygiene",
              severity: "warning",
              confidence: "observed",
              title: "Mixed content detected: HTTP resources loaded on an HTTPS page",
              summary: "Loading HTTP resources on an HTTPS page exposes users to network interception and may trigger browser security warnings.",
              evidence: [
                {
                  kind: "header",
                  name: "mixed-content",
                  value: sanitizeUntrusted(`${mixedContentUrls.length} http:// resource(s) detected`),
                  expected: "all resources should use HTTPS"
                },
                ...mixedContentUrls.map((mcUrl) => ({
                  kind: "request",
                  url: mcUrl,
                  method: "GET",
                  failure: "mixed-content"
                }))
              ],
              investigate: [
                "Update all resource URLs to use HTTPS.",
                "Enable a Content-Security-Policy with upgrade-insecure-requests directive."
              ]
            });
            findings.push({
              id: `${this.profileId}-mixed-content`,
              profileId: this.profileId,
              severity: "warning",
              category: "security",
              message: canonical.title,
              evidence: [...canonical.evidence],
              details: { canonicalFinding: canonical },
              timestamp: Date.now(),
              isClassified: false
            });
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Security hygiene profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
            timestamp: Date.now(),
            isClassified: false
          });
        }
        const endTime = Date.now();
        const browserVersion = page.context().browser()?.version() ?? "unknown";
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: [],
          metadata: {
            browserEngine: "chromium",
            browserVersion: browserVersion ?? "unknown",
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/profiles/form-resilience.ts
function hasPaymentField(formHtml) {
  const autocompleteMatches = formHtml.match(/autocomplete=["']?([^"'\s>]+)/gi) ?? [];
  return autocompleteMatches.some((m) => {
    const val = m.replace(/autocomplete=["']?/i, "").replace(/["']/g, "").toLowerCase();
    return PAYMENT_AUTOCOMPLETE.has(val);
  });
}
var PAYMENT_AUTOCOMPLETE, FormResilienceProfile;
var init_form_resilience = __esm({
  "src/profiles/form-resilience.ts"() {
    "use strict";
    init_contracts();
    init_finding_utils();
    init_navigation();
    PAYMENT_AUTOCOMPLETE = /* @__PURE__ */ new Set(["payment", "cc-number", "cc-csc", "cc-exp", "cc-name"]);
    FormResilienceProfile = class {
      constructor(profileId, profileName) {
        this.profileId = profileId;
        this.profileName = profileName;
      }
      async execute(browser, url, profileContext, screenshotManager) {
        const startTime = Date.now();
        const findings = [];
        const viewport = profileContext?.viewport ?? {
          width: 1280,
          height: 800,
          deviceScaleFactor: 1,
          isMobile: false,
          hasTouch: false
        };
        let screenshotMeta = null;
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height }
        });
        await context.route("**/*", (route) => {
          if (route.request().method() !== "GET") {
            route.abort();
          } else {
            route.continue();
          }
        });
        const page = await context.newPage();
        try {
          await navigateResilient(page, url);
          const formData = await page.evaluate(() => {
            return Array.from(document.querySelectorAll("form")).map((form, idx) => {
              const sel = form.id ? `form#${form.id}` : `form:nth-of-type(${idx + 1})`;
              return { selector: sel, outerHtml: form.outerHTML.slice(0, 500) };
            });
          });
          if (formData.length === 0) {
            const endTime2 = Date.now();
            const browserVersion2 = browser.version();
            return {
              profileId: this.profileId,
              profileName: this.profileName,
              success: true,
              startTime,
              endTime: endTime2,
              duration: endTime2 - startTime,
              findings: [],
              screenshots: [],
              metadata: {
                browserEngine: "chromium",
                browserVersion: browserVersion2,
                nodeVersion: process.version
              }
            };
          }
          for (const { selector, outerHtml } of formData) {
            if (hasPaymentField(outerHtml)) continue;
            try {
              const formHandle = page.locator(selector).first();
              await formHandle.evaluate((form) => {
                if (form instanceof HTMLFormElement) {
                  const btn = form.querySelector(
                    'button[type="submit"], input[type="submit"]'
                  );
                  if (btn) {
                    btn.click();
                  } else {
                    form.requestSubmit();
                  }
                }
              });
              await page.waitForTimeout(500);
              const captureId = `form-resilience-${Date.now()}`;
              if (screenshotManager && !screenshotMeta) {
                try {
                  screenshotMeta = await screenshotManager.captureScreenshot(
                    page,
                    this.profileId,
                    url,
                    viewport,
                    { fullPage: false }
                  );
                } catch (screenshotErr) {
                  console.warn(`Could not capture screenshot for ${this.profileId}:`, screenshotErr);
                }
              } else {
                await page.screenshot({ fullPage: false }).catch(() => Buffer.alloc(0));
              }
              const validationResult = await page.evaluate((sel) => {
                const form = document.querySelector(sel);
                if (!form) return { invalidCount: 0, ariaInvalidCount: 0, visibleErrorText: "" };
                const invalidFields = form.querySelectorAll(":invalid");
                const ariaInvalidFields = form.querySelectorAll('[aria-invalid="true"]');
                const errorEls = form.querySelectorAll(
                  '[role="alert"],[aria-live],[class*="error"],[class*="invalid"],[class*="validation"]'
                );
                const errorText = Array.from(errorEls).map((el) => (el.textContent ?? "").trim()).filter(Boolean).join(" ").slice(0, 200);
                return {
                  invalidCount: invalidFields.length,
                  ariaInvalidCount: ariaInvalidFields.length,
                  visibleErrorText: errorText
                };
              }, selector);
              const hasValidation = validationResult.invalidCount > 0 || validationResult.ariaInvalidCount > 0 || validationResult.visibleErrorText.length > 0;
              if (!hasValidation) {
                const canonical = buildFinding({
                  ruleId: "form-resilience.no-validation",
                  rite: "form-resilience",
                  severity: "warning",
                  confidence: "heuristic",
                  title: `Form submits without showing validation feedback`,
                  summary: `Submitting an empty form (${selector}) produced no :invalid fields, no aria-invalid attributes, and no visible error messages. Users may not understand what went wrong.`,
                  where: { selector },
                  evidence: [
                    { kind: "screenshot", captureId },
                    {
                      kind: "dom",
                      selector,
                      snippet: sanitizeUntrusted(outerHtml)
                    }
                  ],
                  investigate: [
                    'Add HTML5 required attributes and/or aria-required="true" to mandatory fields.',
                    "Display visible error messages near each invalid field.",
                    'Use aria-invalid="true" and aria-describedby to associate errors with fields.'
                  ]
                });
                findings.push({
                  id: `${this.profileId}-no-validation-${findings.length}`,
                  profileId: this.profileId,
                  severity: "warning",
                  category: "forms",
                  message: canonical.title,
                  evidence: [...canonical.evidence],
                  details: { canonicalFinding: canonical, selector },
                  timestamp: Date.now(),
                  isClassified: false
                });
              } else {
                const canonical = buildFinding({
                  ruleId: "form-resilience.validation-works",
                  rite: "form-resilience",
                  severity: "info",
                  confidence: "heuristic",
                  title: `Form shows validation feedback on empty submit`,
                  summary: `Submitting an empty form (${selector}) triggered validation feedback: ${validationResult.invalidCount} invalid field(s), ${validationResult.ariaInvalidCount} aria-invalid field(s).`,
                  where: { selector },
                  evidence: [
                    { kind: "screenshot", captureId },
                    {
                      kind: "dom",
                      selector,
                      snippet: sanitizeUntrusted(
                        validationResult.visibleErrorText || outerHtml.slice(0, 200)
                      )
                    }
                  ],
                  investigate: []
                });
                findings.push({
                  id: `${this.profileId}-validation-works-${findings.length}`,
                  profileId: this.profileId,
                  severity: "info",
                  category: "forms",
                  message: canonical.title,
                  evidence: [...canonical.evidence],
                  details: {
                    canonicalFinding: canonical,
                    selector,
                    invalidFields: validationResult.invalidCount,
                    ariaInvalidFields: validationResult.ariaInvalidCount
                  },
                  timestamp: Date.now(),
                  isClassified: false
                });
              }
            } catch {
            }
          }
        } catch (error) {
          findings.push({
            id: `${this.profileId}-execution-error`,
            profileId: this.profileId,
            severity: "error",
            category: "execution",
            message: `Form resilience profile error: ${error instanceof Error ? error.message : String(error)}`,
            evidence: executionErrorEvidence(error instanceof Error ? error.message : String(error)),
            timestamp: Date.now(),
            isClassified: false
          });
        } finally {
          await context.close();
        }
        const endTime = Date.now();
        const browserVersion = browser.version();
        if (screenshotMeta) {
          for (const finding of findings) {
            if (!finding.details) finding.details = {};
            finding.details.screenshot = screenshotMeta.fileName;
          }
        }
        return {
          profileId: this.profileId,
          profileName: this.profileName,
          success: findings.filter((f) => f.severity === "error").length === 0,
          startTime,
          endTime,
          duration: endTime - startTime,
          findings,
          screenshots: screenshotMeta ? [screenshotMeta] : [],
          metadata: {
            browserEngine: "chromium",
            browserVersion,
            nodeVersion: process.version
          }
        };
      }
    };
  }
});

// src/engine.ts
var engine_exports = {};
__export(engine_exports, {
  HauntViewEngine: () => HauntViewEngine
});
import * as fs5 from "node:fs";
import * as path5 from "node:path";
import { chromium, webkit, firefox } from "playwright";
var BROWSER_BASED_PROFILES, VISUAL_DIFF_APPARITIONS, HauntViewEngine;
var init_engine = __esm({
  "src/engine.ts"() {
    "use strict";
    init_browser_launch();
    init_profile_manager();
    init_browser_pool();
    init_finding_classifier();
    init_screenshot_manager();
    init_visual_diff();
    init_suppression_engine();
    init_resilience_scorer();
    init_factory();
    init_concurrency_resolver();
    init_mobile();
    init_desktop();
    init_desktop_4k();
    init_console_errors();
    init_tablet();
    init_performance();
    init_accessibility_screenreader();
    init_accessibility_keyboard();
    init_accessibility_visual();
    init_accessibility_cognitive();
    init_i18n_rtl();
    init_i18n_cjk();
    init_i18n_mixed();
    init_browser_firefox();
    init_browser_edge();
    init_browser_legacy();
    init_browser_webkit();
    init_browser_mobile_safari();
    init_browser_dark_mode();
    init_browser_forced_colors();
    init_browser_zoom_reflow();
    init_browser_privacy_strict();
    init_browser_print();
    init_image_failure();
    init_font_failure();
    init_js_disabled();
    init_reduced_motion();
    init_offline();
    init_broken_links();
    init_network_resilience();
    init_security_hygiene();
    init_form_resilience();
    BROWSER_BASED_PROFILES = /* @__PURE__ */ new Set([
      "js-disabled",
      "reduced-motion",
      "offline",
      "network-resilience",
      "form-resilience",
      "browser-dark-mode",
      "browser-forced-colors",
      "browser-zoom-reflow",
      "browser-privacy-strict"
    ]);
    VISUAL_DIFF_APPARITIONS = /* @__PURE__ */ new Set([
      "image-failure",
      "font-failure",
      "js-disabled",
      "reduced-motion",
      "offline",
      "network-resilience",
      "browser-firefox",
      "browser-webkit",
      "browser-edge",
      "browser-dark-mode",
      "browser-forced-colors"
    ]);
    HauntViewEngine = class {
      constructor() {
        this.screenshotDir = ".hauntview/screenshots";
        this.browsers = /* @__PURE__ */ new Map();
        this.browserLaunchPromises = /* @__PURE__ */ new Map();
        this.profileManager = new ProfileManager();
        this.browserPool = new BrowserPool({
          maxBrowsers: 6,
          maxPagesPerBrowser: 10,
          idleTimeout: 3e4
        });
        this.classifier = new FindingClassifier();
        this.screenshotManager = new ScreenshotManager(this.screenshotDir);
      }
      /**
       * Thread-safe browser launcher/acquirer to avoid race conditions during concurrent runs
       */
      async getOrLaunchBrowser(browserType) {
        const existing = this.browsers.get(browserType);
        if (existing && existing.isConnected()) {
          return existing;
        }
        if (this.browserLaunchPromises.has(browserType)) {
          return this.browserLaunchPromises.get(browserType);
        }
        const launchPromise = (async () => {
          let launchedBrowser;
          if (browserType === "firefox") {
            try {
              launchedBrowser = await firefox.launch({ headless: true });
            } catch {
              const options = await getChromiumLaunchOptions();
              launchedBrowser = await chromium.launch({
                headless: true,
                executablePath: options.executablePath,
                args: options.args
              });
            }
          } else if (browserType === "webkit") {
            try {
              launchedBrowser = await webkit.launch({ headless: true });
            } catch {
              const options = await getChromiumLaunchOptions();
              launchedBrowser = await chromium.launch({
                headless: true,
                executablePath: options.executablePath,
                args: options.args
              });
            }
          } else if (browserType === "msedge") {
            try {
              launchedBrowser = await chromium.launch({
                channel: "msedge",
                headless: true
              });
            } catch {
              console.warn(
                "[engine] Microsoft Edge native channel not available. Falling back to Chromium for Edge profile."
              );
              const options = await getChromiumLaunchOptions();
              launchedBrowser = await chromium.launch({
                headless: true,
                executablePath: options.executablePath,
                args: options.args
              });
            }
          } else {
            const options = await getChromiumLaunchOptions();
            launchedBrowser = await chromium.launch({
              headless: true,
              executablePath: options.executablePath,
              args: options.args
            });
          }
          this.browsers.set(browserType, launchedBrowser);
          this.browserPool.registerBrowser(browserType, launchedBrowser);
          return launchedBrowser;
        })().finally(() => {
          this.browserLaunchPromises.delete(browserType);
        });
        this.browserLaunchPromises.set(browserType, launchPromise);
        return launchPromise;
      }
      /**
       * Initialize the engine
       */
      async initialize() {
        await this.screenshotManager.initialize();
      }
      /**
       * Execute test suite
       */
      async executeTests(options) {
        const reportId = `hauntview-${Date.now()}`;
        const startTime = Date.now();
        await this.screenshotManager.initialize();
        const executionOrder = this.profileManager.resolveProfileIds(options.profiles);
        const resolved = resolveConcurrency(options);
        if (resolved.downgradedDueToHosted) {
          console.warn(
            "[engine] Hosted environment detected (Render / HAUNT_HOSTED); concurrency was requested but downgraded to sequential to protect host resources."
          );
        }
        const profileResults = [];
        const totalProfiles = executionOrder.length;
        let completedProfiles = 0;
        if (!resolved.concurrency || resolved.concurrencyAmount <= 1) {
          for (const profile of executionOrder) {
            if (options.signal?.aborted) {
              break;
            }
            options.onProgress?.({
              completed: completedProfiles,
              total: totalProfiles,
              profileId: profile.id,
              profileName: profile.name,
              status: "start"
            });
            try {
              const context = this.profileManager.createExecutionContext(profile.id);
              if (!context) continue;
              const result = await this.executeProfileWithGuards(profile.id, options.url, context, {
                timeoutMs: options.timeout ?? profile.timeout ?? 3e4,
                retries: options.retries ?? 0,
                retryDelayMs: options.retryDelayMs ?? 250,
                signal: options.signal
              });
              profileResults.push(result);
              for (const finding of result.findings) {
                const classified = await this.classifier.classify(finding);
                finding.canonicalHash = classified.canonical.canonicalHash;
                finding.isClassified = true;
              }
              this.profileManager.recordExecution(profile.id, result.duration);
              completedProfiles++;
              options.onProgress?.({
                completed: completedProfiles,
                total: totalProfiles,
                profileId: profile.id,
                profileName: profile.name,
                durationMs: result.duration,
                status: result.success ? "done" : "fail",
                findingsCount: result.findings.length
              });
            } catch (error) {
              console.error(`Error executing profile ${profile.id}:`, error);
              completedProfiles++;
              options.onProgress?.({
                completed: completedProfiles,
                total: totalProfiles,
                profileId: profile.id,
                profileName: profile.name,
                durationMs: 0,
                status: "fail",
                findingsCount: 0,
                error: error instanceof Error ? error.message : String(error)
              });
              profileResults.push(this.buildFailedProfileResult(profile.id, profile.name, error));
            }
          }
        } else {
          const tasks = executionOrder.map((profile) => async () => {
            if (options.signal?.aborted) {
              const abortErr = new Error("Execution aborted");
              abortErr.name = "AbortError";
              throw abortErr;
            }
            options.onProgress?.({
              completed: completedProfiles,
              total: totalProfiles,
              profileId: profile.id,
              profileName: profile.name,
              status: "start"
            });
            const context = this.profileManager.createExecutionContext(profile.id);
            if (!context) return null;
            const result = await this.executeProfileWithGuards(profile.id, options.url, context, {
              timeoutMs: options.timeout ?? profile.timeout ?? 3e4,
              retries: options.retries ?? 0,
              retryDelayMs: options.retryDelayMs ?? 250,
              signal: options.signal
            });
            for (const finding of result.findings) {
              const classified = await this.classifier.classify(finding);
              finding.canonicalHash = classified.canonical.canonicalHash;
              finding.isClassified = true;
            }
            this.profileManager.recordExecution(profile.id, result.duration);
            completedProfiles++;
            options.onProgress?.({
              completed: completedProfiles,
              total: totalProfiles,
              profileId: profile.id,
              profileName: profile.name,
              durationMs: result.duration,
              status: result.success ? "done" : "fail",
              findingsCount: result.findings.length
            });
            return result;
          });
          const rawResults = await executeWithConcurrency(tasks, resolved.concurrencyAmount, {
            onFailure: (index, error) => {
              const profile = executionOrder[index];
              console.error(`Error executing profile ${profile.id}:`, error);
              completedProfiles++;
              options.onProgress?.({
                completed: completedProfiles,
                total: totalProfiles,
                profileId: profile.id,
                profileName: profile.name,
                durationMs: 0,
                status: "fail",
                findingsCount: 0,
                error: error instanceof Error ? error.message : String(error)
              });
              return this.buildFailedProfileResult(profile.id, profile.name, error);
            }
          });
          for (const res of rawResults) {
            if (res) {
              profileResults.push(res);
            }
          }
        }
        if (options.computeVisualDiffs !== false) {
          await this.attachVisualDiffs(profileResults);
        }
        const endTime = Date.now();
        const testReport = this.aggregateResults(
          reportId,
          options.url,
          startTime,
          endTime,
          profileResults,
          options.suppressions
        );
        return testReport;
      }
      buildFailedProfileResult(profileId, profileName, error) {
        const now = Date.now();
        return {
          profileId,
          profileName,
          success: false,
          startTime: now,
          endTime: now,
          duration: 0,
          findings: [],
          screenshots: [],
          error: {
            message: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : void 0
          },
          metadata: {
            browserEngine: "playwright",
            browserVersion: "unknown",
            nodeVersion: process.version
          }
        };
      }
      async runWithTimeoutAndAbort(profileId, url, context, timeoutMs, signal) {
        if (signal?.aborted) {
          const abortErr = new Error("Execution aborted");
          abortErr.name = "AbortError";
          throw abortErr;
        }
        let timeoutHandle;
        let onAbort;
        const guards = [
          new Promise((_, reject) => {
            timeoutHandle = setTimeout(() => {
              reject(new Error(`Profile ${profileId} timed out after ${timeoutMs}ms`));
            }, timeoutMs);
          })
        ];
        if (signal) {
          guards.push(
            new Promise((_, reject) => {
              onAbort = () => {
                const abortErr = new Error("Execution aborted");
                abortErr.name = "AbortError";
                reject(abortErr);
              };
              signal.addEventListener("abort", onAbort, { once: true });
            })
          );
        }
        try {
          return await Promise.race([this.executeProfile(profileId, url, context), ...guards]);
        } finally {
          if (timeoutHandle !== void 0) {
            clearTimeout(timeoutHandle);
          }
          if (signal && onAbort) {
            signal.removeEventListener("abort", onAbort);
          }
        }
      }
      async waitRetryDelay(ms, signal) {
        if (ms <= 0) return;
        if (signal?.aborted) {
          const abortErr = new Error("Execution aborted");
          abortErr.name = "AbortError";
          throw abortErr;
        }
        await new Promise((resolve8, reject) => {
          const cleanup = () => {
            clearTimeout(timer);
            signal?.removeEventListener("abort", onAbort);
          };
          const onAbort = () => {
            cleanup();
            const abortErr = new Error("Execution aborted");
            abortErr.name = "AbortError";
            reject(abortErr);
          };
          const timer = setTimeout(() => {
            cleanup();
            resolve8();
          }, ms);
          signal?.addEventListener("abort", onAbort, { once: true });
        });
      }
      async executeProfileWithGuards(profileId, url, context, guardOptions) {
        const maxRetries = Math.max(0, guardOptions.retries ?? 0);
        const timeoutMs = Math.max(1, guardOptions.timeoutMs ?? 3e4);
        const retryDelayMs = guardOptions.retryDelayMs ?? 250;
        let lastError;
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
          if (guardOptions.signal?.aborted) {
            const abortErr = new Error("Execution aborted");
            abortErr.name = "AbortError";
            throw abortErr;
          }
          try {
            return await this.runWithTimeoutAndAbort(
              profileId,
              url,
              context,
              timeoutMs,
              guardOptions.signal
            );
          } catch (error) {
            lastError = error;
            if (guardOptions.signal?.aborted || error instanceof Error && error.name === "AbortError") {
              throw error;
            }
            if (attempt < maxRetries) {
              await this.waitRetryDelay(retryDelayMs, guardOptions.signal);
            }
          }
        }
        throw lastError;
      }
      /**
       * Execute a single profile
       */
      async executeProfile(profileId, url, context) {
        let browserType = "chromium";
        if (profileId === "browser-webkit" || profileId === "browser-mobile-safari") {
          browserType = "webkit";
        } else if (profileId === "browser-firefox") {
          browserType = "firefox";
        } else if (profileId === "browser-edge") {
          browserType = "msedge";
        }
        const browser = await this.getOrLaunchBrowser(browserType);
        if (BROWSER_BASED_PROFILES.has(profileId)) {
          if (profileId === "js-disabled") {
            return new JsDisabledProfile(profileId, "JS Disabled").execute(
              browser,
              url,
              context,
              this.screenshotManager
            );
          }
          if (profileId === "reduced-motion") {
            return new ReducedMotionProfile(profileId, "Reduced Motion").execute(
              browser,
              url,
              context,
              this.screenshotManager
            );
          }
          if (profileId === "offline") {
            return new OfflineProfile(profileId, "Offline").execute(
              browser,
              url,
              context,
              this.screenshotManager
            );
          }
          if (profileId === "network-resilience") {
            return new NetworkResilienceProfile(profileId, "Network Resilience").execute(
              browser,
              url,
              context,
              this.screenshotManager
            );
          }
          if (profileId === "browser-dark-mode") {
            return new BrowserDarkModeProfile(profileId, "Browser - Dark Mode").execute(
              browser,
              url,
              context,
              this.screenshotManager
            );
          }
          if (profileId === "browser-forced-colors") {
            return new BrowserForcedColorsProfile(profileId, "Browser - Forced Colors").execute(
              browser,
              url,
              context,
              this.screenshotManager
            );
          }
          if (profileId === "browser-zoom-reflow") {
            return new BrowserZoomReflowProfile(profileId, "Browser - 200% Zoom & Reflow").execute(
              browser,
              url,
              context,
              this.screenshotManager
            );
          }
          if (profileId === "browser-privacy-strict") {
            return new BrowserPrivacyStrictProfile(profileId, "Browser - Strict Privacy").execute(
              browser,
              url,
              context,
              this.screenshotManager
            );
          }
          return new FormResilienceProfile(profileId, "Form Resilience").execute(
            browser,
            url,
            context,
            this.screenshotManager
          );
        }
        const page = await this.browserPool.acquirePage(browserType, context, browser);
        try {
          let profile;
          if (profileId === "mobile-iphone15" || profileId === "mobile-android" || profileId === "mobile") {
            profile = new MobileProfile(profileId, "Mobile");
          } else if (profileId === "tablet-ipad" || profileId === "tablet") {
            profile = new TabletProfile(profileId, "Tablet");
          } else if (profileId === "desktop-4k") {
            profile = new Desktop4KProfile(profileId, "Desktop - 4K");
          } else if (profileId === "desktop-1080p" || profileId === "desktop") {
            profile = new DesktopProfile(profileId, "Desktop");
          } else if (profileId === "console-errors") {
            profile = new ConsoleErrorsProfile(profileId, "Console Errors");
          } else if (profileId === "performance") {
            profile = new PerformanceProfile(profileId, "Performance");
          } else if (profileId === "a11y-screenreader") {
            profile = new AccessibilityScreenReaderProfile(profileId, "Accessibility - Screen Reader");
          } else if (profileId === "a11y-keyboard") {
            profile = new AccessibilityKeyboardProfile(profileId, "Accessibility - Keyboard");
          } else if (profileId === "a11y-visual") {
            profile = new AccessibilityVisualProfile(profileId, "Accessibility - Visual");
          } else if (profileId === "a11y-cognitive") {
            profile = new AccessibilityCognitiveProfile(profileId, "Accessibility - Cognitive");
          } else if (profileId === "i18n-rtl") {
            profile = new I18nRTLProfile(profileId, "I18N - RTL (Arabic)");
          } else if (profileId === "i18n-cjk") {
            profile = new I18nCJKProfile(profileId, "I18N - CJK (Japanese)");
          } else if (profileId === "i18n-mixed") {
            profile = new I18nMixedProfile(profileId, "I18N - Mixed Scripts");
          } else if (profileId === "browser-firefox") {
            profile = new BrowserFirefoxProfile(profileId, "Browser - Firefox");
          } else if (profileId === "browser-edge") {
            profile = new BrowserEdgeProfile(profileId, "Browser - Edge");
          } else if (profileId === "browser-legacy") {
            profile = new BrowserLegacyProfile(profileId, "Browser - Legacy");
          } else if (profileId === "browser-webkit") {
            profile = new BrowserWebKitProfile(profileId, "Browser - WebKit");
          } else if (profileId === "browser-mobile-safari") {
            profile = new BrowserMobileSafariProfile(profileId, "Browser - Mobile Safari");
          } else if (profileId === "browser-print") {
            profile = new BrowserPrintProfile(profileId, "Browser - Print Media");
          } else if (profileId.startsWith("browser-")) {
            profile = new ConsoleErrorsProfile(profileId, `Browser - ${profileId}`);
          } else if (profileId === "image-failure") {
            profile = new ImageFailureProfile(profileId, "Image Failure");
          } else if (profileId === "font-failure") {
            profile = new FontFailureProfile(profileId, "Font Failure");
          } else if (profileId === "broken-links") {
            profile = new BrokenLinksProfile(profileId, "Broken Links");
          } else if (profileId === "security-hygiene") {
            profile = new SecurityHygieneProfile(profileId, "Security Hygiene");
          } else {
            profile = new ConsoleErrorsProfile(profileId, profileId);
          }
          const result = await profile.execute(page, url, context);
          try {
            const screenshotMeta = await this.screenshotManager.captureScreenshot(
              page,
              profileId,
              url,
              context.viewport,
              { fullPage: false }
            );
            result.screenshots = [screenshotMeta];
            for (const finding of result.findings) {
              if (!finding.details) finding.details = {};
              finding.details.screenshot = screenshotMeta.fileName;
              if (!Array.isArray(finding.evidence)) {
                finding.evidence = [];
              }
              finding.evidence.push({ kind: "screenshot", captureId: screenshotMeta.fileName });
              const canonical = finding.details.canonicalFinding;
              if (canonical && Array.isArray(canonical.evidence)) {
                canonical.evidence.push({
                  kind: "screenshot",
                  captureId: screenshotMeta.fileName
                });
              }
            }
          } catch (screenshotErr) {
            console.warn(`Could not capture screenshot for profile ${profileId}:`, screenshotErr);
          }
          return result;
        } finally {
          this.browserPool.releasePage(page);
        }
      }
      /**
       * Compute baseline-vs-apparition pixel diffs when both baseline and apparition PNG plates exist on disk.
       */
      async attachVisualDiffs(profileResults) {
        const baselineResult = profileResults.find(
          (r) => (r.profileId === "desktop" || r.profileId === "desktop-1080p") && r.screenshots.length > 0 && Boolean(r.screenshots[0]?.fileName)
        );
        const baselineFileName = baselineResult?.screenshots[0]?.fileName;
        if (!baselineFileName) return;
        const baseDir = path5.resolve(this.screenshotDir);
        const baselinePath = path5.resolve(baseDir, baselineFileName);
        if (!baselinePath.startsWith(`${baseDir}${path5.sep}`) || !fs5.existsSync(baselinePath)) {
          return;
        }
        const diffsDir = path5.join(baseDir, "diffs");
        for (const result of profileResults) {
          if (!VISUAL_DIFF_APPARITIONS.has(result.profileId)) continue;
          const appFileName = result.screenshots[0]?.fileName;
          if (!appFileName) continue;
          const apparitionPath = path5.resolve(baseDir, appFileName);
          if (!apparitionPath.startsWith(`${baseDir}${path5.sep}`) || !fs5.existsSync(apparitionPath)) {
            continue;
          }
          try {
            await fs5.promises.mkdir(diffsDir, { recursive: true });
            const outputPath = path5.join(diffsDir, `${result.profileId}-vs-baseline-${Date.now()}.png`);
            result.visualDiff = await computeDiff(baselinePath, apparitionPath, outputPath);
          } catch (err) {
            console.warn(`Could not compute visual diff for ${result.profileId}:`, err);
          }
        }
      }
      /**
       * Aggregate profile results into test report
       */
      aggregateResults(reportId, url, startTime, endTime, profileResults, suppressions) {
        const allFindings = profileResults.flatMap((r) => r.findings);
        const deduplicatedFindings = this.classifier.deduplicateFindings(allFindings);
        let activeFindings = deduplicatedFindings;
        let suppressedCount = 0;
        if (suppressions && suppressions.length > 0) {
          const suppressionResult = applySuppressions(deduplicatedFindings, suppressions);
          activeFindings = suppressionResult.active;
          suppressedCount = suppressionResult.suppressed.length;
        }
        const findingsBySeverity = {
          error: activeFindings.filter((f) => f.severity === "error").length,
          warning: activeFindings.filter((f) => f.severity === "warning").length,
          info: activeFindings.filter((f) => f.severity === "info").length
        };
        const findingsByCategory = /* @__PURE__ */ new Map();
        for (const finding of activeFindings) {
          const category = finding.category || "uncategorized";
          findingsByCategory.set(category, (findingsByCategory.get(category) || 0) + 1);
        }
        const resilience = calculateResilienceScore(profileResults, activeFindings);
        return {
          id: reportId,
          url,
          startTime,
          endTime,
          duration: endTime - startTime,
          profileResults,
          summary: {
            totalProfiles: profileResults.length,
            successfulProfiles: profileResults.filter((r) => r.success).length,
            failedProfiles: profileResults.filter((r) => !r.success).length,
            totalFindings: activeFindings.length,
            findingsBySeverity,
            findingsByCategory: Object.fromEntries(findingsByCategory),
            canonicalizedFindings: activeFindings.filter((f) => f.canonicalHash).length,
            resilienceScore: resilience.score,
            grade: resilience.grade,
            categoryScores: resilience.categoryScores,
            suppressedFindings: suppressedCount
          }
        };
      }
      /**
       * Clean up resources
       */
      async cleanup() {
        await this.browserPool.closeAll();
        for (const browser of this.browsers.values()) {
          await browser.close();
        }
        this.browsers.clear();
      }
      /**
       * Generate report from test results
       */
      async generateReport(report, options) {
        const generator = ReportFactory.createGenerator(options.format);
        return generator.generate(report, {
          format: options.format,
          includeScreenshots: options.includeScreenshots ?? true
        });
      }
      /**
       * Get engine statistics
       */
      getStats() {
        return {
          browserPool: this.browserPool.getStats(),
          classifier: this.classifier.getStats(),
          screenshots: this.screenshotManager.getStats(),
          profiles: this.profileManager.getProfileCount()
        };
      }
    };
  }
});

// src/cli/index.ts
init_version();
import { Command } from "commander";

// src/cli/runner.ts
init_engine();
init_factory();
init_url_safety();
import * as fs11 from "fs";
import * as path11 from "path";
import { checkbox } from "@inquirer/prompts";

// src/lib/server/database.ts
import Database from "better-sqlite3";
import fs6 from "fs";
import path6 from "path";
var dbInstance = null;
function ensureColumn(db, tableName, columnName, definition) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!cols.some((c) => c.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
  }
}
function getDatabasePath() {
  if (process.env.HAUNT_DB_PATH) {
    const custom = path6.resolve(process.env.HAUNT_DB_PATH);
    const parent = path6.dirname(custom);
    if (!fs6.existsSync(parent)) {
      fs6.mkdirSync(parent, { recursive: true });
    }
    return custom;
  }
  const dataDir = process.env.HAUNT_DATA_DIR ? path6.resolve(process.env.HAUNT_DATA_DIR) : path6.join(process.cwd(), ".hauntview", "data");
  if (!fs6.existsSync(dataDir)) {
    fs6.mkdirSync(dataDir, { recursive: true });
  }
  return path6.join(dataDir, "hauntview.db");
}
function initDatabase(dbPath) {
  if (dbInstance && !dbPath) {
    return dbInstance;
  }
  const resolvedPath = dbPath || getDatabasePath();
  const parentDir = path6.dirname(resolvedPath);
  if (!fs6.existsSync(parentDir)) {
    fs6.mkdirSync(parentDir, { recursive: true });
  }
  const db = new Database(resolvedPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS runs (
      id TEXT PRIMARY KEY,
      target_url TEXT NOT NULL,
      status TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      completed_at INTEGER,
      duration_ms INTEGER,
      selected_profiles TEXT NOT NULL,
      total_findings INTEGER NOT NULL DEFAULT 0,
      error_count INTEGER NOT NULL DEFAULT 0,
      warning_count INTEGER NOT NULL DEFAULT 0,
      info_count INTEGER NOT NULL DEFAULT 0,
      html_report_path TEXT,
      markdown_report_path TEXT,
      health_score REAL,
      grade TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS findings (
      id TEXT PRIMARY KEY,
      run_id TEXT NOT NULL,
      profile_id TEXT NOT NULL,
      severity TEXT NOT NULL,
      category TEXT NOT NULL,
      message TEXT NOT NULL,
      location TEXT,
      evidence TEXT,
      canonical_hash TEXT,
      timestamp INTEGER NOT NULL,
      FOREIGN KEY (run_id) REFERENCES runs(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS screenshots (
      id TEXT PRIMARY KEY,
      run_id TEXT NOT NULL,
      profile_id TEXT NOT NULL,
      file_name TEXT NOT NULL,
      hash TEXT NOT NULL,
      viewport_width INTEGER NOT NULL,
      viewport_height INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (run_id) REFERENCES runs(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_findings_run_id ON findings(run_id);
    CREATE INDEX IF NOT EXISTS idx_screenshots_run_id ON screenshots(run_id);
    CREATE INDEX IF NOT EXISTS idx_runs_created_at ON runs(created_at DESC);
  `);
  ensureColumn(db, "runs", "health_score", "REAL");
  ensureColumn(db, "runs", "grade", "TEXT");
  ensureColumn(db, "findings", "canonical_hash", "TEXT");
  if (!dbPath) {
    dbInstance = db;
  }
  return db;
}
function saveTestReportToDb(report, paths, db) {
  const database = db || initDatabase();
  const insertRun = database.prepare(`
    INSERT OR REPLACE INTO runs (
      id, target_url, status, started_at, completed_at, duration_ms,
      selected_profiles, total_findings, error_count, warning_count, info_count,
      html_report_path, markdown_report_path, health_score, grade
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?
    )
  `);
  const selectedProfiles = report.profileResults.map((r) => r.profileId);
  const status = report.summary.failedProfiles > 0 ? "completed_with_findings" : "completed";
  const transaction = database.transaction(() => {
    insertRun.run(
      report.id,
      report.url,
      status,
      report.startTime,
      report.endTime,
      report.duration,
      JSON.stringify(selectedProfiles),
      report.summary.totalFindings,
      report.summary.findingsBySeverity.error,
      report.summary.findingsBySeverity.warning,
      report.summary.findingsBySeverity.info,
      paths?.html || null,
      paths?.markdown || null,
      report.summary.resilienceScore ?? null,
      report.summary.grade ?? null
    );
    const insertFinding = database.prepare(`
      INSERT OR REPLACE INTO findings (
        id, run_id, profile_id, severity, category, message, location, evidence, canonical_hash, timestamp
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertScreenshot = database.prepare(`
      INSERT OR REPLACE INTO screenshots (
        id, run_id, profile_id, file_name, hash, viewport_width, viewport_height, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const profileResult of report.profileResults) {
      if (profileResult.screenshots) {
        for (const s of profileResult.screenshots) {
          insertScreenshot.run(
            `${report.id}-${s.fileName}`,
            report.id,
            s.profileId,
            s.fileName,
            s.hash,
            s.viewport.width,
            s.viewport.height,
            s.timestamp
          );
        }
      }
      for (const finding of profileResult.findings) {
        insertFinding.run(
          finding.id,
          report.id,
          finding.profileId,
          finding.severity,
          finding.category,
          finding.message,
          finding.location ? JSON.stringify(finding.location) : null,
          JSON.stringify({ details: finding.details ?? null, evidence: finding.evidence }),
          finding.canonicalHash ?? null,
          finding.timestamp
        );
      }
    }
  });
  transaction();
}

// src/cli/runner.ts
init_concurrency_resolver();

// src/core/system-capability.ts
import * as os2 from "os";
function getLiveSystemSpecs() {
  let logicalCores = 1;
  try {
    if (typeof os2.availableParallelism === "function") {
      logicalCores = os2.availableParallelism();
    } else {
      logicalCores = os2.cpus().length || 1;
    }
  } catch {
    logicalCores = 1;
  }
  let cpuModel = "Generic CPU";
  try {
    const cpus2 = os2.cpus();
    if (cpus2 && cpus2.length > 0 && cpus2[0].model) {
      cpuModel = cpus2[0].model.trim();
    }
  } catch {
  }
  return {
    logicalCores,
    cpuModel,
    totalMemoryBytes: os2.totalmem(),
    freeMemoryBytes: os2.freemem()
  };
}
function evaluateSystemCapability(customSpecs) {
  const specs = customSpecs ?? getLiveSystemSpecs();
  const totalMemoryGb = specs.totalMemoryBytes / (1024 * 1024 * 1024);
  const cpuBound = Math.max(1, Math.floor(specs.logicalCores / 2));
  const ramBound = Math.max(1, Math.floor(totalMemoryGb / 2));
  const isConstrained = specs.logicalCores < 2 || totalMemoryGb < 3.5;
  let recommendedMax;
  let constraintReason;
  if (isConstrained) {
    recommendedMax = 1;
    constraintReason = `Your system has limited hardware resources (${specs.logicalCores} cores, ${totalMemoryGb.toFixed(1)} GB RAM). Concurrency is not recommended and is capped at 1.`;
  } else {
    recommendedMax = Math.max(1, Math.min(cpuBound, ramBound));
  }
  const defaultSuggested = Math.min(2, recommendedMax);
  return {
    cpuBound,
    ramBound,
    recommendedMax,
    defaultSuggested,
    isConstrained,
    constraintReason,
    specs
  };
}
function validateConcurrencyAmount(requested, recommendation) {
  const { recommendedMax, specs } = recommendation;
  const totalMemoryGb = specs.totalMemoryBytes / (1024 * 1024 * 1024);
  if (requested < 1) {
    return {
      valid: false,
      clampedValue: 1,
      errorMessage: "Concurrency amount must be at least 1."
    };
  }
  if (requested > recommendedMax) {
    const errorMessage = `Your ${specs.cpuModel} (${specs.logicalCores} cores/threads, ${totalMemoryGb.toFixed(1)} GB RAM) supports at most ${recommendedMax} concurrent rites; ${requested} would likely freeze the machine.`;
    return {
      valid: false,
      clampedValue: recommendedMax,
      errorMessage
    };
  }
  return {
    valid: true,
    clampedValue: requested
  };
}
function clampConcurrencyAmount(requested, recommendation) {
  const { recommendedMax, specs } = recommendation;
  if (requested > recommendedMax) {
    const totalMemoryGb = specs.totalMemoryBytes / (1024 * 1024 * 1024);
    const warning = `[haunt] Configured concurrency amount (${requested}) exceeds machine recommended limit (${recommendedMax}) for ${specs.cpuModel} (${totalMemoryGb.toFixed(1)} GB RAM). Clamping to ${recommendedMax}.`;
    return {
      effectiveAmount: recommendedMax,
      wasClamped: true,
      warning
    };
  }
  return {
    effectiveAmount: Math.max(1, requested),
    wasClamped: false
  };
}

// src/core/platform.ts
import * as os3 from "os";
import * as path7 from "path";
import * as fs7 from "fs";
function getPlatformInfo() {
  const p = process.platform;
  const isWindows = p === "win32";
  const isMacOS = p === "darwin";
  const isLinux = p === "linux";
  const isUnix = !isWindows;
  let isWSL = false;
  if (isLinux) {
    if (process.env.WSL_DISTRO_NAME || process.env.WSL_INTEROP) {
      isWSL = true;
    } else {
      try {
        const procVersion = fs7.readFileSync("/proc/version", "utf8");
        if (/microsoft|wsl/i.test(procVersion)) {
          isWSL = true;
        }
      } catch {
      }
    }
  }
  let osName = os3.type();
  if (isWindows) {
    const rel = os3.release();
    const build = parseInt(rel.split(".")[2] || "0", 10);
    osName = build >= 22e3 ? "Windows 11" : "Windows 10 / Server";
  } else if (isMacOS) {
    osName = "macOS";
  } else if (isLinux) {
    osName = isWSL ? "Linux (WSL)" : "Linux";
  }
  return {
    platform: p,
    arch: os3.arch(),
    isWindows,
    isMacOS,
    isLinux,
    isUnix,
    isWSL,
    release: os3.release(),
    osName
  };
}
function getPlatformConfigDir() {
  if (process.env.HAUNT_CONFIG_DIR) {
    return path7.resolve(process.env.HAUNT_CONFIG_DIR);
  }
  const { isWindows, isMacOS } = getPlatformInfo();
  const home = os3.homedir();
  if (isWindows) {
    const appData = process.env.APPDATA || (process.env.USERPROFILE ? path7.join(process.env.USERPROFILE, "AppData", "Roaming") : path7.join(home, "AppData", "Roaming"));
    return path7.join(appData, "hauntview");
  }
  if (isMacOS) {
    return path7.join(home, "Library", "Preferences", "hauntview");
  }
  const xdgConfig = process.env.XDG_CONFIG_HOME || path7.join(home, ".config");
  return path7.join(xdgConfig, "hauntview");
}
function expandEnvironmentPath(rawPath, baseDir = process.cwd()) {
  if (!rawPath || !rawPath.trim()) {
    return path7.normalize(baseDir);
  }
  let expanded = rawPath.trim();
  expanded = expanded.replace(/%([^%]+)%/g, (_, varName) => {
    return process.env[varName] !== void 0 ? process.env[varName] : `%${varName}%`;
  });
  expanded = expanded.replace(/\$([A-Za-z0-9_]+)/g, (_, varName) => {
    return process.env[varName] !== void 0 ? process.env[varName] : `$${varName}`;
  });
  const home = os3.homedir();
  if (expanded === "~" || expanded === "~/" || expanded === "~\\") {
    expanded = home;
  } else if (expanded.startsWith("~/") || expanded.startsWith("~\\")) {
    expanded = path7.join(home, expanded.slice(2));
  } else if (expanded === ".") {
    expanded = baseDir;
  } else {
    expanded = path7.resolve(baseDir, expanded);
  }
  return path7.normalize(expanded);
}
function probeDirectoryWritability(dirPath) {
  const probeFile = path7.join(
    dirPath,
    `.hauntview-probe-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.tmp`
  );
  try {
    fs7.writeFileSync(probeFile, "ok", "utf8");
    fs7.unlinkSync(probeFile);
    return { writable: true };
  } catch (err) {
    return {
      writable: false,
      error: err.message
    };
  }
}
function getTerminalCapabilities() {
  const { isWindows } = getPlatformInfo();
  const isWindowsTerminal = Boolean(process.env.WT_SESSION);
  let shellName = "unknown";
  if (isWindows) {
    if (process.env.PSModulePath) {
      shellName = "PowerShell";
    } else if (process.env.COMSPEC && /cmd\.exe/i.test(process.env.COMSPEC)) {
      shellName = "Command Prompt (cmd.exe)";
    } else {
      shellName = "Windows Console";
    }
  } else {
    shellName = process.env.SHELL ? path7.basename(process.env.SHELL) : "sh";
  }
  let supportsUnicode = false;
  if (isWindows) {
    supportsUnicode = Boolean(
      isWindowsTerminal || process.env.TERMINAL_EMULATOR || process.env.TERM_PROGRAM === "vscode" || process.env.TERM === "xterm-256color" || process.env.TERM === "alacritty" || process.env.ConEmuPID
    );
  } else {
    supportsUnicode = process.env.TERM !== "linux";
  }
  const supportsColor = Boolean(
    process.stdout.isTTY && (process.env.COLORTERM || process.env.TERM || isWindowsTerminal || process.env.TERM_PROGRAM === "vscode")
  );
  return {
    supportsUnicode,
    supportsColor,
    shellName,
    isWindowsTerminal
  };
}
function getAdaptiveGlyphs() {
  const { supportsUnicode } = getTerminalCapabilities();
  if (supportsUnicode) {
    return {
      ghost: "\u{1F47B}",
      tick: "\u2713",
      cross: "\u2717",
      wait: "\u23F3",
      bullet: "\u2022",
      arrow: "\u276F",
      warn: "\u26A0\uFE0F"
    };
  }
  return {
    ghost: "[HauntView]",
    tick: "[OK]",
    cross: "[ERR]",
    wait: "[*]",
    bullet: "-",
    arrow: ">",
    warn: "[!]"
  };
}
function detectEdgeBrowser() {
  const { isWindows, isMacOS, isLinux } = getPlatformInfo();
  if (isWindows) {
    const candidates = [
      process.env["ProgramFiles(x86)"] ? path7.join(
        process.env["ProgramFiles(x86)"],
        "Microsoft",
        "Edge",
        "Application",
        "msedge.exe"
      ) : null,
      process.env.ProgramFiles ? path7.join(process.env.ProgramFiles, "Microsoft", "Edge", "Application", "msedge.exe") : null,
      process.env.LOCALAPPDATA ? path7.join(process.env.LOCALAPPDATA, "Microsoft", "Edge", "Application", "msedge.exe") : null,
      "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
      "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe"
    ].filter(Boolean);
    for (const candidate of candidates) {
      if (fs7.existsSync(candidate)) {
        return {
          installed: true,
          executablePath: candidate,
          isNativeToPlatform: true
        };
      }
    }
    return {
      installed: false,
      isNativeToPlatform: true
    };
  }
  if (isMacOS) {
    const macPath = "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge";
    if (fs7.existsSync(macPath)) {
      return {
        installed: true,
        executablePath: macPath,
        isNativeToPlatform: false
      };
    }
    return { installed: false, isNativeToPlatform: false };
  }
  if (isLinux) {
    const linuxCandidates = [
      "/opt/microsoft/msedge/msedge",
      "/usr/bin/microsoft-edge",
      "/usr/bin/microsoft-edge-stable"
    ];
    for (const p of linuxCandidates) {
      if (fs7.existsSync(p)) {
        return {
          installed: true,
          executablePath: p,
          isNativeToPlatform: false
        };
      }
    }
    return { installed: false, isNativeToPlatform: false };
  }
  return { installed: false, isNativeToPlatform: false };
}
function getNpxCommand(args) {
  const { isWindows } = getPlatformInfo();
  if (isWindows) {
    return {
      command: `npx.cmd ${args}`,
      options: { shell: process.env.ComSpec || "cmd.exe" }
    };
  }
  return {
    command: `npx ${args}`,
    options: { shell: process.env.SHELL || "/bin/sh" }
  };
}
function getPlatformTroubleshootingAdvice() {
  const { isWindows, isMacOS, isLinux, isWSL } = getPlatformInfo();
  const tips = [];
  if (isWindows) {
    tips.push("Windows Setup & Troubleshooting:");
    tips.push(
      "  \u2022 Execution Policy: If PowerShell scripts are blocked, execute: Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned"
    );
    tips.push(
      "  \u2022 Terminal: Use Windows Terminal (msstore) for high-fidelity Unicode glyphs and colors."
    );
    tips.push(
      "  \u2022 Native Edge: Microsoft Edge runs with native high-contrast and Windows integration."
    );
    tips.push(
      "  \u2022 Manual Browser Installation: run `npx.cmd playwright install chromium firefox webkit`"
    );
  } else if (isWSL) {
    tips.push("Windows Subsystem for Linux (WSL) Notes:");
    tips.push("  \u2022 Install Linux browser dependencies: sudo npx playwright install-deps");
    tips.push(
      "  \u2022 If running headless inside WSL2 without X11/Wayland, standard headless mode is used."
    );
  } else if (isMacOS) {
    tips.push("macOS Setup & Troubleshooting:");
    tips.push("  \u2022 If necessary, install Xcode command-line tools: xcode-select --install");
    tips.push("  \u2022 Manual Browser Installation: run `npx playwright install`");
  } else if (isLinux) {
    tips.push("Linux Setup & Troubleshooting:");
    tips.push(
      "  \u2022 Shared system libraries for Chromium and WebKit can be installed via: sudo npx playwright install-deps"
    );
  }
  return tips;
}

// src/core/project-config.ts
import * as fs8 from "node:fs";
import * as path8 from "node:path";
import { z as z5 } from "zod";

// src/core/quality-gate.ts
init_resilience_scorer();
import { z as z4 } from "zod";
var FailOnLevelSchema = z4.enum(["error", "warning", "info", "none"]);
var QualityGatePolicySchema = z4.object({
  failOn: FailOnLevelSchema.default("error"),
  maxErrors: z4.number().int().min(0).optional(),
  maxWarnings: z4.number().int().min(0).optional(),
  minScore: z4.number().min(0).max(100).optional(),
  maxFailedProfiles: z4.number().int().min(0).optional()
});
function evaluateQualityGate(report, policyInput = {}) {
  const policy = QualityGatePolicySchema.parse(policyInput);
  const errors = report.summary.findingsBySeverity.error ?? 0;
  const warnings = report.summary.findingsBySeverity.warning ?? 0;
  const info = report.summary.findingsBySeverity.info ?? 0;
  const failedProfiles = report.summary.failedProfiles ?? 0;
  const score = report.summary.resilienceScore ?? calculateResilienceScore(
    report.profileResults,
    report.profileResults.flatMap((r) => r.findings)
  ).score;
  const reasons = [];
  if (policy.failOn === "error" && errors > 0) {
    reasons.push(`failOn=error triggered: ${errors} error finding(s)`);
  } else if (policy.failOn === "warning" && (errors > 0 || warnings > 0)) {
    reasons.push(`failOn=warning triggered: ${errors} error and ${warnings} warning finding(s)`);
  } else if (policy.failOn === "info" && (errors > 0 || warnings > 0 || info > 0)) {
    reasons.push(
      `failOn=info triggered: ${errors} error, ${warnings} warning, ${info} info finding(s)`
    );
  }
  if (policy.maxErrors !== void 0 && errors > policy.maxErrors) {
    reasons.push(`Error count ${errors} exceeds maxErrors (${policy.maxErrors})`);
  }
  if (policy.maxWarnings !== void 0 && warnings > policy.maxWarnings) {
    reasons.push(`Warning count ${warnings} exceeds maxWarnings (${policy.maxWarnings})`);
  }
  if (policy.minScore !== void 0 && score < policy.minScore) {
    reasons.push(`Resilience score ${score} is below minScore (${policy.minScore})`);
  }
  if (policy.maxFailedProfiles !== void 0 && failedProfiles > policy.maxFailedProfiles) {
    reasons.push(
      `Failed profile count ${failedProfiles} exceeds maxFailedProfiles (${policy.maxFailedProfiles})`
    );
  }
  return {
    passed: reasons.length === 0,
    reasons,
    metrics: {
      errors,
      warnings,
      info,
      score,
      failedProfiles
    }
  };
}

// src/core/project-config.ts
init_suppression_engine();
var PROJECT_CONFIG_FILENAMES = ["hauntview.config.json", ".hauntviewrc.json"];
var ProjectConfigSchema = z5.object({
  url: z5.string().min(1).optional(),
  profiles: z5.array(z5.string().min(1)).optional(),
  timeout: z5.number().int().positive().max(12e4).optional(),
  retries: z5.number().int().min(0).max(5).optional(),
  concurrency: z5.boolean().optional(),
  concurrencyAmount: z5.number().int().min(1).max(8).optional(),
  includeScreenshots: z5.boolean().optional(),
  qualityGate: QualityGatePolicySchema.optional(),
  suppressions: z5.array(SuppressionRuleSchema).optional()
});
function loadProjectConfig(cwd = process.cwd(), explicitPath) {
  const warnings = [];
  let resolvedPath;
  if (explicitPath) {
    const candidate = path8.isAbsolute(explicitPath) ? explicitPath : path8.resolve(cwd, explicitPath);
    if (!fs8.existsSync(candidate)) {
      warnings.push(`Config file not found: ${candidate}`);
      return { config: {}, warnings };
    }
    resolvedPath = candidate;
  } else {
    for (const filename of PROJECT_CONFIG_FILENAMES) {
      const candidate = path8.join(cwd, filename);
      if (fs8.existsSync(candidate)) {
        resolvedPath = candidate;
        break;
      }
    }
  }
  if (!resolvedPath) {
    return { config: {}, warnings };
  }
  try {
    const raw = fs8.readFileSync(resolvedPath, "utf-8");
    const parsedJson = JSON.parse(raw);
    const validation = ProjectConfigSchema.safeParse(parsedJson);
    if (!validation.success) {
      const issueSummary = validation.error.issues.map((issue) => `${issue.path.join(".") || "<root>"}: ${issue.message}`).join("; ");
      warnings.push(`Invalid HauntView project config (${resolvedPath}): ${issueSummary}`);
      return { config: {}, configPath: resolvedPath, warnings };
    }
    return {
      config: validation.data,
      configPath: resolvedPath,
      warnings
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    warnings.push(`Failed to read HauntView project config (${resolvedPath}): ${msg}`);
    return { config: {}, configPath: resolvedPath, warnings };
  }
}

// src/cli/config.ts
import * as fs9 from "fs";
import * as path9 from "path";
var DEFAULT_CLI_CONFIG = {
  defaultFormats: ["zip", "html"],
  exportDir: ".",
  concurrency: false,
  concurrencyAmount: 2
};
function getCliConfigDir() {
  return getPlatformConfigDir();
}
function getCliConfigFile() {
  return path9.join(getCliConfigDir(), "config.json");
}
function loadCliConfig() {
  const configFile = getCliConfigFile();
  try {
    if (fs9.existsSync(configFile)) {
      const data = JSON.parse(fs9.readFileSync(configFile, "utf8"));
      return {
        defaultFormats: Array.isArray(data.defaultFormats) ? data.defaultFormats : DEFAULT_CLI_CONFIG.defaultFormats,
        exportDir: typeof data.exportDir === "string" ? data.exportDir : DEFAULT_CLI_CONFIG.exportDir,
        concurrency: typeof data.concurrency === "boolean" ? data.concurrency : DEFAULT_CLI_CONFIG.concurrency,
        concurrencyAmount: typeof data.concurrencyAmount === "number" && data.concurrencyAmount >= 1 ? data.concurrencyAmount : DEFAULT_CLI_CONFIG.concurrencyAmount
      };
    }
  } catch {
  }
  return { ...DEFAULT_CLI_CONFIG };
}
function saveCliConfig(config) {
  const dir = getCliConfigDir();
  if (!fs9.existsSync(dir)) {
    fs9.mkdirSync(dir, { recursive: true });
  }
  const configFile = getCliConfigFile();
  fs9.writeFileSync(configFile, JSON.stringify(config, null, 2), "utf8");
}
function resetCliConfig() {
  saveCliConfig(DEFAULT_CLI_CONFIG);
}
function expandAndValidatePath(rawPath, options) {
  if (!rawPath || !rawPath.trim()) {
    return {
      valid: false,
      resolvedPath: process.cwd(),
      error: "Path cannot be empty."
    };
  }
  const expanded = expandEnvironmentPath(rawPath, process.cwd());
  const createIfMissing = options?.createIfMissing ?? true;
  try {
    if (!fs9.existsSync(expanded)) {
      if (createIfMissing) {
        fs9.mkdirSync(expanded, { recursive: true });
      } else {
        return {
          valid: false,
          resolvedPath: expanded,
          error: `Directory does not exist: ${expanded}`
        };
      }
    }
    const stat2 = fs9.statSync(expanded);
    if (!stat2.isDirectory()) {
      return {
        valid: false,
        resolvedPath: expanded,
        error: `Path exists but is not a directory: ${expanded}`
      };
    }
    const probe = probeDirectoryWritability(expanded);
    if (!probe.writable) {
      return {
        valid: false,
        resolvedPath: expanded,
        error: `Directory is not accessible or writable: ${probe.error || "Access denied"}`
      };
    }
    return {
      valid: true,
      resolvedPath: expanded
    };
  } catch (err) {
    return {
      valid: false,
      resolvedPath: expanded,
      error: `Directory is not accessible or writable: ${err.message}`
    };
  }
}

// src/cli/browsers.ts
import * as fs10 from "fs";
import * as path10 from "path";
import { execSync } from "child_process";
import { chromium as chromium2, firefox as firefox2, webkit as webkit2 } from "playwright";
function getBrowsersStatus(options) {
  const browsers = [
    { name: "chromium", installed: false },
    { name: "firefox", installed: false },
    { name: "webkit", installed: false }
  ];
  try {
    const p = chromium2.executablePath();
    browsers[0].installed = fs10.existsSync(p);
    browsers[0].executablePath = p;
  } catch {
    browsers[0].installed = false;
  }
  try {
    const p = firefox2.executablePath();
    browsers[1].installed = fs10.existsSync(p);
    browsers[1].executablePath = p;
  } catch {
    browsers[1].installed = false;
  }
  try {
    const p = webkit2.executablePath();
    browsers[2].installed = fs10.existsSync(p);
    browsers[2].executablePath = p;
  } catch {
    browsers[2].installed = false;
  }
  if (options?.includeEdge) {
    const edge = detectEdgeBrowser();
    browsers.push({
      name: "msedge",
      installed: edge.installed,
      executablePath: edge.executablePath,
      isNative: edge.isNativeToPlatform
    });
  }
  return browsers;
}
function getAllBrowsersStatus() {
  return getBrowsersStatus({ includeEdge: true });
}
function areAllBrowsersInstalled() {
  const status = getBrowsersStatus();
  return status.slice(0, 3).every((b) => b.installed);
}
function getMarkerPath() {
  return path10.join(getCliConfigDir(), "browsers-installed.json");
}
function ensureBrowsersInstalled(options) {
  const marker = getMarkerPath();
  const allInstalled = areAllBrowsersInstalled();
  if (allInstalled && fs10.existsSync(marker)) {
    return;
  }
  if (!options?.silent) {
    console.log(
      "\n[haunt] First run detected \u2014 installing Playwright browsers (Chromium, Firefox, WebKit)..."
    );
    console.log(
      "[haunt] This is a one-time download (~350 MB) required for full website resilience rites.\n"
    );
  }
  try {
    const { command, options: execOptions } = getNpxCommand(
      "playwright install chromium firefox webkit"
    );
    execSync(command, {
      stdio: options?.silent ? "pipe" : "inherit",
      shell: execOptions.shell
    });
    const dir = getCliConfigDir();
    if (!fs10.existsSync(dir)) {
      fs10.mkdirSync(dir, { recursive: true });
    }
    fs10.writeFileSync(
      marker,
      JSON.stringify({ installedAt: (/* @__PURE__ */ new Date()).toISOString() }, null, 2),
      "utf8"
    );
    if (!options?.silent) {
      console.log("\n\u2713 [haunt] All browsers installed successfully.\n");
    }
  } catch (err) {
    console.error("\n\u2717 [haunt] Failed to automatically install Playwright browsers:");
    console.error(`  ${err.message}
`);
    const advice = getPlatformTroubleshootingAdvice();
    for (const line of advice) {
      console.warn(line);
    }
    console.log();
  }
}

// src/cli/runner.ts
var VALID_FAIL_ON_LEVELS = /* @__PURE__ */ new Set(["error", "warning", "info", "none"]);
function parseOptionalInt(raw, fallback) {
  if (raw === void 0) return fallback;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
}
function parseOptionalFloat(raw, fallback) {
  if (raw === void 0) return fallback;
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : fallback;
}
function resolveCliQualityGatePolicy(options, projectConfig) {
  const base = projectConfig?.qualityGate ? { ...projectConfig.qualityGate } : {};
  if (options.failOn && VALID_FAIL_ON_LEVELS.has(options.failOn.toLowerCase())) {
    base.failOn = options.failOn.toLowerCase();
  }
  const maxErrors = parseOptionalInt(options.maxErrors);
  if (maxErrors !== void 0) base.maxErrors = maxErrors;
  const maxWarnings = parseOptionalInt(options.maxWarnings);
  if (maxWarnings !== void 0) base.maxWarnings = maxWarnings;
  const minScore = parseOptionalFloat(options.minScore);
  if (minScore !== void 0) base.minScore = minScore;
  return base;
}
var TerminalProgressTracker = class {
  constructor() {
    this.spinnerIdx = 0;
    this.timer = null;
    this.activeProfiles = /* @__PURE__ */ new Map();
    this.completed = 0;
    this.total = 0;
    this.isTTY = Boolean(process.stdout.isTTY);
    const caps = getTerminalCapabilities();
    this.supportsUnicode = caps.supportsUnicode;
    this.glyphs = getAdaptiveGlyphs();
    this.spinnerFrames = this.supportsUnicode ? ["\u280B", "\u2819", "\u2839", "\u2838", "\u283C", "\u2834", "\u2826", "\u2827", "\u2807", "\u280F"] : ["-", "\\", "|", "/"];
  }
  start(total) {
    this.total = total;
    this.completed = 0;
    if (this.isTTY) {
      this.timer = setInterval(() => this.render(), 100);
      this.timer.unref();
    }
  }
  update(event) {
    if (event.status === "start") {
      this.activeProfiles.set(event.profileId, Date.now());
      if (this.isTTY) {
        this.render();
      }
    } else {
      this.activeProfiles.delete(event.profileId);
      this.completed = event.completed;
      this.clearLine();
      const glyph = event.status === "done" ? this.glyphs.tick : this.glyphs.cross;
      const durSec = event.durationMs !== void 0 ? `${(event.durationMs / 1e3).toFixed(1)}s` : "";
      const findingsSummary = event.findingsCount !== void 0 ? event.findingsCount === 1 ? "1 finding" : `${event.findingsCount} findings` : "";
      const details = [durSec, findingsSummary].filter(Boolean).join(", ");
      const padIndex = String(event.completed).padStart(2);
      const padTotal = String(event.total);
      console.log(
        `  ${glyph} [${padIndex}/${padTotal}] ${event.profileId}${details ? ` (${details})` : ""}`
      );
      if (this.isTTY && this.completed < this.total) {
        this.render();
      }
    }
  }
  finish() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.clearLine();
  }
  clearLine() {
    if (this.isTTY) {
      process.stdout.write("\r\x1B[2K");
    }
  }
  render() {
    if (!this.isTTY || this.total === 0) return;
    const pct = Math.floor(this.completed / this.total * 100);
    const barWidth = 18;
    const filled = Math.min(barWidth, Math.round(barWidth * this.completed / this.total));
    const fillChar = this.supportsUnicode ? "\u2588" : "#";
    const emptyChar = this.supportsUnicode ? "\u2591" : "-";
    const bar = fillChar.repeat(filled) + emptyChar.repeat(barWidth - filled);
    const spinner = this.spinnerFrames[this.spinnerIdx++ % this.spinnerFrames.length];
    const running = Array.from(this.activeProfiles.keys()).join(", ") || "preparing rites...";
    const statusLine = `  [${bar}] ${this.completed}/${this.total} (${pct}%) ${spinner} Running: ${running}`;
    const cols = process.stdout.columns || 80;
    const truncated = statusLine.length > cols - 2 ? statusLine.slice(0, Math.max(10, cols - 5)) + "..." : statusLine;
    process.stdout.write(`\r\x1B[2K${truncated}`);
  }
};
async function runHaunt(targetUrl, options) {
  const urlValidation = validateTargetUrl(targetUrl, { allowLocal: true });
  if (!urlValidation.valid) {
    console.error(`
\u2717 [haunt] Invalid URL: ${urlValidation.error}
`);
    process.exit(1);
  }
  const cleanUrl = urlValidation.normalizedUrl || targetUrl;
  ensureBrowsersInstalled();
  const config = loadCliConfig();
  const { config: projectConfig, warnings: projectConfigWarnings } = loadProjectConfig(
    process.cwd(),
    options.config
  );
  for (const w of projectConfigWarnings) {
    console.warn(`
! ${w}
`);
  }
  const exportPathResult = expandAndValidatePath(options.outDir || config.exportDir, {
    createIfMissing: true
  });
  if (!exportPathResult.valid) {
    console.error(`
\u2717 [haunt] Export directory error: ${exportPathResult.error}
`);
    process.exit(1);
  }
  const exportDir = exportPathResult.resolvedPath;
  let chosenFormats = [];
  if (options.output) {
    const rawTokens = options.output.split(",").map((t) => t.trim().toLowerCase());
    for (const t of rawTokens) {
      if (t === "html") chosenFormats.push("html");
      else if (t === "md" || t === "markdown") chosenFormats.push("markdown");
      else if (t === "zip" || t === "bundle") chosenFormats.push("zip");
      else if (t === "json") chosenFormats.push("json");
      else if (t === "sarif") chosenFormats.push("sarif");
    }
  } else if (options.interactive) {
    try {
      chosenFormats = await checkbox({
        message: "What output would you like to generate?",
        choices: [
          {
            name: "Zip (Complete archive: HTML, Markdown, screenshots, evidence plates)",
            value: "zip",
            checked: config.defaultFormats.includes("zip")
          },
          {
            name: "HTML (Interactive standalone spectral executive report plate)",
            value: "html",
            checked: config.defaultFormats.includes("html")
          },
          {
            name: "Markdown (Dev-ready GitHub Flavored markdown summary)",
            value: "markdown",
            checked: config.defaultFormats.includes("markdown")
          },
          {
            name: "SARIF 2.1.0 (CI/GitHub Code Scanning interchange format)",
            value: "sarif",
            checked: config.defaultFormats.includes("sarif")
          }
        ],
        validate: (choices) => choices.length > 0 ? true : "Please select at least one format."
      });
    } catch {
      chosenFormats = config.defaultFormats;
    }
  } else {
    chosenFormats = config.defaultFormats && config.defaultFormats.length > 0 ? config.defaultFormats : DEFAULT_CLI_CONFIG.defaultFormats;
  }
  const rawConcurrencyAmount = options.concurrencyAmount ? parseInt(options.concurrencyAmount, 10) : projectConfig.concurrencyAmount;
  const resolved = resolveConcurrency(
    {
      concurrency: options.concurrency ?? projectConfig.concurrency,
      concurrencyAmount: rawConcurrencyAmount
    },
    config
  );
  const cap = evaluateSystemCapability();
  const { effectiveAmount, wasClamped, warning } = clampConcurrencyAmount(
    resolved.concurrencyAmount,
    cap
  );
  if (wasClamped && warning && resolved.concurrency) {
    console.warn(`
! ${warning}
`);
  }
  const effectiveConcurrency = resolved.concurrency;
  const finalConcurrencyAmount = effectiveAmount;
  console.log(`
\u{1F47B} Haunting ${cleanUrl}...`);
  if (effectiveConcurrency) {
    console.log(
      `\u26A1 Concurrency active: running up to ${finalConcurrencyAmount} profiles simultaneously.
`
    );
  } else {
    console.log("\u23F3 Running profiles sequentially (safe mode).\n");
  }
  const engine = new HauntViewEngine();
  await engine.initialize();
  const requestedProfiles = options.profiles ? Array.isArray(options.profiles) ? options.profiles : options.profiles.split(",").map((p) => p.trim()) : projectConfig.profiles;
  const retries = parseOptionalInt(options.retries, projectConfig.retries ?? 0);
  const tracker = new TerminalProgressTracker();
  const abortController = new AbortController();
  const onSigInt = () => {
    console.warn("\n! Caught Ctrl+C (SIGINT), cancelling remaining rites gracefully...");
    abortController.abort();
  };
  const onSigTerm = () => {
    console.warn("\n! Caught SIGTERM, cancelling remaining rites gracefully...");
    abortController.abort();
  };
  process.on("SIGINT", onSigInt);
  process.on("SIGTERM", onSigTerm);
  let report;
  try {
    report = await engine.executeTests({
      url: cleanUrl,
      profiles: requestedProfiles,
      concurrency: effectiveConcurrency,
      concurrencyAmount: finalConcurrencyAmount,
      timeout: projectConfig.timeout,
      retries,
      signal: abortController.signal,
      includeScreenshots: projectConfig.includeScreenshots ?? true,
      suppressions: projectConfig.suppressions,
      onProgress: (update) => {
        tracker.update(update);
      }
    });
  } finally {
    process.removeListener("SIGINT", onSigInt);
    process.removeListener("SIGTERM", onSigTerm);
    tracker.finish();
  }
  try {
    await engine.cleanup();
  } catch {
  }
  try {
    saveTestReportToDb(report);
  } catch {
  }
  const writtenFiles = [];
  for (const fmt of chosenFormats) {
    try {
      const generator = ReportFactory.createGenerator(fmt);
      const generated = await generator.generate(report, {
        format: fmt,
        includeScreenshots: true
      });
      const ext = fmt === "markdown" ? "md" : fmt;
      const fileName = `${report.id}.${ext}`;
      const destPath = path11.join(exportDir, fileName);
      fs11.writeFileSync(destPath, generated.content);
      writtenFiles.push(path11.resolve(destPath));
    } catch (err) {
      console.error(`\u2717 Failed to generate ${fmt} report: ${err.message}`);
    }
  }
  const gatePolicy = resolveCliQualityGatePolicy(options, projectConfig);
  const gateResult = evaluateQualityGate(report, gatePolicy);
  console.log("\n========================================");
  console.log(`  HauntView S\xE9ance Complete: ${report.id}`);
  console.log("========================================");
  console.log(`  Target URL:       ${report.url}`);
  console.log(`  Duration:         ${(report.duration / 1e3).toFixed(1)}s`);
  console.log(`  Profiles Run:     ${report.profileResults.length}`);
  if (report.summary.resilienceScore !== void 0) {
    console.log(
      `  Resilience Score: ${report.summary.resilienceScore}/100${report.summary.grade ? ` (Grade ${report.summary.grade})` : ""}`
    );
  }
  console.log(`  Total Findings:   ${report.summary.totalFindings}`);
  console.log(`    - Errors:       ${report.summary.findingsBySeverity.error}`);
  console.log(`    - Warnings:     ${report.summary.findingsBySeverity.warning}`);
  console.log(`    - Info:         ${report.summary.findingsBySeverity.info}`);
  if (report.summary.suppressedFindings && report.summary.suppressedFindings > 0) {
    console.log(`    - Suppressed:   ${report.summary.suppressedFindings}`);
  }
  console.log(`  Quality Gate:     ${gateResult.passed ? "PASS" : "FAIL"}`);
  if (!gateResult.passed) {
    for (const reason of gateResult.reasons) {
      console.log(`    \u2717 ${reason}`);
    }
  }
  console.log("----------------------------------------");
  console.log("  Exported Artifacts:");
  for (const f of writtenFiles) {
    console.log(`    \u2713 ${f}`);
  }
  console.log("========================================\n");
  if (!gateResult.passed) {
    process.exit(1);
  }
}

// src/cli/crawl-runner.ts
import * as fs13 from "node:fs/promises";
import * as path13 from "node:path";

// src/core/site-crawler.ts
init_url_safety();
init_finding_classifier();
init_resilience_scorer();
import { z as z6 } from "zod";

// src/core/report-store.ts
import fs12 from "fs/promises";
import path12 from "path";
var RESULTS_DIR = path12.join(process.cwd(), ".hauntview", "results");
var MAX_MEMORY_REPORTS = 100;
var memoryStore = /* @__PURE__ */ new Map();
function isValidReportId(id) {
  return /^[a-zA-Z0-9._-]{1,128}$/.test(id) && !id.includes("..");
}
function resolveReportPath(id) {
  if (!isValidReportId(id)) {
    throw new Error(`Invalid report ID: "${id}"`);
  }
  const baseDir = path12.resolve(RESULTS_DIR);
  const resolved = path12.resolve(baseDir, `${id}.json`);
  if (!resolved.startsWith(`${baseDir}${path12.sep}`)) {
    throw new Error(`Report path escapes storage directory: "${id}"`);
  }
  return resolved;
}
function cacheInMemory(report) {
  if (memoryStore.has(report.id)) {
    memoryStore.delete(report.id);
  }
  memoryStore.set(report.id, report);
  while (memoryStore.size > MAX_MEMORY_REPORTS) {
    const oldestKey = memoryStore.keys().next().value;
    if (oldestKey === void 0) break;
    memoryStore.delete(oldestKey);
  }
}
var ReportStore = class {
  static async ensureDir() {
    try {
      await fs12.mkdir(RESULTS_DIR, { recursive: true });
    } catch {
    }
  }
  static async saveReport(report) {
    const filePath = resolveReportPath(report.id);
    cacheInMemory(report);
    try {
      await this.ensureDir();
      await fs12.writeFile(filePath, JSON.stringify(report, null, 2), "utf8");
    } catch (err) {
      console.warn("Failed to persist report to disk, saved in memory only:", err);
    }
  }
  static async getReport(id) {
    if (!isValidReportId(id)) {
      return null;
    }
    if (memoryStore.has(id)) {
      const existing = memoryStore.get(id);
      memoryStore.delete(id);
      memoryStore.set(id, existing);
      return existing;
    }
    try {
      const filePath = resolveReportPath(id);
      const data = await fs12.readFile(filePath, "utf8");
      const parsed = JSON.parse(data);
      cacheInMemory(parsed);
      return parsed;
    } catch {
      return null;
    }
  }
  static async deleteReport(id) {
    if (!isValidReportId(id)) {
      return false;
    }
    const existedInMemory = memoryStore.delete(id);
    let existedOnDisk = false;
    try {
      const filePath = resolveReportPath(id);
      await fs12.unlink(filePath);
      existedOnDisk = true;
    } catch {
    }
    return existedInMemory || existedOnDisk;
  }
  static async pruneReports(maxReports) {
    const keep = Math.max(0, Math.floor(maxReports));
    const all = await this.listReports();
    if (all.length <= keep) {
      return 0;
    }
    const toRemove = all.slice(keep);
    let removed = 0;
    for (const summary of toRemove) {
      if (await this.deleteReport(summary.id)) {
        removed++;
      }
    }
    return removed;
  }
  static async listReports() {
    const summaries = [];
    const seenIds = /* @__PURE__ */ new Set();
    for (const report of memoryStore.values()) {
      seenIds.add(report.id);
      summaries.push({
        id: report.id,
        url: report.url,
        startTime: report.startTime,
        duration: report.duration,
        totalProfiles: report.summary.totalProfiles,
        successfulProfiles: report.summary.successfulProfiles,
        failedProfiles: report.summary.failedProfiles,
        totalFindings: report.summary.totalFindings,
        errorCount: report.summary.findingsBySeverity.error,
        warningCount: report.summary.findingsBySeverity.warning
      });
    }
    try {
      await this.ensureDir();
      const files = await fs12.readdir(RESULTS_DIR);
      for (const file of files) {
        if (!file.endsWith(".json")) continue;
        const id = file.replace(".json", "");
        if (seenIds.has(id)) continue;
        try {
          const filePath = path12.join(RESULTS_DIR, file);
          const data = await fs12.readFile(filePath, "utf8");
          const report = JSON.parse(data);
          summaries.push({
            id: report.id,
            url: report.url,
            startTime: report.startTime,
            duration: report.duration,
            totalProfiles: report.summary.totalProfiles,
            successfulProfiles: report.summary.successfulProfiles,
            failedProfiles: report.summary.failedProfiles,
            totalFindings: report.summary.totalFindings,
            errorCount: report.summary.findingsBySeverity.error,
            warningCount: report.summary.findingsBySeverity.warning
          });
          seenIds.add(id);
        } catch {
        }
      }
    } catch {
    }
    return summaries.sort((a, b) => b.startTime - a.startTime);
  }
};

// src/core/site-crawler.ts
var CrawlOptionsSchema = z6.object({
  seedUrl: z6.string().min(1),
  maxPages: z6.number().int().min(1).max(50).optional(),
  maxDepth: z6.number().int().min(0).max(5).optional(),
  profiles: z6.array(z6.string().min(1)).optional(),
  includePatterns: z6.array(z6.string().min(1)).optional(),
  excludePatterns: z6.array(z6.string().min(1)).optional(),
  concurrency: z6.number().int().min(1).max(8).optional(),
  respectQueryParams: z6.boolean().optional(),
  timeoutPerPageMs: z6.number().int().min(1e3).max(18e4).optional(),
  saveToStore: z6.boolean().optional()
});
var SKIPPED_EXTENSIONS = /* @__PURE__ */ new Set([
  ".pdf",
  ".zip",
  ".tar",
  ".gz",
  ".tgz",
  ".7z",
  ".rar",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".avif",
  ".svg",
  ".ico",
  ".bmp",
  ".tiff",
  ".mp4",
  ".webm",
  ".mov",
  ".avi",
  ".mp3",
  ".wav",
  ".ogg",
  ".m4a",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  ".css",
  ".js",
  ".mjs",
  ".cjs",
  ".map",
  ".xml",
  ".json",
  ".csv",
  ".txt",
  ".wasm"
]);
function normalizeCrawlUrl(rawUrl, baseUrl, options = {}) {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith("#") || /^(mailto|tel|javascript|data|blob|about|sms|file):/i.test(trimmed)) {
    return null;
  }
  let parsed;
  try {
    parsed = new URL(trimmed, baseUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }
  parsed.hash = "";
  if (!options.respectQueryParams) {
    parsed.search = "";
  }
  if (parsed.pathname.length > 1 && parsed.pathname.endsWith("/")) {
    parsed.pathname = parsed.pathname.slice(0, -1);
  }
  return parsed.toString();
}
function matchesPatternList(url, patterns) {
  if (!patterns || patterns.length === 0) return false;
  return patterns.some((raw) => {
    try {
      const re = new RegExp(raw);
      return re.test(url);
    } catch {
      return url.includes(raw);
    }
  });
}
function hasSkippedExtension(pathname) {
  const clean = pathname.toLowerCase();
  const lastSegment = clean.split("/").pop() ?? "";
  const dotIdx = lastSegment.lastIndexOf(".");
  if (dotIdx <= 0) return false;
  return SKIPPED_EXTENSIONS.has(lastSegment.slice(dotIdx));
}
function isCrawlableHttpUrl(url, seedOrigin, includePatterns, excludePatterns, options = {}) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.origin !== seedOrigin) {
    return false;
  }
  if (hasSkippedExtension(parsed.pathname)) {
    return false;
  }
  if (excludePatterns && excludePatterns.length > 0 && matchesPatternList(url, excludePatterns)) {
    return false;
  }
  if (includePatterns && includePatterns.length > 0 && !matchesPatternList(url, includePatterns)) {
    return false;
  }
  const safety = validateTargetUrl(url, { allowLocal: options.allowLocal ?? true });
  return safety.valid;
}
function extractLinksFromHtml(html, baseUrl, options = {}) {
  const seen = /* @__PURE__ */ new Set();
  const results = [];
  const anchorPattern = /<(?:a|area)\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi;
  let match;
  while ((match = anchorPattern.exec(html)) !== null) {
    const raw = (match[1] ?? match[2] ?? match[3] ?? "").replace(/&amp;/gi, "&").trim();
    const normalized = normalizeCrawlUrl(raw, baseUrl, options);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      results.push(normalized);
    }
  }
  return results;
}
async function defaultLinkFetcher(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  if (typeof timer.unref === "function") {
    timer.unref();
  }
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8"
      }
    });
    if (response.url) {
      const redirectedSafety = validateTargetUrl(response.url, { allowLocal: true });
      if (!redirectedSafety.valid) {
        return "";
      }
    }
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType && !/html|xhtml/i.test(contentType)) {
      return "";
    }
    return await response.text();
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
}
function countFindings(findings) {
  const counts = { error: 0, warning: 0, info: 0 };
  for (const finding of findings) {
    if (finding.severity === "error") counts.error++;
    else if (finding.severity === "warning") counts.warning++;
    else counts.info++;
  }
  return counts;
}
var SiteCrawler = class {
  constructor(deps = {}) {
    this.injectedEngine = deps.engine;
    this.linkFetcher = deps.linkFetcher ?? defaultLinkFetcher;
    this.saveReport = deps.saveReport;
  }
  async crawl(rawOptions) {
    const parsed = CrawlOptionsSchema.parse(rawOptions);
    const seedCheck = validateTargetUrl(parsed.seedUrl, { allowLocal: true });
    if (!seedCheck.valid || !seedCheck.normalizedUrl) {
      throw new Error(`Invalid or unsafe crawl seed URL: ${seedCheck.error ?? parsed.seedUrl}`);
    }
    const respectQueryParams = parsed.respectQueryParams ?? false;
    const normalizedSeed = normalizeCrawlUrl(seedCheck.normalizedUrl, seedCheck.normalizedUrl, {
      respectQueryParams
    }) ?? seedCheck.normalizedUrl;
    const seedOrigin = new URL(normalizedSeed).origin;
    const maxPages = Math.min(Math.max(parsed.maxPages ?? 10, 1), 50);
    const maxDepth = Math.min(Math.max(parsed.maxDepth ?? 2, 0), 5);
    const timeoutPerPageMs = parsed.timeoutPerPageMs ?? 3e4;
    const profiles = parsed.profiles && parsed.profiles.length > 0 ? parsed.profiles : ["desktop", "mobile", "console-errors", "accessibility-visual"];
    let ownedEngine;
    let engine = this.injectedEngine;
    if (!engine) {
      const { HauntViewEngine: HauntViewEngine2 } = await Promise.resolve().then(() => (init_engine(), engine_exports));
      ownedEngine = new HauntViewEngine2();
      engine = ownedEngine;
    }
    const startTime = Date.now();
    const pages = [];
    const visited = /* @__PURE__ */ new Set();
    const queued = /* @__PURE__ */ new Set([normalizedSeed]);
    const discoveredUrls = [normalizedSeed];
    const queue = [
      { url: normalizedSeed, depth: 0 }
    ];
    let aborted = false;
    try {
      while (queue.length > 0 && pages.length < maxPages) {
        if (rawOptions.signal?.aborted) {
          aborted = true;
          break;
        }
        const current = queue.shift();
        if (visited.has(current.url)) {
          continue;
        }
        visited.add(current.url);
        const pageIndex = pages.length + 1;
        rawOptions.onPageProgress?.({
          phase: "testing",
          url: current.url,
          depth: current.depth,
          index: pageIndex,
          discoveredTotal: discoveredUrls.length,
          maxPages
        });
        const pageStart = Date.now();
        let pageReport;
        let pageError;
        try {
          pageReport = await engine.executeTests({
            url: current.url,
            profiles,
            concurrency: (parsed.concurrency ?? 1) > 1,
            concurrencyAmount: parsed.concurrency ?? 1,
            timeout: timeoutPerPageMs,
            signal: rawOptions.signal
          });
          if (parsed.saveToStore) {
            if (this.saveReport) {
              await this.saveReport(pageReport);
            } else {
              await ReportStore.saveReport(pageReport);
            }
          }
        } catch (err) {
          pageError = err instanceof Error ? err.message : String(err);
        }
        const pageFindings = pageReport ? pageReport.profileResults.flatMap((pr) => pr.findings) : [];
        const pageScoreResult = calculateResilienceScore(
          pageReport?.profileResults ?? [],
          pageFindings
        );
        const pageCounts = countFindings(pageFindings);
        let newlyDiscoveredLinks = [];
        if (current.depth < maxDepth && pages.length + 1 < maxPages && !rawOptions.signal?.aborted) {
          rawOptions.onPageProgress?.({
            phase: "discovering",
            url: current.url,
            depth: current.depth,
            index: pageIndex,
            discoveredTotal: discoveredUrls.length,
            maxPages
          });
          const html = await this.linkFetcher(current.url, Math.min(timeoutPerPageMs, 15e3));
          if (html) {
            const candidates = extractLinksFromHtml(html, current.url, { respectQueryParams });
            newlyDiscoveredLinks = candidates.filter(
              (candidate) => isCrawlableHttpUrl(
                candidate,
                seedOrigin,
                parsed.includePatterns,
                parsed.excludePatterns,
                { allowLocal: true }
              )
            );
            for (const link of newlyDiscoveredLinks) {
              if (!visited.has(link) && !queued.has(link) && discoveredUrls.length < maxPages * 4) {
                queued.add(link);
                discoveredUrls.push(link);
                queue.push({
                  url: link,
                  depth: current.depth + 1,
                  parentUrl: current.url
                });
              }
            }
          }
        }
        const entry = {
          url: current.url,
          depth: current.depth,
          parentUrl: current.parentUrl,
          discoveredLinks: newlyDiscoveredLinks,
          report: pageReport,
          resilienceScore: pageError ? 0 : pageScoreResult.score,
          grade: pageError ? "F" : pageScoreResult.grade,
          findingCounts: pageCounts,
          durationMs: Date.now() - pageStart,
          error: pageError
        };
        pages.push(entry);
        rawOptions.onPageProgress?.({
          phase: pageError ? "error" : "completed",
          url: current.url,
          depth: current.depth,
          index: pages.length,
          discoveredTotal: discoveredUrls.length,
          maxPages,
          resilienceScore: entry.resilienceScore,
          grade: entry.grade,
          error: pageError
        });
      }
    } finally {
      if (ownedEngine?.cleanup) {
        await ownedEngine.cleanup();
      }
    }
    const classifier = new FindingClassifier();
    const allProfileResults = [];
    const allFindings = [];
    for (const page of pages) {
      if (!page.report) continue;
      for (const pr of page.report.profileResults) {
        allProfileResults.push(pr);
        for (const f of pr.findings) {
          allFindings.push({
            ...f,
            location: f.location ?? { file: page.url },
            details: {
              ...f.details ?? {},
              pageUrl: page.url
            }
          });
        }
      }
    }
    const deduplicatedFindings = classifier.deduplicateFindings(allFindings);
    const siteCounts = countFindings(deduplicatedFindings);
    const findingsByCategory = {};
    for (const finding of deduplicatedFindings) {
      const cat = finding.category || "general";
      findingsByCategory[cat] = (findingsByCategory[cat] ?? 0) + 1;
    }
    const scoreResult = calculateResilienceScore(allProfileResults, deduplicatedFindings);
    const worstPages = [...pages].sort(
      (a, b) => a.resilienceScore - b.resilienceScore || b.findingCounts.error - a.findingCounts.error
    ).map((page) => ({
      url: page.url,
      depth: page.depth,
      resilienceScore: page.resilienceScore,
      grade: page.grade,
      errors: page.findingCounts.error,
      warnings: page.findingCounts.warning,
      info: page.findingCounts.info
    }));
    const endTime = Date.now();
    const pagesFailed = pages.filter((p) => Boolean(p.error)).length;
    const totalProfiles = allProfileResults.length;
    const successfulProfiles = allProfileResults.filter((pr) => pr.success).length;
    return {
      id: `crawl-${startTime}`,
      seedUrl: normalizedSeed,
      startTime,
      endTime,
      duration: endTime - startTime,
      maxPages,
      maxDepth,
      profiles,
      pagesAudited: pages.length,
      pagesFailed,
      discoveredUrls,
      pages,
      deduplicatedFindings,
      worstPages,
      summary: {
        totalProfiles,
        successfulProfiles,
        failedProfiles: totalProfiles - successfulProfiles,
        totalFindings: deduplicatedFindings.length,
        findingsBySeverity: siteCounts,
        findingsByCategory,
        canonicalizedFindings: deduplicatedFindings.length,
        resilienceScore: scoreResult.score,
        grade: scoreResult.grade,
        categoryScores: scoreResult.categoryScores
      },
      aborted
    };
  }
};

// src/cli/profile-flags.ts
var TAG_GROUPS = {
  a11y: ["a11y-screenreader", "a11y-keyboard", "a11y-visual", "a11y-cognitive"],
  accessibility: ["a11y-screenreader", "a11y-keyboard", "a11y-visual", "a11y-cognitive"],
  i18n: ["i18n-rtl", "i18n-cjk", "i18n-mixed"],
  resilience: ["offline", "broken-links", "network-resilience", "form-resilience"],
  devices: [
    "mobile",
    "tablet",
    "desktop",
    "mobile-iphone15",
    "mobile-android",
    "tablet-ipad",
    "desktop-1080p",
    "desktop-4k"
  ],
  browsers: [
    "browser-webkit",
    "browser-firefox",
    "browser-edge",
    "browser-legacy",
    "browser-mobile-safari",
    "browser-dark-mode",
    "browser-forced-colors",
    "browser-zoom-reflow",
    "browser-privacy-strict",
    "browser-print"
  ],
  faults: ["image-failure", "font-failure", "js-disabled", "reduced-motion"],
  security: ["security-hygiene"]
};
var PROFILE_FLAGS = {
  mobile: "mobile",
  desktop: "desktop",
  tablet: "tablet",
  offline: "offline",
  brokenLinks: "broken-links",
  networkResilience: "network-resilience",
  formResilience: "form-resilience",
  imageFailure: "image-failure",
  fontFailure: "font-failure",
  jsDisabled: "js-disabled",
  reducedMotion: "reduced-motion",
  performance: "performance",
  securityHygiene: "security-hygiene",
  security: "security-hygiene",
  consoleErrors: "console-errors",
  a11yVisual: "a11y-visual",
  a11yKeyboard: "a11y-keyboard",
  a11yScreenreader: "a11y-screenreader",
  a11yCognitive: "a11y-cognitive",
  i18nRtl: "i18n-rtl",
  i18nCjk: "i18n-cjk",
  i18nMixed: "i18n-mixed",
  browserWebkit: "browser-webkit",
  webkit: "browser-webkit",
  browserFirefox: "browser-firefox",
  firefox: "browser-firefox",
  browserEdge: "browser-edge",
  edge: "browser-edge",
  browserLegacy: "browser-legacy",
  browserMobileSafari: "browser-mobile-safari",
  mobileSafari: "browser-mobile-safari",
  browserDarkMode: "browser-dark-mode",
  darkMode: "browser-dark-mode",
  browserForcedColors: "browser-forced-colors",
  forcedColors: "browser-forced-colors",
  browserZoomReflow: "browser-zoom-reflow",
  zoomReflow: "browser-zoom-reflow",
  browserPrivacyStrict: "browser-privacy-strict",
  privacyStrict: "browser-privacy-strict",
  browserPrint: "browser-print",
  print: "browser-print",
  mobileIphone15: "mobile-iphone15",
  mobileAndroid: "mobile-android",
  tabletIpad: "tablet-ipad",
  desktop1080p: "desktop-1080p",
  desktop4k: "desktop-4k"
};
function registerProfileOptions(command) {
  return command.option(
    "--tag <tags>",
    "Run profiles matching specified tag or category (comma-separated: a11y, devices, resilience, browsers, i18n, faults)"
  ).option("--tags <tags>", "Alias for --tag").option(
    "--a11y, --accessibility",
    "Run all accessibility profiles (screenreader, keyboard, visual, cognitive)"
  ).option("--i18n", "Run all internationalization profiles (RTL, CJK, Mixed)").option("--devices", "Run all responsive device viewport profiles (mobile, tablet, desktop)").option(
    "--browsers",
    "Run all browser compatibility & emulation profiles (WebKit, Firefox, Edge, Legacy, Mobile Safari, Dark Mode, Forced Colors, Zoom Reflow, Privacy Strict, Print)"
  ).option(
    "--resilience",
    "Run all resilience profiles (offline, broken-links, network-resilience, form-resilience)"
  ).option(
    "--faults",
    "Run all environmental fault injection profiles (images, fonts, JS disabled, reduced motion)"
  ).option("--mobile", "Run canonical mobile viewport profile (390x844)").option("--desktop", "Run canonical desktop viewport profile (1280x800)").option("--tablet", "Run canonical tablet viewport profile (820x1180)").option("--offline", "Run offline service worker and cache resilience profile").option("--broken-links", "Run broken same-origin link crawl profile").option("--network-resilience", "Run network failure / fetch drop resilience profile").option("--form-resilience", "Run empty & invalid form submission resilience profile").option("--performance", "Run Core Web Vitals and performance budget profile").option("--security-hygiene", "Run HTTP security hygiene headers profile").option("--security", "Alias for --security-hygiene").option("--image-failure", "Run image blocking and missing alt/dimensions profile").option("--font-failure", "Run font blocking and layout shift profile").option("--js-disabled", "Run JavaScript disabled noscript profile").option("--reduced-motion", "Run prefers-reduced-motion animation compliance profile").option("--console-errors", "Run console error and uncaught exception capture profile").option("--a11y-visual", "Run visual contrast and color accessibility profile").option("--a11y-keyboard", "Run keyboard navigation and focus trapping profile").option("--a11y-screenreader", "Run screenreader and ARIA accessibility profile").option("--a11y-cognitive", "Run cognitive readability and motion profile").option("--i18n-rtl", "Run RTL language layout profile").option("--i18n-cjk", "Run CJK font and word-break profile").option("--i18n-mixed", "Run mixed script rendering profile").option("--browser-webkit", "Run WebKit rendering engine profile").option("--webkit", "Alias for --browser-webkit").option("--browser-firefox", "Run Firefox rendering engine profile").option("--firefox", "Alias for --browser-firefox").option("--browser-edge", "Run Microsoft Edge rendering engine profile").option("--edge", "Alias for --browser-edge").option("--browser-legacy", "Run legacy browser support profile").option(
    "--browser-mobile-safari, --mobile-safari",
    "Run iOS Mobile Safari compatibility profile"
  ).option("--browser-dark-mode, --dark-mode", "Run prefers-color-scheme: dark audit profile").option(
    "--browser-forced-colors, --forced-colors",
    "Run Windows High Contrast (forced-colors) audit profile"
  ).option("--browser-zoom-reflow, --zoom-reflow", "Run WCAG 320px reflow & 200% zoom profile").option(
    "--browser-privacy-strict, --privacy-strict",
    "Run strict Web Storage / ITP resilience profile"
  ).option("--browser-print, --print", "Run @media print stylesheet layout profile").option("--mobile-iphone15", "Run iPhone 15 Pro viewport profile (390x844)").option("--mobile-android", "Run Galaxy S23 viewport profile (360x800)").option("--tablet-ipad", "Run iPad Pro viewport profile (1024x1366)").option("--desktop-1080p", "Run standard 1080p viewport profile (1920x1080)").option("--desktop-4k", "Run 4K UHD viewport profile (3840x2160)");
}
function resolveProfilesFromCliOptions(options) {
  const selected = /* @__PURE__ */ new Set();
  if (options.profiles) {
    const rawList = Array.isArray(options.profiles) ? options.profiles : String(options.profiles).split(",");
    for (const item of rawList) {
      const trimmed = item.trim();
      if (trimmed) selected.add(trimmed);
    }
  }
  const rawTags = [options.tag, options.tags].filter(Boolean);
  for (const tagStr of rawTags) {
    const parts = String(tagStr).split(",");
    for (const part of parts) {
      const normalized = part.trim().toLowerCase();
      if (TAG_GROUPS[normalized]) {
        for (const pid of TAG_GROUPS[normalized]) {
          selected.add(pid);
        }
      } else if (PROFILE_FLAGS[normalized]) {
        selected.add(PROFILE_FLAGS[normalized]);
      } else if (normalized) {
        selected.add(normalized);
      }
    }
  }
  for (const [tag, profiles] of Object.entries(TAG_GROUPS)) {
    if (options[tag] === true) {
      for (const pid of profiles) {
        selected.add(pid);
      }
    }
  }
  for (const [optKey, pid] of Object.entries(PROFILE_FLAGS)) {
    if (options[optKey] === true) {
      selected.add(pid);
    }
  }
  if (selected.size === 0) {
    return void 0;
  }
  return Array.from(selected);
}

// src/cli/crawl-runner.ts
function resolveCrawlProfiles(raw) {
  if (!raw || !raw.trim()) return void 0;
  const resolved = [];
  const seen = /* @__PURE__ */ new Set();
  for (const part of raw.split(",")) {
    const token = part.trim();
    if (!token) continue;
    const expanded = TAG_GROUPS[token] ?? [token];
    for (const id of expanded) {
      if (!seen.has(id)) {
        seen.add(id);
        resolved.push(id);
      }
    }
  }
  return resolved.length > 0 ? resolved : void 0;
}
function toMarkdownCrawlSummary(report) {
  const lines = [
    `# HauntView Site Crawl Report ("The Prowl")`,
    ``,
    `- **Seed URL**: ${report.seedUrl}`,
    `- **Pages Audited**: ${report.pagesAudited} (${report.pagesFailed} failed)`,
    `- **Site Score**: ${report.summary.resilienceScore ?? "N/A"}/100 (Grade ${report.summary.grade ?? "N/A"})`,
    `- **Findings**: ${report.summary.findingsBySeverity.error} errors, ${report.summary.findingsBySeverity.warning} warnings, ${report.summary.findingsBySeverity.info} info`,
    ``,
    `## Worst Pages`,
    ``,
    `| URL | Depth | Score | Grade | Errors | Warnings |`,
    `| --- | ---: | ---: | :---: | ---: | ---: |`
  ];
  for (const p of report.worstPages) {
    lines.push(
      `| ${p.url} | ${p.depth} | ${p.resilienceScore} | ${p.grade} | ${p.errors} | ${p.warnings} |`
    );
  }
  if (report.deduplicatedFindings.length > 0) {
    lines.push("", "## Site-Wide Deduplicated Findings", "");
    for (const f of report.deduplicatedFindings) {
      lines.push(`- **[${f.severity.toUpperCase()}]** (${f.profileId}) ${f.message}`);
    }
  }
  return `${lines.join("\n")}
`;
}
async function runCrawl(url, options = {}) {
  const maxPages = options.maxPages !== void 0 ? Number(options.maxPages) : void 0;
  const maxDepth = options.maxDepth !== void 0 ? Number(options.maxDepth) : void 0;
  const concurrency = options.concurrency !== void 0 ? Number(options.concurrency) : void 0;
  const minScore = options.minScore !== void 0 ? Number(options.minScore) : void 0;
  const profiles = resolveCrawlProfiles(options.profiles);
  if (!options.json) {
    console.log(`
\u{1F577}\uFE0F  HauntView Prowl starting on ${url}`);
  }
  const crawler = new SiteCrawler();
  const report = await crawler.crawl({
    seedUrl: url,
    maxPages: Number.isFinite(maxPages) ? maxPages : void 0,
    maxDepth: Number.isFinite(maxDepth) ? maxDepth : void 0,
    profiles,
    includePatterns: options.include,
    excludePatterns: options.exclude,
    concurrency: Number.isFinite(concurrency) ? concurrency : void 0,
    saveToStore: true,
    onPageProgress: (ev) => {
      if (options.json) return;
      if (ev.phase === "testing") {
        console.log(`   [${ev.index}/${ev.maxPages}] Testing (depth ${ev.depth}): ${ev.url}`);
      } else if (ev.phase === "completed") {
        console.log(
          `   \u2713 ${ev.url} \u2014 Score ${ev.resilienceScore ?? "?"}/100 (Grade ${ev.grade ?? "?"})`
        );
      } else if (ev.phase === "error") {
        console.error(`   \u2717 ${ev.url} \u2014 Failed: ${ev.error ?? "Unknown error"}`);
      }
    }
  });
  const syntheticReport = {
    id: report.id,
    url: report.seedUrl,
    startTime: report.startTime,
    endTime: report.endTime,
    duration: report.duration,
    profileResults: report.pages.flatMap((p) => p.report?.profileResults ?? []),
    summary: report.summary
  };
  const hasGate = options.failOn !== void 0 || minScore !== void 0;
  const gateResult = hasGate ? evaluateQualityGate(syntheticReport, {
    failOn: options.failOn ?? "error",
    minScore: Number.isFinite(minScore) ? minScore : void 0
  }) : void 0;
  if (options.out) {
    const resolvedOut = path13.resolve(options.out);
    await fs13.mkdir(path13.dirname(resolvedOut), { recursive: true });
    const content = resolvedOut.toLowerCase().endsWith(".md") ? toMarkdownCrawlSummary(report) : JSON.stringify({ ...report, qualityGate: gateResult }, null, 2);
    await fs13.writeFile(resolvedOut, content, "utf8");
    if (!options.json) {
      console.log(`
\u{1F4C4} Crawl report written to ${resolvedOut}`);
    }
  }
  if (options.json) {
    console.log(JSON.stringify({ report, qualityGate: gateResult }, null, 2));
  } else {
    console.log(
      `
\u{1F578}\uFE0F  Prowl Complete \u2014 Audited ${report.pagesAudited} page(s) in ${(report.duration / 1e3).toFixed(1)}s`
    );
    console.log(
      `   Site Score: ${report.summary.resilienceScore ?? "N/A"}/100 (Grade ${report.summary.grade ?? "N/A"})`
    );
    console.log(
      `   Site Findings: ${report.summary.findingsBySeverity.error} error(s), ${report.summary.findingsBySeverity.warning} warning(s), ${report.summary.findingsBySeverity.info} info`
    );
    if (report.worstPages.length > 0) {
      console.log("\n   Worst Pages:");
      for (const page of report.worstPages.slice(0, 5)) {
        console.log(
          `   - ${page.grade} (${page.resilienceScore}/100) ${page.url} [${page.errors} err, ${page.warnings} warn]`
        );
      }
    }
  }
  if (report.pagesFailed > 0 || gateResult && !gateResult.passed) {
    if (!options.json && gateResult && !gateResult.passed) {
      console.error(`
\u2717 Quality gate failed: ${gateResult.reasons.join("; ")}`);
    }
    process.exitCode = 1;
  }
}

// src/cli/sneak-runner.ts
import * as fs14 from "node:fs/promises";
import * as path14 from "node:path";

// src/core/sneak-session.ts
init_url_safety();
init_navigation();
init_contracts();
init_finding_utils();
init_browser_launch();
init_resilience_scorer();
init_screenshot_manager();
import * as crypto3 from "node:crypto";
import {
  chromium as chromium3,
  firefox as firefox3,
  webkit as webkit3
} from "playwright";

// src/core/sneak-types.ts
import { z as z7 } from "zod";
var SneakActionSchema = z7.discriminatedUnion("type", [
  z7.object({
    type: z7.literal("goto"),
    url: z7.string().min(1),
    timeoutMs: z7.number().int().min(500).max(6e4).optional()
  }),
  z7.object({
    type: z7.literal("click"),
    selector: z7.string().min(1),
    button: z7.enum(["left", "right", "middle"]).optional(),
    clickCount: z7.number().int().min(1).max(3).optional(),
    timeoutMs: z7.number().int().min(500).max(6e4).optional()
  }),
  z7.object({
    type: z7.literal("fill"),
    selector: z7.string().min(1),
    value: z7.string(),
    timeoutMs: z7.number().int().min(500).max(6e4).optional()
  }),
  z7.object({
    type: z7.literal("type"),
    selector: z7.string().min(1),
    text: z7.string(),
    delayMs: z7.number().int().min(0).max(500).optional(),
    timeoutMs: z7.number().int().min(500).max(6e4).optional()
  }),
  z7.object({
    type: z7.literal("press"),
    key: z7.string().min(1),
    selector: z7.string().min(1).optional(),
    timeoutMs: z7.number().int().min(500).max(6e4).optional()
  }),
  z7.object({
    type: z7.literal("select"),
    selector: z7.string().min(1),
    values: z7.union([z7.string(), z7.array(z7.string())]),
    timeoutMs: z7.number().int().min(500).max(6e4).optional()
  }),
  z7.object({
    type: z7.literal("hover"),
    selector: z7.string().min(1),
    timeoutMs: z7.number().int().min(500).max(6e4).optional()
  }),
  z7.object({
    type: z7.literal("scroll"),
    selector: z7.string().min(1).optional(),
    x: z7.number().optional(),
    y: z7.number().optional(),
    direction: z7.enum(["up", "down", "top", "bottom"]).optional(),
    amount: z7.number().int().min(1).max(2e4).optional()
  }),
  z7.object({
    type: z7.literal("wait"),
    ms: z7.number().int().min(0).max(3e4).optional(),
    selector: z7.string().min(1).optional(),
    state: z7.enum(["visible", "hidden", "attached", "detached"]).optional(),
    timeoutMs: z7.number().int().min(500).max(6e4).optional()
  }),
  z7.object({
    type: z7.literal("assert"),
    assertion: z7.enum([
      "visible",
      "hidden",
      "textContains",
      "urlMatches",
      "noConsoleErrors",
      "noFailedRequests"
    ]),
    selector: z7.string().min(1).optional(),
    expected: z7.string().optional(),
    timeoutMs: z7.number().int().min(500).max(6e4).optional()
  }),
  z7.object({
    type: z7.literal("screenshot"),
    label: z7.string().min(1).max(80).optional(),
    fullPage: z7.boolean().optional()
  }),
  z7.object({
    type: z7.literal("snapshot"),
    includeText: z7.boolean().optional()
  })
]);
var SneakStartOptionsSchema = z7.object({
  url: z7.string().min(1),
  browser: z7.enum(["chromium", "webkit", "firefox", "edge"]).optional(),
  viewport: z7.object({
    width: z7.number().int().min(200).max(4096),
    height: z7.number().int().min(200).max(4096)
  }).optional(),
  colorScheme: z7.enum(["light", "dark", "no-preference"]).optional(),
  reducedMotion: z7.enum(["reduce", "no-preference"]).optional(),
  locale: z7.string().min(2).max(32).optional(),
  timeoutMs: z7.number().int().min(1e3).max(6e4).optional(),
  saveScreenshots: z7.boolean().optional()
});

// src/core/sneak-session.ts
var MAX_TELEMETRY_BUFFER = 200;
async function defaultLaunchBrowser(browserName) {
  if (browserName === "webkit") {
    return webkit3.launch({ headless: true });
  }
  if (browserName === "firefox") {
    return firefox3.launch({ headless: true });
  }
  if (browserName === "edge") {
    try {
      return await chromium3.launch({ channel: "msedge", headless: true });
    } catch {
      const opts2 = await getChromiumLaunchOptions();
      return chromium3.launch({
        headless: true,
        executablePath: opts2.executablePath,
        args: opts2.args
      });
    }
  }
  const opts = await getChromiumLaunchOptions();
  return chromium3.launch({
    headless: true,
    executablePath: opts.executablePath,
    args: opts.args
  });
}
function pushBounded(buffer, item, cap = MAX_TELEMETRY_BUFFER) {
  buffer.push(item);
  if (buffer.length > cap) {
    buffer.splice(0, buffer.length - cap);
  }
}
var SneakSessionManager = class {
  constructor(options = {}) {
    this.sessions = /* @__PURE__ */ new Map();
    this.reaperTimer = null;
    this.maxSessions = Math.max(1, options.maxSessions ?? 4);
    this.idleTtlMs = Math.max(1e4, options.idleTtlMs ?? 5 * 6e4);
    this.screenshotManager = new ScreenshotManager(
      options.screenshotDir ?? ".hauntview/screenshots"
    );
    this.launchBrowser = options.launchBrowser ?? defaultLaunchBrowser;
  }
  getScreenshotManager() {
    return this.screenshotManager;
  }
  ensureReaperRunning() {
    if (this.reaperTimer || this.sessions.size === 0) {
      return;
    }
    const intervalMs = Math.min(this.idleTtlMs, 3e4);
    this.reaperTimer = setInterval(() => {
      void this.reapExpiredSessions();
    }, intervalMs);
    if (typeof this.reaperTimer.unref === "function") {
      this.reaperTimer.unref();
    }
  }
  stopReaperIfEmpty() {
    if (this.sessions.size === 0 && this.reaperTimer) {
      clearInterval(this.reaperTimer);
      this.reaperTimer = null;
    }
  }
  async reapExpiredSessions() {
    const now = Date.now();
    const expiredIds = [];
    for (const [id, session] of this.sessions.entries()) {
      if (now - session.lastActiveAt >= this.idleTtlMs) {
        expiredIds.push(id);
      }
    }
    for (const id of expiredIds) {
      await this.closeSession(id);
    }
    this.stopReaperIfEmpty();
    return expiredIds.length;
  }
  toSummary(session) {
    return {
      sessionId: session.sessionId,
      initialUrl: session.initialUrl,
      currentUrl: session.currentUrl,
      title: session.title,
      browser: session.browserName,
      createdAt: new Date(session.createdAt).toISOString(),
      lastActiveAt: new Date(session.lastActiveAt).toISOString(),
      stepCount: session.stepCount,
      consoleErrorCount: session.consoleEntries.filter((e) => e.level !== "warning").length,
      failedRequestCount: session.failedRequests.length
    };
  }
  requireSession(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Sneak session not found: ${sessionId}`);
    }
    return session;
  }
  async startSession(rawOptions) {
    const parsed = SneakStartOptionsSchema.parse(rawOptions);
    const urlCheck = validateTargetUrl(parsed.url, { allowLocal: true });
    if (!urlCheck.valid || !urlCheck.normalizedUrl) {
      throw new Error(`Invalid or unsafe sneak target URL: ${urlCheck.error ?? parsed.url}`);
    }
    await this.reapExpiredSessions();
    if (this.sessions.size >= this.maxSessions) {
      throw new Error(
        `Maximum concurrent sneak sessions reached (${this.maxSessions}). Close an active session first.`
      );
    }
    const browserName = parsed.browser ?? "chromium";
    const viewport = parsed.viewport ?? { width: 1280, height: 800 };
    const browser = await this.launchBrowser(browserName);
    let context = null;
    let page = null;
    const consoleEntries = [];
    const failedRequests = [];
    const sessionCounters = { consoleSeq: 0, failedRequestSeq: 0 };
    const sessionId = `sneak-${crypto3.randomUUID().slice(0, 8)}`;
    try {
      context = await browser.newContext({
        viewport,
        colorScheme: parsed.colorScheme,
        reducedMotion: parsed.reducedMotion,
        locale: parsed.locale
      });
      page = await context.newPage();
      const onConsole = (msg) => {
        const msgType = msg.type();
        if (msgType === "error" || msgType === "warning") {
          const text = sanitizeUntrusted(msg.text()).text;
          sessionCounters.consoleSeq++;
          pushBounded(consoleEntries, {
            level: msgType,
            text,
            timestamp: (/* @__PURE__ */ new Date()).toISOString(),
            url: typeof page?.url === "function" ? page.url() : urlCheck.normalizedUrl
          });
        }
      };
      const onPageError = (err) => {
        const text = sanitizeUntrusted(err.message || String(err)).text;
        sessionCounters.consoleSeq++;
        pushBounded(consoleEntries, {
          level: "pageerror",
          text,
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          url: typeof page?.url === "function" ? page.url() : urlCheck.normalizedUrl
        });
      };
      const onResponse = (res) => {
        const status = res.status();
        if (status >= 400) {
          const req = res.request();
          sessionCounters.failedRequestSeq++;
          pushBounded(failedRequests, {
            url: sanitizeUntrusted(res.url()).text,
            method: req.method(),
            status,
            resourceType: req.resourceType(),
            timestamp: (/* @__PURE__ */ new Date()).toISOString()
          });
        }
      };
      const onRequestFailed = (req) => {
        sessionCounters.failedRequestSeq++;
        pushBounded(failedRequests, {
          url: sanitizeUntrusted(req.url()).text,
          method: req.method(),
          errorText: sanitizeUntrusted(req.failure()?.errorText ?? "Request failed").text,
          resourceType: req.resourceType(),
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        });
      };
      page.on("console", onConsole);
      page.on("pageerror", onPageError);
      page.on("response", onResponse);
      page.on("requestfailed", onRequestFailed);
      const detachListeners = () => {
        if (page && typeof page.off === "function") {
          page.off("console", onConsole);
          page.off("pageerror", onPageError);
          page.off("response", onResponse);
          page.off("requestfailed", onRequestFailed);
        }
      };
      await navigateResilient(page, urlCheck.normalizedUrl, {
        timeout: parsed.timeoutMs ?? 2e4
      });
      const title = await page.title().catch(() => "");
      const currentUrl = typeof page.url === "function" ? page.url() : urlCheck.normalizedUrl;
      const now = Date.now();
      const session = {
        sessionId,
        browserName,
        browser,
        context,
        page,
        viewport,
        initialUrl: urlCheck.normalizedUrl,
        currentUrl,
        title,
        createdAt: now,
        lastActiveAt: now,
        stepCount: 0,
        consoleEntries,
        failedRequests,
        get consoleSeq() {
          return sessionCounters.consoleSeq;
        },
        set consoleSeq(val) {
          sessionCounters.consoleSeq = val;
        },
        get failedRequestSeq() {
          return sessionCounters.failedRequestSeq;
        },
        set failedRequestSeq(val) {
          sessionCounters.failedRequestSeq = val;
        },
        saveScreenshots: parsed.saveScreenshots ?? false,
        detachListeners
      };
      this.sessions.set(sessionId, session);
      this.ensureReaperRunning();
      return this.toSummary(session);
    } catch (err) {
      await context?.close().catch(() => void 0);
      await browser.close().catch(() => void 0);
      throw err;
    }
  }
  listSessions() {
    return Array.from(this.sessions.values()).map((s) => this.toSummary(s));
  }
  getSessionSummary(sessionId) {
    const session = this.sessions.get(sessionId);
    return session ? this.toSummary(session) : null;
  }
  async closeSession(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return false;
    }
    this.sessions.delete(sessionId);
    try {
      session.detachListeners();
    } catch {
    }
    await session.context.close().catch(() => void 0);
    await session.browser.close().catch(() => void 0);
    this.stopReaperIfEmpty();
    return true;
  }
  async closeAll() {
    const ids = Array.from(this.sessions.keys());
    for (const id of ids) {
      await this.closeSession(id);
    }
    if (this.reaperTimer) {
      clearInterval(this.reaperTimer);
      this.reaperTimer = null;
    }
  }
  async captureSessionScreenshot(session, label, fullPage = false) {
    try {
      const mgr = this.getScreenshotManager();
      await mgr.initialize();
      const safeLabel = label.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 48) || "step";
      const meta = await mgr.captureScreenshot(
        session.page,
        `sneak-${session.sessionId}-${safeLabel}`,
        session.currentUrl,
        {
          width: session.viewport.width,
          height: session.viewport.height,
          isMobile: session.viewport.width <= 500,
          hasTouch: session.viewport.width <= 768
        },
        { fullPage }
      );
      return meta.fileName;
    } catch {
      return void 0;
    }
  }
  async inspect(sessionId, options = {}) {
    const session = this.requireSession(sessionId);
    const { page } = session;
    session.lastActiveAt = Date.now();
    const includeText = options.includeText ?? true;
    const extracted = await page.evaluate((withText) => {
      const vw = window.innerWidth || document.documentElement.clientWidth || 0;
      const scrollHeight = document.documentElement.scrollHeight || document.body?.scrollHeight || 0;
      const scrollWidth = document.documentElement.scrollWidth || document.body?.scrollWidth || 0;
      const horizontalOverflowPx = Math.max(0, Math.round(scrollWidth - vw));
      const isVisible = (el) => {
        const htmlEl = el;
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
          return false;
        }
        if (htmlEl.offsetWidth === 0 && htmlEl.offsetHeight === 0 && style.position !== "fixed") {
          return false;
        }
        return true;
      };
      const buildSelector = (el) => {
        const htmlEl = el;
        const tag = el.tagName.toLowerCase();
        if (htmlEl.id) {
          return `#${htmlEl.id}`;
        }
        const testId = el.getAttribute("data-testid");
        if (testId) {
          return `${tag}[data-testid="${testId}"]`;
        }
        const nameAttr = el.getAttribute("name");
        if (nameAttr) {
          return `${tag}[name="${nameAttr}"]`;
        }
        let nth = 1;
        let sibling = el.previousElementSibling;
        while (sibling) {
          if (sibling.tagName === el.tagName) {
            nth++;
          }
          sibling = sibling.previousElementSibling;
        }
        return `${tag}:nth-of-type(${nth})`;
      };
      const landmarkSelector = 'header, nav, main, footer, aside, [role="banner"], [role="navigation"], [role="main"], [role="contentinfo"]';
      const landmarks = Array.from(document.querySelectorAll(landmarkSelector)).slice(0, 25).map((el) => ({
        tag: el.tagName.toLowerCase(),
        role: el.getAttribute("role") || void 0,
        label: el.getAttribute("aria-label") || void 0
      }));
      const interactiveSelector = 'a[href], button, input, select, textarea, [role="button"], [role="link"], [tabindex]';
      const interactiveElements2 = [];
      for (const el of Array.from(document.querySelectorAll(interactiveSelector))) {
        if (interactiveElements2.length >= 60) break;
        if (!isVisible(el)) continue;
        const htmlEl = el;
        const rawText = (el.textContent || el.getAttribute("aria-label") || el.getAttribute("placeholder") || htmlEl.value || "").replace(/\s+/g, " ").trim().slice(0, 120);
        interactiveElements2.push({
          tag: el.tagName.toLowerCase(),
          role: el.getAttribute("role") || void 0,
          id: htmlEl.id || void 0,
          name: el.getAttribute("name") || void 0,
          type: htmlEl.type || void 0,
          text: rawText,
          ariaLabel: el.getAttribute("aria-label") || void 0,
          href: el.getAttribute("href") || void 0,
          selector: buildSelector(el),
          disabled: Boolean(htmlEl.disabled || el.getAttribute("aria-disabled") === "true")
        });
      }
      const rawBodyText = withText ? (document.body?.innerText || document.body?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 1500) : "";
      return {
        scrollHeight,
        scrollWidth,
        horizontalOverflowPx,
        landmarks,
        interactiveElements: interactiveElements2,
        rawBodyText
      };
    }, includeText);
    const title = await page.title().catch(() => session.title);
    const currentUrl = typeof page.url === "function" ? page.url() : session.currentUrl;
    session.currentUrl = currentUrl;
    session.title = title;
    let screenshotPath;
    if (options.captureScreenshot) {
      screenshotPath = await this.captureSessionScreenshot(
        session,
        "inspect",
        options.fullPage ?? false
      );
    }
    const interactiveElements = extracted.interactiveElements.map((el) => ({
      ...el,
      text: sanitizeUntrusted(el.text).text,
      ariaLabel: el.ariaLabel ? sanitizeUntrusted(el.ariaLabel).text : void 0
    }));
    return {
      url: currentUrl,
      title: sanitizeUntrusted(title).text,
      viewport: session.viewport,
      scrollHeight: extracted.scrollHeight,
      scrollWidth: extracted.scrollWidth,
      horizontalOverflowPx: extracted.horizontalOverflowPx,
      landmarks: extracted.landmarks,
      interactiveElements,
      textPreview: extracted.rawBodyText.slice(0, 1500),
      screenshotPath
    };
  }
  async act(sessionId, rawAction) {
    const session = this.requireSession(sessionId);
    const action = SneakActionSchema.parse(rawAction);
    const { page } = session;
    const consoleStartSeq = session.consoleSeq;
    const failedReqStartSeq = session.failedRequestSeq;
    const startedAt = Date.now();
    session.lastActiveAt = startedAt;
    session.stepCount++;
    let passed = true;
    let message = `Executed ${action.type}`;
    let snapshot;
    let screenshotPath;
    switch (action.type) {
      case "goto": {
        const targetCheck = validateTargetUrl(action.url, { allowLocal: true });
        if (!targetCheck.valid || !targetCheck.normalizedUrl) {
          throw new Error(`Invalid or unsafe sneak goto URL: ${targetCheck.error ?? action.url}`);
        }
        await navigateResilient(page, targetCheck.normalizedUrl, {
          timeout: action.timeoutMs ?? 2e4
        });
        message = `Navigated to ${targetCheck.normalizedUrl}`;
        break;
      }
      case "click": {
        await page.locator(action.selector).first().click({
          button: action.button,
          clickCount: action.clickCount,
          timeout: action.timeoutMs ?? 1e4
        });
        message = `Clicked ${action.selector}`;
        break;
      }
      case "fill": {
        await page.locator(action.selector).first().fill(action.value, {
          timeout: action.timeoutMs ?? 1e4
        });
        message = `Filled ${action.selector}`;
        break;
      }
      case "type": {
        const locator = page.locator(action.selector).first();
        if (typeof locator.pressSequentially === "function") {
          await locator.pressSequentially(action.text, {
            delay: action.delayMs ?? 0,
            timeout: action.timeoutMs ?? 1e4
          });
        } else {
          await page.type(action.selector, action.text, { delay: action.delayMs ?? 0 });
        }
        message = `Typed into ${action.selector}`;
        break;
      }
      case "press": {
        if (action.selector) {
          await page.locator(action.selector).first().press(action.key, {
            timeout: action.timeoutMs ?? 1e4
          });
          message = `Pressed ${action.key} on ${action.selector}`;
        } else {
          await page.keyboard.press(action.key);
          message = `Pressed ${action.key}`;
        }
        break;
      }
      case "select": {
        await page.locator(action.selector).first().selectOption(action.values, {
          timeout: action.timeoutMs ?? 1e4
        });
        message = `Selected option on ${action.selector}`;
        break;
      }
      case "hover": {
        await page.locator(action.selector).first().hover({
          timeout: action.timeoutMs ?? 1e4
        });
        message = `Hovered ${action.selector}`;
        break;
      }
      case "scroll": {
        if (action.selector) {
          await page.locator(action.selector).first().scrollIntoViewIfNeeded();
          message = `Scrolled ${action.selector} into view`;
        } else {
          await page.evaluate(
            (scrollArgs) => {
              if (scrollArgs.x !== void 0 || scrollArgs.y !== void 0) {
                window.scrollTo(scrollArgs.x ?? window.scrollX, scrollArgs.y ?? window.scrollY);
              } else if (scrollArgs.direction === "top") {
                window.scrollTo(0, 0);
              } else if (scrollArgs.direction === "bottom") {
                window.scrollTo(0, document.documentElement.scrollHeight || 0);
              } else if (scrollArgs.direction === "up") {
                window.scrollBy(0, -scrollArgs.amount);
              } else {
                window.scrollBy(0, scrollArgs.amount);
              }
            },
            {
              x: action.x,
              y: action.y,
              direction: action.direction,
              amount: action.amount ?? 500
            }
          );
          message = `Scrolled ${action.direction ?? "page"}`;
        }
        break;
      }
      case "wait": {
        if (action.selector) {
          await page.locator(action.selector).first().waitFor({
            state: action.state ?? "visible",
            timeout: action.timeoutMs ?? 1e4
          });
          message = `Waited for ${action.selector} (${action.state ?? "visible"})`;
        } else {
          await page.waitForTimeout(action.ms ?? 250);
          message = `Waited ${action.ms ?? 250}ms`;
        }
        break;
      }
      case "screenshot": {
        screenshotPath = await this.captureSessionScreenshot(
          session,
          action.label ?? `step-${session.stepCount}`,
          action.fullPage ?? false
        );
        passed = Boolean(screenshotPath);
        message = screenshotPath ? `Captured screenshot ${screenshotPath}` : "Failed to capture screenshot";
        break;
      }
      case "snapshot": {
        snapshot = await this.inspect(sessionId, {
          includeText: action.includeText ?? true
        });
        message = `Captured DOM snapshot (${snapshot.interactiveElements.length} interactive elements)`;
        break;
      }
      case "assert": {
        const assertOutcome = await this.evaluateAssertion(session, action);
        passed = assertOutcome.passed;
        message = assertOutcome.message;
        break;
      }
    }
    const consoleAdded = Math.min(
      session.consoleSeq - consoleStartSeq,
      session.consoleEntries.length
    );
    const reqAdded = Math.min(
      session.failedRequestSeq - failedReqStartSeq,
      session.failedRequests.length
    );
    const newConsoleErrors = consoleAdded > 0 ? session.consoleEntries.slice(session.consoleEntries.length - consoleAdded) : [];
    const newFailedRequests = reqAdded > 0 ? session.failedRequests.slice(session.failedRequests.length - reqAdded) : [];
    const title = await page.title().catch(() => session.title);
    const currentUrl = typeof page.url === "function" ? page.url() : session.currentUrl;
    session.currentUrl = currentUrl;
    session.title = title;
    session.lastActiveAt = Date.now();
    if (!screenshotPath && session.saveScreenshots && action.type !== "screenshot") {
      screenshotPath = await this.captureSessionScreenshot(
        session,
        `step-${session.stepCount}-${action.type}`,
        false
      );
    }
    return {
      sessionId,
      stepIndex: session.stepCount,
      action,
      passed,
      message,
      url: currentUrl,
      title: sanitizeUntrusted(title).text,
      durationMs: Date.now() - startedAt,
      newConsoleErrors,
      newFailedRequests,
      snapshot,
      screenshotPath
    };
  }
  async evaluateAssertion(session, action) {
    const { page } = session;
    switch (action.assertion) {
      case "visible": {
        if (!action.selector) {
          return { passed: false, message: 'Assertion "visible" requires a selector' };
        }
        const isVis = await page.locator(action.selector).first().isVisible({ timeout: action.timeoutMs ?? 2e3 }).catch(() => false);
        return isVis ? { passed: true, message: `Element ${action.selector} is visible` } : { passed: false, message: `Expected ${action.selector} to be visible` };
      }
      case "hidden": {
        if (!action.selector) {
          return { passed: false, message: 'Assertion "hidden" requires a selector' };
        }
        const isHid = await page.locator(action.selector).first().isHidden({ timeout: action.timeoutMs ?? 2e3 }).catch(() => true);
        return isHid ? { passed: true, message: `Element ${action.selector} is hidden` } : { passed: false, message: `Expected ${action.selector} to be hidden` };
      }
      case "textContains": {
        const expected = action.expected ?? "";
        const actual = action.selector ? await page.locator(action.selector).first().innerText({ timeout: action.timeoutMs ?? 2e3 }).catch(() => "") : await page.evaluate(() => document.body?.innerText || "");
        const ok = actual.includes(expected);
        return ok ? { passed: true, message: `Text matched "${expected}"` } : {
          passed: false,
          message: `Expected ${action.selector ?? "document body"} to contain "${expected}"`
        };
      }
      case "urlMatches": {
        const expected = action.expected ?? "";
        const currentUrl = typeof page.url === "function" ? page.url() : session.currentUrl;
        let ok = false;
        try {
          ok = new RegExp(expected).test(currentUrl);
        } catch {
          ok = currentUrl.includes(expected);
        }
        return ok ? { passed: true, message: `URL ${currentUrl} matches ${expected}` } : { passed: false, message: `Expected URL "${currentUrl}" to match "${expected}"` };
      }
      case "noConsoleErrors": {
        const errors = session.consoleEntries.filter((e) => e.level !== "warning");
        return errors.length === 0 ? { passed: true, message: "No console or page errors recorded" } : {
          passed: false,
          message: `Recorded ${errors.length} console/page error(s): ${errors[0].text}`
        };
      }
      case "noFailedRequests": {
        return session.failedRequests.length === 0 ? { passed: true, message: "No failed network requests recorded" } : {
          passed: false,
          message: `Recorded ${session.failedRequests.length} failed request(s): ${session.failedRequests[0].url}`
        };
      }
    }
  }
  async auditCurrentPage(sessionId, options = {}) {
    const session = this.requireSession(sessionId);
    const startedAt = Date.now();
    session.lastActiveAt = startedAt;
    const enabledChecks = new Set(
      options.checks && options.checks.length > 0 ? options.checks : ["console", "network", "overflow", "a11y", "security", "touch"]
    );
    const { page } = session;
    const currentUrl = typeof page.url === "function" ? page.url() : session.currentUrl;
    const title = await page.title().catch(() => session.title);
    session.currentUrl = currentUrl;
    session.title = title;
    const findings = [];
    if (enabledChecks.has("console")) {
      const consoleErrors = session.consoleEntries.filter((e) => e.level !== "warning");
      for (let i = 0; i < Math.min(consoleErrors.length, 15); i++) {
        const entry = consoleErrors[i];
        findings.push(
          buildProfileFinding({
            id: `sneak-console-${i}-${startedAt}`,
            profileId: "sneak-live-audit",
            severity: "error",
            category: "runtime",
            message: `Live ${entry.level}: ${entry.text}`,
            evidence: [
              {
                kind: "console",
                level: entry.level,
                text: sanitizeUntrusted(entry.text)
              }
            ],
            location: { file: entry.url }
          })
        );
      }
    }
    if (enabledChecks.has("network")) {
      for (let i = 0; i < Math.min(session.failedRequests.length, 15); i++) {
        const req = session.failedRequests[i];
        const isServerOrTransportFailure = !req.status || req.status >= 500;
        findings.push(
          buildProfileFinding({
            id: `sneak-network-${i}-${startedAt}`,
            profileId: "sneak-live-audit",
            severity: isServerOrTransportFailure ? "error" : "warning",
            category: "resilience",
            message: req.status ? `Live request failed with HTTP ${req.status}: ${req.url}` : `Live request aborted/failed (${req.errorText ?? "network error"}): ${req.url}`,
            evidence: [
              {
                kind: "request",
                url: req.url,
                method: req.method,
                ...req.status !== void 0 ? { status: req.status } : {},
                ...req.errorText ? { failure: req.errorText } : {}
              }
            ],
            location: { file: req.url }
          })
        );
      }
    }
    const domAudit = await page.evaluate(() => {
      const vw = window.innerWidth || document.documentElement.clientWidth || 0;
      const scrollWidth = document.documentElement.scrollWidth || document.body?.scrollWidth || 0;
      const overflowPx = Math.max(0, Math.round(scrollWidth - vw));
      const missingAltImages = [];
      for (const img of Array.from(document.querySelectorAll("img")).slice(0, 100)) {
        if (!img.hasAttribute("alt") && img.getAttribute("aria-hidden") !== "true") {
          missingAltImages.push({
            selector: img.id ? `#${img.id}` : "img",
            snippet: img.outerHTML.slice(0, 180)
          });
        }
      }
      const unlabeledInputs = [];
      for (const input2 of Array.from(
        document.querySelectorAll('input:not([type="hidden"]), select, textarea')
      ).slice(0, 100)) {
        const htmlInput = input2;
        const id = htmlInput.id;
        const hasForLabel = id ? Boolean(document.querySelector(`label[for="${id}"]`)) : false;
        const hasParentLabel = Boolean(input2.closest("label"));
        const hasAria = Boolean(
          input2.getAttribute("aria-label") || input2.getAttribute("aria-labelledby")
        );
        if (!hasForLabel && !hasParentLabel && !hasAria) {
          unlabeledInputs.push({
            selector: id ? `#${id}` : input2.tagName.toLowerCase(),
            snippet: input2.outerHTML.slice(0, 180)
          });
        }
      }
      const emptyInteractive = [];
      for (const el of Array.from(document.querySelectorAll("button, a[href]")).slice(0, 100)) {
        const text = (el.textContent || "").trim();
        const ariaLabel = (el.getAttribute("aria-label") || "").trim();
        const titleAttr = (el.getAttribute("title") || "").trim();
        const imgAlt = (el.querySelector("img[alt]")?.getAttribute("alt") || "").trim();
        if (!text && !ariaLabel && !titleAttr && !imgAlt) {
          emptyInteractive.push({
            selector: el.id ? `#${el.id}` : el.tagName.toLowerCase(),
            snippet: el.outerHTML.slice(0, 180)
          });
        }
      }
      const smallTouchTargets = [];
      if (vw > 0 && vw <= 500) {
        for (const el of Array.from(
          document.querySelectorAll('a[href], button, input:not([type="hidden"]), select')
        ).slice(0, 100)) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44)) {
            smallTouchTargets.push({
              selector: el.id ? `#${el.id}` : el.tagName.toLowerCase(),
              width: Math.round(rect.width),
              height: Math.round(rect.height)
            });
          }
        }
      }
      const unsafeBlankLinks = [];
      for (const link of Array.from(document.querySelectorAll('a[target="_blank"]')).slice(
        0,
        100
      )) {
        const rel = (link.getAttribute("rel") || "").toLowerCase();
        if (!rel.includes("noopener")) {
          unsafeBlankLinks.push({
            selector: link.id ? `#${link.id}` : 'a[target="_blank"]',
            snippet: link.outerHTML.slice(0, 180)
          });
        }
      }
      return {
        overflowPx,
        missingAltImages,
        unlabeledInputs,
        emptyInteractive,
        smallTouchTargets,
        unsafeBlankLinks
      };
    });
    if (enabledChecks.has("overflow") && domAudit.overflowPx > 2) {
      findings.push(
        buildProfileFinding({
          id: `sneak-overflow-${startedAt}`,
          profileId: "sneak-live-audit",
          severity: "warning",
          category: "responsive",
          message: `Horizontal overflow of ${domAudit.overflowPx}px detected on current view`,
          evidence: [
            {
              kind: "metric",
              name: "horizontal-overflow",
              value: domAudit.overflowPx,
              unit: "px",
              threshold: 2
            }
          ],
          location: { file: currentUrl }
        })
      );
    }
    if (enabledChecks.has("a11y")) {
      for (let i = 0; i < Math.min(domAudit.missingAltImages.length, 10); i++) {
        const item = domAudit.missingAltImages[i];
        findings.push(
          buildProfileFinding({
            id: `sneak-a11y-alt-${i}-${startedAt}`,
            profileId: "sneak-live-audit",
            severity: "warning",
            category: "accessibility",
            message: `Image element missing alt attribute on live view (${item.selector})`,
            evidence: [
              {
                kind: "dom",
                selector: item.selector,
                snippet: sanitizeUntrusted(item.snippet)
              }
            ],
            location: { file: currentUrl, selector: item.selector }
          })
        );
      }
      for (let i = 0; i < Math.min(domAudit.unlabeledInputs.length, 10); i++) {
        const item = domAudit.unlabeledInputs[i];
        findings.push(
          buildProfileFinding({
            id: `sneak-a11y-input-${i}-${startedAt}`,
            profileId: "sneak-live-audit",
            severity: "warning",
            category: "accessibility",
            message: `Form control lacks an associated label or aria-label (${item.selector})`,
            evidence: [
              {
                kind: "dom",
                selector: item.selector,
                snippet: sanitizeUntrusted(item.snippet)
              }
            ],
            location: { file: currentUrl, selector: item.selector }
          })
        );
      }
      for (let i = 0; i < Math.min(domAudit.emptyInteractive.length, 10); i++) {
        const item = domAudit.emptyInteractive[i];
        findings.push(
          buildProfileFinding({
            id: `sneak-a11y-empty-${i}-${startedAt}`,
            profileId: "sneak-live-audit",
            severity: "warning",
            category: "accessibility",
            message: `Interactive control has an empty accessible name (${item.selector})`,
            evidence: [
              {
                kind: "dom",
                selector: item.selector,
                snippet: sanitizeUntrusted(item.snippet)
              }
            ],
            location: { file: currentUrl, selector: item.selector }
          })
        );
      }
    }
    if (enabledChecks.has("touch") && domAudit.smallTouchTargets.length > 0) {
      const sample = domAudit.smallTouchTargets[0];
      findings.push(
        buildProfileFinding({
          id: `sneak-touch-targets-${startedAt}`,
          profileId: "sneak-live-audit",
          severity: "warning",
          category: "accessibility",
          message: `Found ${domAudit.smallTouchTargets.length} mobile touch target(s) smaller than 44x44px (smallest sample: ${sample.width}x${sample.height}px)`,
          evidence: [
            {
              kind: "metric",
              name: "touch-target-count-below-44px",
              value: domAudit.smallTouchTargets.length,
              unit: "elements",
              threshold: 0
            }
          ],
          location: { file: currentUrl, selector: sample.selector }
        })
      );
    }
    if (enabledChecks.has("security") && domAudit.unsafeBlankLinks.length > 0) {
      const sample = domAudit.unsafeBlankLinks[0];
      findings.push(
        buildProfileFinding({
          id: `sneak-security-tabnab-${startedAt}`,
          profileId: "sneak-live-audit",
          severity: "info",
          category: "security",
          message: `Found ${domAudit.unsafeBlankLinks.length} target="_blank" link(s) missing rel="noopener"`,
          evidence: [
            {
              kind: "dom",
              selector: sample.selector,
              snippet: sanitizeUntrusted(sample.snippet)
            }
          ],
          location: { file: currentUrl, selector: sample.selector }
        })
      );
    }
    const endTime = Date.now();
    const syntheticProfile = {
      profileId: "sneak-live-audit",
      profileName: "Sneak Live DOM Audit",
      success: findings.every((f) => f.severity !== "error"),
      startTime: startedAt,
      endTime,
      duration: endTime - startedAt,
      findings,
      screenshots: [],
      metadata: {
        browserEngine: session.browserName,
        browserVersion: "live-session",
        nodeVersion: process.version
      }
    };
    const scoreResult = calculateResilienceScore([syntheticProfile], findings);
    return {
      sessionId,
      url: currentUrl,
      title: sanitizeUntrusted(title).text,
      auditedAt: new Date(endTime).toISOString(),
      findings,
      resilienceScore: scoreResult.score,
      grade: scoreResult.grade,
      consoleErrorsTotal: session.consoleEntries.filter((e) => e.level !== "warning").length,
      failedRequestsTotal: session.failedRequests.length
    };
  }
  async runScript(sessionId, actions, options = {}) {
    this.requireSession(sessionId);
    const stopOnFailure = options.stopOnFailure ?? true;
    const steps = [];
    let stoppedEarly = false;
    for (const action of actions) {
      const stepFeedback = await this.act(sessionId, action);
      steps.push(stepFeedback);
      if (!stepFeedback.passed && stopOnFailure) {
        stoppedEarly = true;
        break;
      }
    }
    return {
      sessionId,
      steps,
      allPassed: steps.every((s) => s.passed),
      stoppedEarly
    };
  }
};

// src/cli/sneak-runner.ts
function splitFirstSeparator(input2, sep3) {
  const idx = input2.indexOf(sep3);
  if (idx === -1) return null;
  return [input2.slice(0, idx), input2.slice(idx + sep3.length)];
}
function parseInlineSneakStep(raw) {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("Empty sneak step expression");
  }
  if (trimmed === "snapshot") {
    return SneakActionSchema.parse({ type: "snapshot", includeText: true });
  }
  if (trimmed === "screenshot") {
    return SneakActionSchema.parse({ type: "screenshot" });
  }
  const parts = splitFirstSeparator(trimmed, ":");
  if (!parts) {
    throw new Error(`Invalid sneak step syntax "${trimmed}". Expected "<verb>:<arg>".`);
  }
  const verb = parts[0].trim().toLowerCase();
  const rest = parts[1].trim();
  if (!rest) {
    throw new Error(`Sneak step "${verb}:" is missing its target argument.`);
  }
  switch (verb) {
    case "goto":
      return SneakActionSchema.parse({ type: "goto", url: rest });
    case "click":
      return SneakActionSchema.parse({ type: "click", selector: rest });
    case "hover":
      return SneakActionSchema.parse({ type: "hover", selector: rest });
    case "screenshot":
      return SneakActionSchema.parse({ type: "screenshot", label: rest });
    case "fill": {
      const kv = splitFirstSeparator(rest, "=");
      if (!kv || !kv[0].trim()) {
        throw new Error(`Invalid fill syntax "${trimmed}". Expected "fill:<selector>=<value>".`);
      }
      return SneakActionSchema.parse({ type: "fill", selector: kv[0].trim(), value: kv[1] });
    }
    case "type": {
      const kv = splitFirstSeparator(rest, "=");
      if (!kv || !kv[0].trim()) {
        throw new Error(`Invalid type syntax "${trimmed}". Expected "type:<selector>=<text>".`);
      }
      return SneakActionSchema.parse({ type: "type", selector: kv[0].trim(), text: kv[1] });
    }
    case "select": {
      const kv = splitFirstSeparator(rest, "=");
      if (!kv || !kv[0].trim()) {
        throw new Error(
          `Invalid select syntax "${trimmed}". Expected "select:<selector>=<value>".`
        );
      }
      return SneakActionSchema.parse({ type: "select", selector: kv[0].trim(), values: kv[1] });
    }
    case "press": {
      const lastColon = rest.lastIndexOf(":");
      if (lastColon > 0) {
        return SneakActionSchema.parse({
          type: "press",
          selector: rest.slice(0, lastColon).trim(),
          key: rest.slice(lastColon + 1).trim()
        });
      }
      return SneakActionSchema.parse({ type: "press", key: rest });
    }
    case "scroll": {
      if (rest === "up" || rest === "down" || rest === "top" || rest === "bottom") {
        return SneakActionSchema.parse({ type: "scroll", direction: rest });
      }
      return SneakActionSchema.parse({ type: "scroll", selector: rest });
    }
    case "wait": {
      if (/^\d+$/.test(rest)) {
        return SneakActionSchema.parse({ type: "wait", ms: Number(rest) });
      }
      return SneakActionSchema.parse({ type: "wait", selector: rest });
    }
    case "assert": {
      if (rest === "no-console-errors") {
        return SneakActionSchema.parse({ type: "assert", assertion: "noConsoleErrors" });
      }
      if (rest === "no-failed-requests") {
        return SneakActionSchema.parse({ type: "assert", assertion: "noFailedRequests" });
      }
      const assertParts = splitFirstSeparator(rest, ":");
      if (!assertParts) {
        throw new Error(`Invalid assert syntax "${trimmed}". Expected "assert:<kind>:<target>".`);
      }
      const kind = assertParts[0].trim().toLowerCase();
      const target = assertParts[1].trim();
      if (kind === "visible") {
        return SneakActionSchema.parse({ type: "assert", assertion: "visible", selector: target });
      }
      if (kind === "hidden") {
        return SneakActionSchema.parse({ type: "assert", assertion: "hidden", selector: target });
      }
      if (kind === "url") {
        return SneakActionSchema.parse({
          type: "assert",
          assertion: "urlMatches",
          expected: target
        });
      }
      if (kind === "text") {
        const kv = splitFirstSeparator(target, "=");
        if (kv && kv[0].trim()) {
          return SneakActionSchema.parse({
            type: "assert",
            assertion: "textContains",
            selector: kv[0].trim(),
            expected: kv[1]
          });
        }
        return SneakActionSchema.parse({
          type: "assert",
          assertion: "textContains",
          expected: target
        });
      }
      throw new Error(`Unsupported assert condition "${kind}" in "${trimmed}".`);
    }
    default:
      throw new Error(`Unknown sneak step verb "${verb}" in "${trimmed}".`);
  }
}
function parseViewportOption(raw) {
  if (!raw) return void 0;
  const match = raw.trim().match(/^(\d+)x(\d+)$/i);
  if (!match) {
    throw new Error(`Invalid viewport "${raw}". Expected "<width>x<height>" (e.g. 390x844).`);
  }
  return { width: Number(match[1]), height: Number(match[2]) };
}
async function runSneak(url, options = {}) {
  const actions = [];
  if (options.script) {
    const resolvedScript = path14.resolve(options.script);
    const rawJson = await fs14.readFile(resolvedScript, "utf8");
    const parsedJson = JSON.parse(rawJson);
    const rawList = Array.isArray(parsedJson) ? parsedJson : typeof parsedJson === "object" && parsedJson !== null && Array.isArray(parsedJson.actions) ? parsedJson.actions : [];
    for (const item of rawList) {
      actions.push(SneakActionSchema.parse(item));
    }
  }
  for (const stepExpr of options.step ?? []) {
    actions.push(parseInlineSneakStep(stepExpr));
  }
  const viewport = parseViewportOption(options.viewport);
  const manager = new SneakSessionManager();
  let steps = [];
  let allPassed = true;
  let stoppedEarly = false;
  let snapshot;
  let auditResult;
  if (!options.json) {
    console.log(`
\u{1F575}\uFE0F  HauntView Sneak opening ${url}`);
  }
  try {
    const summary = await manager.startSession({
      url,
      browser: options.browser,
      viewport,
      colorScheme: options.dark ? "dark" : void 0,
      reducedMotion: options.reducedMotion ? "reduce" : void 0
    });
    if (actions.length > 0) {
      const scriptRes = await manager.runScript(summary.sessionId, actions, {
        stopOnFailure: options.stopOnFailure ?? true
      });
      steps = scriptRes.steps;
      allPassed = scriptRes.allPassed;
      stoppedEarly = scriptRes.stoppedEarly;
      if (!options.json) {
        for (const step of steps) {
          const icon = step.passed ? "\u2713" : "\u2717";
          const deltaSummary = step.newConsoleErrors.length > 0 || step.newFailedRequests.length > 0 ? ` [console+${step.newConsoleErrors.length}, netErr+${step.newFailedRequests.length}]` : "";
          console.log(
            `   ${icon} [${step.stepIndex}] ${step.message} (${step.durationMs}ms)${deltaSummary}`
          );
        }
      }
    }
    if (options.inspect || actions.length === 0 && !options.audit) {
      snapshot = await manager.inspect(summary.sessionId);
      if (!options.json) {
        console.log(
          `
\u{1F50D} Inspect: "${snapshot.title}" (${snapshot.interactiveElements.length} interactive controls, overflow ${snapshot.horizontalOverflowPx}px)`
        );
      }
    }
    if (options.audit) {
      auditResult = await manager.auditCurrentPage(summary.sessionId);
      if (!options.json) {
        console.log(
          `
\u{1F47B} Live Audit: Score ${auditResult.resilienceScore}/100 (Grade ${auditResult.grade}), ${auditResult.findings.length} finding(s)`
        );
        for (const finding of auditResult.findings.slice(0, 10)) {
          console.log(`   - [${finding.severity.toUpperCase()}] ${finding.message}`);
        }
      }
    }
    const hasAuditErrors = Boolean(
      auditResult && auditResult.findings.some((f) => f.severity === "error")
    );
    if (options.json) {
      console.log(
        JSON.stringify(
          {
            session: summary,
            steps,
            allPassed,
            stoppedEarly,
            snapshot,
            audit: auditResult
          },
          null,
          2
        )
      );
    }
    if (!allPassed || hasAuditErrors) {
      process.exitCode = 1;
    }
  } finally {
    await manager.closeAll();
  }
}

// src/cli/setup.ts
import { checkbox as checkbox2, input, confirm } from "@inquirer/prompts";
async function runSetup(options) {
  const glyphs = getAdaptiveGlyphs();
  const platform = getPlatformInfo();
  if (options?.show) {
    const config = loadCliConfig();
    console.log("\nCurrent HauntView CLI Configuration:");
    console.log(JSON.stringify(config, null, 2));
    return;
  }
  if (options?.reset) {
    resetCliConfig();
    console.log(`
${glyphs.tick} HauntView configuration has been reset to factory defaults.`);
    console.log(JSON.stringify(loadCliConfig(), null, 2));
    return;
  }
  console.log(`
${glyphs.ghost} HauntView Configuration Wizard (${platform.osName})
`);
  const existing = loadCliConfig();
  const defaultFormats = await checkbox2({
    message: "Select default export types to produce on every run:",
    choices: [
      {
        name: "Zip (Complete bundle: HTML, MD, screenshots, and plates)",
        value: "zip",
        checked: existing.defaultFormats.includes("zip")
      },
      {
        name: "HTML (Standalone spectral executive report plate)",
        value: "html",
        checked: existing.defaultFormats.includes("html")
      },
      {
        name: "Markdown (Dev-ready GitHub Flavored markdown summary)",
        value: "markdown",
        checked: existing.defaultFormats.includes("markdown")
      }
    ],
    validate: (choices) => choices.length > 0 ? true : "Please select at least one default format."
  });
  const pathHint = platform.isWindows ? "Enter default export folder (. for current dir, ~/Downloads, %USERPROFILE%\\Downloads, or full path):" : "Enter default export folder (. for current dir, ~/Downloads, $HOME/Downloads, or full path):";
  const exportDir = await input({
    message: pathHint,
    default: existing.exportDir,
    validate: (val) => {
      const check = expandAndValidatePath(val, { createIfMissing: true });
      return check.valid ? true : check.error || "Invalid directory.";
    }
  });
  const enableConcurrency = await confirm({
    message: "Enable concurrent rite execution for faster local runs?",
    default: existing.concurrency
  });
  let concurrencyAmount = 2;
  if (enableConcurrency) {
    const cap = evaluateSystemCapability();
    if (cap.isConstrained) {
      console.log(`
${glyphs.warn} ${cap.constraintReason}`);
      concurrencyAmount = 1;
    } else {
      console.log(
        `
Hardware analysis: ${cap.specs.cpuModel} (${cap.specs.logicalCores} threads, ${(cap.specs.totalMemoryBytes / (1024 * 1024 * 1024)).toFixed(1)} GB RAM)`
      );
      console.log(
        `Recommended maximum for safe execution: ${cap.recommendedMax} concurrent profile(s).
`
      );
      const chosenAmountStr = await input({
        message: `How many profiles should run at once? (1 - ${cap.recommendedMax}):`,
        default: String(
          Math.min(existing.concurrencyAmount, cap.recommendedMax) || cap.defaultSuggested
        ),
        validate: (val) => {
          const num = parseInt(val, 10);
          if (isNaN(num)) return "Please enter a valid number.";
          const res = validateConcurrencyAmount(num, cap);
          return res.valid ? true : res.errorMessage || "Invalid amount.";
        }
      });
      concurrencyAmount = parseInt(chosenAmountStr, 10);
    }
  }
  const newConfig = {
    defaultFormats,
    exportDir,
    concurrency: enableConcurrency,
    concurrencyAmount
  };
  saveCliConfig(newConfig);
  console.log(`
${glyphs.tick} Settings saved successfully to configuration store:
`);
  console.log(JSON.stringify(newConfig, null, 2));
  console.log();
}

// src/cli/doctor.ts
init_version();
import * as fs15 from "fs";
function runDoctor() {
  const glyphs = getAdaptiveGlyphs();
  const platform = getPlatformInfo();
  const term = getTerminalCapabilities();
  console.log(`
HauntView Diagnostics \u2014 v${VERSION}
`);
  console.log("Environment:");
  console.log(
    `  OS:           ${platform.osName} (${platform.platform} ${platform.arch}) release ${platform.release}`
  );
  console.log(`  Shell:        ${term.shellName}`);
  console.log(
    `  Unicode:      ${term.supportsUnicode ? "Enabled (full glyphs)" : "ASCII fallback"}`
  );
  console.log(`  Node.js:      ${process.version} (>=22.12.0 LTS recommended)`);
  console.log(`  Config Dir:   ${getCliConfigDir()}`);
  const hasConfig = fs15.existsSync(getCliConfigFile());
  console.log(`  Config File:  ${hasConfig ? "present" : "not initialized (run `haunt setup`)"}`);
  console.log("\nSystem Hardware & Concurrency:");
  const cap = evaluateSystemCapability();
  const totalGb = (cap.specs.totalMemoryBytes / (1024 * 1024 * 1024)).toFixed(1);
  const freeGb = (cap.specs.freeMemoryBytes / (1024 * 1024 * 1024)).toFixed(1);
  console.log(`  CPU:          ${cap.specs.cpuModel}`);
  console.log(`  Cores:        ${cap.specs.logicalCores} logical threads`);
  console.log(`  RAM:          ${totalGb} GB total (${freeGb} GB free)`);
  console.log(`  Max Concurrency: ${cap.recommendedMax} concurrent profile(s)`);
  console.log(`  Suggested Default: ${cap.defaultSuggested}`);
  if (cap.isConstrained) {
    console.log(`  Warning:      ${cap.constraintReason}`);
  }
  console.log("\nPlaywright Browsers:");
  const browsers = getAllBrowsersStatus();
  for (const b of browsers) {
    const symbol = b.installed ? glyphs.tick : glyphs.cross;
    let detail = "";
    if (b.name === "msedge") {
      if (b.installed) {
        detail = `${b.executablePath || "installed"} (${b.isNative ? "native Windows Edge" : "installed"})`;
      } else {
        detail = b.isNative ? "not detected in standard Windows paths (Chromium fallback will be used)" : "not installed (Chromium fallback will be used on Unix)";
      }
    } else {
      detail = b.installed ? b.executablePath || "installed" : "missing (run `haunt <url>` or `npx playwright install`)";
    }
    console.log(`  ${symbol} ${b.name.padEnd(10)}: ${detail}`);
  }
  const coreInstalled = browsers.slice(0, 3).every((b) => b.installed);
  if (coreInstalled) {
    console.log(`
${glyphs.tick} System is fully sensitised for haunting websites.
`);
  } else {
    console.log(
      `
${glyphs.warn} Some browsers are missing. Run \`haunt <url>\` to trigger first-run installation.
`
    );
  }
  const advice = getPlatformTroubleshootingAdvice();
  for (const line of advice) {
    console.log(line);
  }
  console.log();
}

// src/cli/self-update.ts
init_version();
import { execSync as execSync2, spawnSync } from "node:child_process";
var GITHUB_REPO = process.env.HAUNTVIEW_REPO || "kingjethro999/hauntview";
var HOSTED_INSTALL_BASE = "https://hauntview.onrender.com";
var RAW_INSTALL_BASE = `https://raw.githubusercontent.com/${GITHUB_REPO}/main`;
function compareSemver(a, b) {
  const pa = a.replace(/^v/, "").split(".").map((n) => Number.parseInt(n, 10) || 0);
  const pb = b.replace(/^v/, "").split(".").map((n) => Number.parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const da = pa[i] ?? 0;
    const db = pb[i] ?? 0;
    if (da !== db) return da > db ? 1 : -1;
  }
  return 0;
}
async function fetchLatestGitHubVersion(repo = GITHUB_REPO) {
  try {
    const res = await fetch(`https://github.com/${repo}/releases/latest`, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(1e4),
      headers: { "User-Agent": `hauntview-cli/${VERSION}` }
    });
    const match = /\/releases\/tag\/v?([^/?#]+)/.exec(res.url);
    if (match?.[1]) {
      return match[1].trim();
    }
  } catch {
  }
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      signal: AbortSignal.timeout(1e4),
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": `hauntview-cli/${VERSION}`
      }
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.tag_name) {
      return data.tag_name.trim().replace(/^v/, "");
    }
  } catch {
    return null;
  }
  return null;
}
async function runSelfUpdate() {
  console.log(`
\u{1F47B} HauntView self-update`);
  console.log(`   Current version: v${VERSION}`);
  process.stdout.write(`   Checking GitHub Releases (${GITHUB_REPO})...`);
  const latest = await fetchLatestGitHubVersion(GITHUB_REPO);
  if (latest === null) {
    console.log(" (unreachable)\n");
    console.warn(
      "\u2717 Could not reach GitHub Releases. Check your internet connection and try again."
    );
    process.exit(1);
  }
  console.log(` latest is v${latest}`);
  if (compareSemver(latest, VERSION) <= 0) {
    console.log("\n\u2713 You are already on the latest version. Nothing to do.\n");
    return;
  }
  const targetTag = `v${latest}`;
  const isWin = process.platform === "win32";
  console.log(`
   Updating v${VERSION} \u2192 ${targetTag}...
`);
  const env = {
    ...process.env,
    HAUNTVIEW_VERSION: targetTag,
    HAUNTVIEW_REPO: GITHUB_REPO
  };
  if (isWin) {
    const psCmd = `try { irm ${HOSTED_INSTALL_BASE}/install.ps1 | iex } catch { irm ${RAW_INSTALL_BASE}/install.ps1 | iex }`;
    const shell = spawnSync("pwsh", ["-NoProfile", "-Command", psCmd], {
      stdio: "inherit",
      env
    });
    if (shell.error) {
      const winPs = spawnSync("powershell", ["-NoProfile", "-Command", psCmd], {
        stdio: "inherit",
        env
      });
      if (winPs.status !== 0) {
        console.error("\n\u2717 Update failed. Run manually in PowerShell:");
        console.error(`     irm ${HOSTED_INSTALL_BASE}/install.ps1 | iex
`);
        process.exit(1);
      }
    } else if (shell.status !== 0) {
      console.error("\n\u2717 Update failed. Run manually in PowerShell:");
      console.error(`     irm ${HOSTED_INSTALL_BASE}/install.ps1 | iex
`);
      process.exit(1);
    }
    return;
  }
  const shCmd = `(curl -fsSL ${HOSTED_INSTALL_BASE}/install.sh || curl -fsSL ${RAW_INSTALL_BASE}/install.sh) | sh`;
  try {
    execSync2(shCmd, { stdio: "inherit", env });
  } catch {
    console.error("\n\u2717 Update failed. Run manually:");
    console.error(`     curl -fsSL ${HOSTED_INSTALL_BASE}/install.sh | sh
`);
    process.exit(1);
  }
}

// src/cli/index.ts
var program = new Command();
program.name("haunt").description(
  "HauntView \u2014 Local-first website resilience, accessibility, and failure-mode testing engine"
).version(VERSION, "-v, --version", "Output current HauntView version");
registerProfileOptions(program);
program.argument("[url]", "Target website URL to test (e.g. http://localhost:3000, https://example.com)").option("-o, --output <formats>", "Output formats (comma-separated: zip, html, md, json, sarif)").option(
  "-d, --out-dir <path>",
  "Export destination directory (defaults to current directory or saved setting)"
).option(
  "-p, --profiles <ids>",
  "Comma-separated profile IDs to execute (default: all optimal profiles)"
).option("-c, --concurrency", "Enable concurrent profile execution").option("--no-concurrency", "Force sequential profile execution").option("-a, --concurrency-amount <n>", "Maximum profiles running simultaneously (default: 2)").option("--fail-on <level>", "Quality gate severity threshold (error, warning, info, none)").option("--max-errors <n>", "Maximum allowed error findings before failing exit code").option("--max-warnings <n>", "Maximum allowed warning findings before failing exit code").option("--min-score <n>", "Minimum required Resilience Score (0-100)").option("--retries <n>", "Retry transient profile failures up to N times").option("--config <path>", "Path to hauntview.config.json or .hauntviewrc.json").option("-i, --interactive", "Prompt for output formats interactively").option("-y, --yes", "Non-interactive mode, skip prompts and use saved defaults").action(async (url, options) => {
  if (!url) {
    program.help();
    return;
  }
  if (url === "self-update" || url === "update" || url === "upgrade") {
    await runSelfUpdate();
    return;
  }
  if (url === "doctor") {
    runDoctor();
    return;
  }
  if (url === "setup") {
    await runSetup(options);
    return;
  }
  const resolvedProfiles = resolveProfilesFromCliOptions(options);
  const runOptions = {
    ...options,
    profiles: resolvedProfiles
  };
  await runHaunt(url, runOptions);
});
program.command("setup").description(
  "Interactive setup wizard to configure global defaults (export formats, destination, concurrency)"
).option("--show", "Display current saved configuration without prompting").option("--reset", "Reset configuration to factory defaults").action(async (options) => {
  await runSetup(options);
});
program.command("doctor").description(
  "Verify system environment, hardware capability heuristics, and Playwright browser installations"
).action(() => {
  runDoctor();
});
program.command("self-update").alias("update").alias("upgrade").description("Update HauntView to the latest GitHub Release").action(async () => {
  await runSelfUpdate();
});
program.command("crawl <url>").alias("prowl").description(
  'Multi-page same-origin site crawler ("The Prowl") with site-wide resilience scoring'
).option("--max-pages <n>", "Maximum pages to crawl (1-50, default: 10)").option("--max-depth <n>", "Maximum link depth from seed URL (0-5, default: 2)").option(
  "--profiles <list>",
  "Comma-separated profile IDs or tag group names (e.g. a11y,browsers)"
).option("--include <patterns...>", "Include only URLs matching regex/substring patterns").option("--exclude <patterns...>", "Exclude URLs matching regex/substring patterns").option("--concurrency <n>", "Profiles executed concurrently per page (default: 1)").option(
  "--fail-on <level>",
  "Fail CI quality gate on severity threshold (error|warning|info|none)"
).option("--min-score <n>", "Minimum required site resilience score (0-100)").option("-o, --out <path>", "Write crawl report to file (.json or .md)").option("--json", "Emit JSON crawl report to stdout").action(async (url, options) => {
  await runCrawl(url, options);
});
program.command("sneak <url>").description(
  'Stateful interactive browser session runner ("The Sneak") with live console/network deltas, assertions, and DOM audit'
).option(
  "--step <expr>",
  'Repeatable inline step (e.g. "fill:#email=a@b.com", "click:#submit", "assert:visible:#ok")',
  (val, prev = []) => prev.concat([val]),
  []
).option("--script <file>", "Path to a JSON array/object of SneakAction steps").option("--browser <engine>", "Browser engine (chromium|webkit|firefox|edge)", "chromium").option("--viewport <WxH>", "Viewport size such as 390x844 or 1280x800").option("--dark", "Emulate prefers-color-scheme: dark").option("--reduced-motion", "Emulate prefers-reduced-motion: reduce").option("--inspect", "Output live DOM snapshot after steps").option(
  "--audit",
  "Audit current interacted DOM for live console, network, a11y & overflow issues"
).option("--no-stop-on-failure", "Continue remaining steps even after a failed assertion").option("--json", "Emit full structured JSON session feedback to stdout").action(async (url, options) => {
  await runSneak(url, options);
});
program.parseAsync(process.argv).catch((err) => {
  console.error(`
\u2717 [haunt] Fatal error: ${err.message}
`);
  process.exit(1);
});
