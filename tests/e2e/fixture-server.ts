import * as http from 'node:http';
import type { AddressInfo } from 'node:net';

export interface FixtureServerHandle {
  url: string;
  close: () => Promise<void>;
}

const ROUTES: Record<string, string> = {
  '/': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>HauntView Fixture Home</title>
    <style>
      body { font-family: system-ui, sans-serif; color: #111827; background: #ffffff; margin: 0; padding: 16px; }
      nav a { display: inline-block; margin-right: 12px; padding: 12px 16px; }
    </style>
  </head>
  <body>
    <main>
      <h1>HauntView Fixture App</h1>
      <nav aria-label="Primary">
        <a href="/about">About</a>
        <a href="/checkout">Checkout</a>
        <a href="/dark-broken">Dark Broken</a>
        <a href="/storage-crash">Storage Crash</a>
        <a href="/print-broken">Print Broken</a>
        <a href="/reflow-broken">Reflow Broken</a>
        <a href="/mobile-zoom">Mobile Zoom</a>
      </nav>
    </main>
  </body>
</html>`,

  '/about': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>About Fixture</title>
    <style>
      body { font-family: system-ui, sans-serif; color: #111827; background: #ffffff; padding: 16px; }
    </style>
  </head>
  <body>
    <main>
      <h1>About HauntView Fixture</h1>
      <p>Accessible secondary page for crawl discovery.</p>
      <a href="/">Home</a>
    </main>
  </body>
</html>`,

  '/checkout': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Checkout Fixture</title>
    <style>
      body { font-family: system-ui, sans-serif; color: #111827; background: #ffffff; padding: 16px; }
      button, input { min-height: 44px; padding: 8px 12px; }
    </style>
  </head>
  <body>
    <main>
      <h1>Checkout</h1>
      <form id="checkout-form">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" value="" />
        <button id="pay-btn" type="button">Complete Order</button>
        <button id="boom-btn" type="button">Trigger Crash</button>
      </form>
      <p id="status" role="status"></p>
      <img id="missing-alt-preview" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="20" height="20" />
    </main>
    <script>
      document.getElementById('pay-btn').addEventListener('click', function () {
        var email = document.getElementById('email').value;
        document.getElementById('status').textContent = 'Order Confirmed for ' + email;
      });
      document.getElementById('boom-btn').addEventListener('click', function () {
        console.error('Checkout script crash');
      });
    </script>
  </body>
</html>`,

  '/dark-broken': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Dark Mode Broken Fixture</title>
    <style>
      body { color: #111111; background: #ffffff; }
      @media (prefers-color-scheme: dark) {
        body { color: #141414; background: #121212; }
        p { color: #141414; background: #121212; }
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Low contrast dark mode</h1>
      <p>Dark ink painted directly over dark canvas.</p>
    </main>
  </body>
</html>`,

  '/storage-crash': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Strict Privacy Crash Fixture</title>
  </head>
  <body>
    <main>
      <h1>Storage Unhandled Exception</h1>
      <script>
        // Deliberately access localStorage without try/catch to simulate privacy crash
        window.__storedSession = window.localStorage.getItem('haunt_session');
      </script>
    </main>
  </body>
</html>`,

  '/print-broken': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Print Broken Fixture</title>
    <style>
      @media print {
        body { display: none !important; }
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Receipt</h1>
      <p>This disappears when printed.</p>
    </main>
  </body>
</html>`,

  '/reflow-broken': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Zoom Reflow Broken Fixture</title>
    <style>
      body { margin: 0; }
      .rigid-table { width: 920px; height: 40px; background: #d1d5db; }
    </style>
  </head>
  <body>
    <main>
      <div class="rigid-table">Wide non-responsive element</div>
    </main>
  </body>
</html>`,

  '/mobile-zoom': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no, maximum-scale=1" />
    <title>Mobile Safari Zoom Locked</title>
    <style>
      .hero-vh { height: 100vh; }
      input { font-size: 12px; }
    </style>
  </head>
  <body>
    <main class="hero-vh">
      <h1>Pinch zoom blocked & iOS auto-zoom input</h1>
      <label for="ios-email">Email</label>
      <input id="ios-email" name="email" type="email" value="" />
      <button style="width: 16px; height: 16px;">Tiny</button>
    </main>
  </body>
</html>`,
};

export async function startFixtureServer(): Promise<FixtureServerHandle> {
  const server = http.createServer((req, res) => {
    const pathname = (req.url ?? '/').split('?')[0];
    const html = ROUTES[pathname];
    if (!html) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h1>Not Found</h1>');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const address = server.address() as AddressInfo;
  const url = `http://127.0.0.1:${address.port}`;

  return {
    url,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}
