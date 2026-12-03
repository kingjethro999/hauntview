/**
 * BrowserPool - Manages Playwright browser instances and page lifecycle
 * Handles browser instance pooling, page reuse, and resource cleanup
 */

import { Browser, BrowserContext, Page } from 'playwright';
import { BrowserPoolConfig, ProfileContext } from '../types';

interface PooledBrowser {
  browser: Browser;
  pages: Page[];
  activePages: Set<Page>;
  lastUsed: number;
}

interface PooledPage {
  page: Page;
  context: BrowserContext;
  profileContext?: ProfileContext;
  inUse: boolean;
  lastUsed?: number;
}

export class BrowserPool {
  private browsers: Map<string, PooledBrowser> = new Map();
  private pagePool: PooledPage[] = [];
  private pendingCloses: Set<Promise<void>> = new Set();
  private config: Required<Omit<BrowserPoolConfig, 'launchOptions'>> & {
    launchOptions?: Record<string, unknown>;
  };
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(config: Partial<BrowserPoolConfig> = {}) {
    this.config = {
      maxBrowsers: config.maxBrowsers ?? 6,
      maxPagesPerBrowser: config.maxPagesPerBrowser ?? 10,
      idleTimeout: config.idleTimeout ?? 30000,
      launchOptions: config.launchOptions,
    };

    // Start cleanup interval
    this.startCleanupInterval();
  }

  /**
   * Acquire a page from the pool or create a new one
   */
  async acquirePage(
    browserKey: string,
    profileContext: ProfileContext,
    playwrightBrowser: Browser
  ): Promise<Page> {
    let pooledBrowser = this.browsers.get(browserKey);
    if (!pooledBrowser) {
      this.registerBrowser(browserKey, playwrightBrowser);
      pooledBrowser = this.browsers.get(browserKey)!;
    }

    // Clean up closed pages
    pooledBrowser.pages = pooledBrowser.pages.filter((p) => !p.isClosed());
    for (const p of pooledBrowser.activePages) {
      if (p.isClosed()) {
        pooledBrowser.activePages.delete(p);
      }
    }

    // If active pages count exceeds limit, clean up idle pages
    if (pooledBrowser.pages.length >= this.config.maxPagesPerBrowser) {
      const idlePages = this.pagePool.filter((p) => !p.inUse);
      for (const idle of idlePages) {
        try {
          if (!idle.page.isClosed()) {
            await idle.page.close();
          }
          await idle.context.close();
        } catch {
          // Already closed
        }
        this.pagePool = this.pagePool.filter((p) => p !== idle);
        pooledBrowser.pages = pooledBrowser.pages.filter((p) => p !== idle.page);
        pooledBrowser.activePages.delete(idle.page);
      }
    }

    const context = await playwrightBrowser.newContext({
      viewport: {
        width: profileContext.viewport.width,
        height: profileContext.viewport.height,
      },
      ...(profileContext.viewport.deviceScaleFactor !== undefined
        ? { deviceScaleFactor: profileContext.viewport.deviceScaleFactor }
        : {}),
      isMobile: profileContext.viewport.isMobile,
      hasTouch: profileContext.viewport.hasTouch,
      userAgent: profileContext.userAgent,
      locale: profileContext.locale,
      timezoneId: profileContext.timezone,
    });

    const page = await context.newPage();
    const pooledPage: PooledPage = {
      page,
      context,
      profileContext,
      inUse: true,
      lastUsed: Date.now(),
    };

    pooledBrowser.pages.push(page);
    pooledBrowser.activePages.add(page);
    this.pagePool.push(pooledPage);

    page.on('close', () => {
      pooledBrowser?.activePages.delete(page);
    });

    return page;
  }

  /**
   * Release a page back to the pool
   */
  releasePage(page: Page): void {
    const pooledPageIndex = this.pagePool.findIndex((p) => p.page === page);
    if (pooledPageIndex !== -1) {
      const [pooledPage] = this.pagePool.splice(pooledPageIndex, 1);
      pooledPage.inUse = false;

      // Close page and context asynchronously and track settlement so closeAll() never races
      const closeTask = Promise.all([
        !page.isClosed() ? page.close().catch(() => {}) : Promise.resolve(),
        pooledPage.context.close().catch(() => {}),
      ])
        .then(() => undefined)
        .finally(() => {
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
  async flushPendingCloses(): Promise<void> {
    if (this.pendingCloses.size === 0) return;
    await Promise.allSettled(Array.from(this.pendingCloses));
  }

  /**
   * Register a browser instance
   */
  registerBrowser(key: string, browser: Browser): void {
    // 1. Clean up any browsers that are no longer connected
    for (const [existingKey, entry] of this.browsers.entries()) {
      if (!entry.browser.isConnected()) {
        this.browsers.delete(existingKey);
      }
    }

    if (this.browsers.has(key)) {
      const existing = this.browsers.get(key)!;
      existing.browser = browser;
      existing.lastUsed = Date.now();
      return;
    }

    // 2. If at capacity, gracefully evict the least recently used browser with no active pages
    if (this.browsers.size >= this.config.maxBrowsers) {
      let oldestKey: string | null = null;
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
          toEvict?.browser.close().catch(() => {});
        } catch {
          // Ignore close error during eviction
        }
        this.browsers.delete(oldestKey);
      }
    }

    // 3. Dynamic headroom: if all existing browsers have active pages,
    // gracefully expand pool capacity instead of aborting the test suite
    if (this.browsers.size >= this.config.maxBrowsers) {
      this.config.maxBrowsers = this.browsers.size + 2;
    }

    this.browsers.set(key, {
      browser,
      pages: [],
      activePages: new Set(),
      lastUsed: Date.now(),
    });
  }

  /**
   * Close all resources in the pool
   */
  async closeAll(): Promise<void> {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }

    await this.flushPendingCloses();

    // Close all pages
    for (const pooledPage of this.pagePool) {
      try {
        await pooledPage.context.close();
      } catch {
        // Already closed
      }
    }

    // Close all browsers
    for (const pooledBrowser of this.browsers.values()) {
      try {
        await pooledBrowser.browser.close();
      } catch {
        // Already closed
      }
    }

    this.pagePool = [];
    this.browsers.clear();
  }

  /**
   * Get pool statistics
   */
  getStats(): {
    totalBrowsers: number;
    totalPages: number;
    activePages: number;
    availablePages: number;
  } {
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
      availablePages: totalPages - activePages,
    };
  }

  /**
   * Start periodic cleanup of idle resources
   */
  private startCleanupInterval(): void {
    this.cleanupInterval = setInterval(() => {
      this.cleanupIdleResources();
    }, 10000); // Check every 10 seconds

    // Unref to not keep process alive
    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref();
    }
  }

  /**
   * Clean up idle pages and browsers
   */
  private async cleanupIdleResources(): Promise<void> {
    const now = Date.now();

    // Remove idle pages
    const idlePages = this.pagePool.filter(
      (p) => !p.inUse && now - (p.lastUsed || now) > this.config.idleTimeout
    );

    for (const pooledPage of idlePages) {
      try {
        await pooledPage.context.close();
        this.pagePool = this.pagePool.filter((p) => p !== pooledPage);
      } catch {
        // Already closed
      }
    }

    // Remove idle browsers
    for (const [key, pooledBrowser] of this.browsers.entries()) {
      const isIdle =
        pooledBrowser.activePages.size === 0 &&
        now - pooledBrowser.lastUsed > this.config.idleTimeout;

      if (isIdle) {
        try {
          await pooledBrowser.browser.close();
          this.browsers.delete(key);

          // Clean up associated pages
          this.pagePool = this.pagePool.filter((p) => !pooledBrowser.pages.includes(p.page));
        } catch {
          // Already closed
        }
      }
    }
  }
}
