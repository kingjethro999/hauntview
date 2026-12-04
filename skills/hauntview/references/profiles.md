# HauntView 36 Testing Profiles Reference

HauntView ships **36 distinct Playwright testing profiles ("rites")** organized into six categories. Every finding emitted by any profile must include at least one verified evidence item (`screenshot`, `dom`, `request`, `header`, `metric`, `axe`, or `console`).

---

## Category Shortcut Flags & Tags

Pass any shortcut flag directly or combine via `--tag <a,b>`:

| CLI Shortcut Flag           | `--tag` Name            | Included Profile IDs                                                                                                                                                                                           |
| :-------------------------- | :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--devices`                 | `devices`               | `mobile`, `tablet`, `desktop`, `mobile-iphone15`, `mobile-android`, `tablet-ipad`, `desktop-1080p`, `desktop-4k`                                                                                               |
| `--a11y`, `--accessibility` | `a11y`, `accessibility` | `a11y-screenreader`, `a11y-keyboard`, `a11y-visual`, `a11y-cognitive`                                                                                                                                          |
| `--resilience`              | `resilience`            | `offline`, `broken-links`, `network-resilience`, `form-resilience`                                                                                                                                             |
| `--faults`                  | `faults`                | `image-failure`, `font-failure`, `js-disabled`, `reduced-motion`                                                                                                                                               |
| `--browsers`                | `browsers`              | `browser-webkit`, `browser-firefox`, `browser-edge`, `browser-legacy`, `browser-mobile-safari`, `browser-dark-mode`, `browser-forced-colors`, `browser-zoom-reflow`, `browser-privacy-strict`, `browser-print` |
| `--i18n`                    | `i18n`                  | `i18n-rtl`, `i18n-cjk`, `i18n-mixed`                                                                                                                                                                           |
| `--security`                | `security`              | `security-hygiene`                                                                                                                                                                                             |

---

## Complete 36-Profile Catalog

### 1. Device & Viewport Profiles (8)

| Profile ID        | Direct CLI Flag     | Viewport / DPR | What It Checks                                                                  |
| :---------------- | :------------------ | :------------- | :------------------------------------------------------------------------------ |
| `mobile`          | `--mobile`          | 390×844        | Canonical mobile layout, horizontal overflow, 48px touch targets, readable text |
| `tablet`          | `--tablet`          | 820×1180       | Canonical tablet layout, 44px touch targets, responsive wrapping                |
| `desktop`         | `--desktop`         | 1280×800       | Canonical desktop layout and baseline capture                                   |
| `mobile-iphone15` | `--mobile-iphone15` | 390×844 @3x    | iPhone 15 Pro touch targets, safe-area layout, font sizing                      |
| `mobile-android`  | `--mobile-android`  | 360×800 @2x    | Samsung Galaxy S23 narrow-width overflow and touch targets                      |
| `tablet-ipad`     | `--tablet-ipad`     | 1024×1366 @2x  | iPad Pro 12.9" viewport-fit, double-tap delay, landscape overflow               |
| `desktop-1080p`   | `--desktop-1080p`   | 1920×1080      | Full HD layout shift and container scaling                                      |
| `desktop-4k`      | `--desktop-4k`      | 3840×2160      | 4K UHD high-DPI images, typography legibility, ultra-wide container bounds      |

### 2. Accessibility Profiles (4)

| Profile ID          | Direct CLI Flag       | What It Checks                                                                                     |
| :------------------ | :-------------------- | :------------------------------------------------------------------------------------------------- |
| `a11y-screenreader` | `--a11y-screenreader` | Document `lang`, landmark regions, heading hierarchy, skip-to-main link, ARIA roles                |
| `a11y-keyboard`     | `--a11y-keyboard`     | Tab sequence, positive `tabindex`, non-semantic clickables, visible focus rings, focus traps       |
| `a11y-visual`       | `--a11y-visual`       | WCAG AA color contrast (4.5:1) with recursive alpha compositing, color-only state, `forced-colors` |
| `a11y-cognitive`    | `--a11y-cognitive`    | DOM/form complexity, autoplay media, readability and visual clutter thresholds                     |

### 3. Internationalization Profiles (3)

| Profile ID   | Direct CLI Flag | Locale  | What It Checks                                                                       |
| :----------- | :-------------- | :------ | :----------------------------------------------------------------------------------- |
| `i18n-rtl`   | `--i18n-rtl`    | `ar-SA` | `dir="rtl"` behavior, logical CSS properties, mirrored navigation, Arabic font stack |
| `i18n-cjk`   | `--i18n-cjk`    | `ja-JP` | CJK glyph font stack, line-breaking / word-break overflow, ruby annotations          |
| `i18n-mixed` | `--i18n-mixed`  | `hi-IN` | Mixed-script Devanagari + Latin rendering, ligatures, diacritics                     |

### 4. Browser Compatibility & Mode Profiles (10)

| Profile ID               | Direct CLI Flag                  | Engine / Mode     | What It Checks                                                                                                |
| :----------------------- | :------------------------------- | :---------------- | :------------------------------------------------------------------------------------------------------------ |
| `browser-webkit`         | `--browser-webkit`, `--webkit`   | WebKit            | Safari/WebKit rendering baseline and console errors                                                           |
| `browser-firefox`        | `--browser-firefox`, `--firefox` | Gecko             | `-webkit-*` properties without standard fallbacks, Gecko runtime errors                                       |
| `browser-edge`           | `--browser-edge`, `--edge`       | Blink / Edge      | Native Microsoft Edge (`channel: 'msedge'` on Windows), Windows High Contrast (`forced-colors`), PWA manifest |
| `browser-legacy`         | `--browser-legacy`               | Legacy compat     | CSS custom properties, CSS Grid fallbacks, ES6+ syntax in inline scripts                                      |
| `browser-mobile-safari`  | `--browser-mobile-safari`        | iOS WebKit        | Inputs with font-size `<16px` auto-zoom, `100vh`, `safe-area-inset-bottom`, horizontal overflow               |
| `browser-dark-mode`      | `--browser-dark-mode`            | Dark color scheme | `prefers-color-scheme: dark` contrast & light-surface flash leaks                                             |
| `browser-forced-colors`  | `--browser-forced-colors`        | Forced Colors     | `forced-colors: active` High Contrast borders, SVG `currentColor`, focus outlines                             |
| `browser-zoom-reflow`    | `--browser-zoom-reflow`          | 320px / 200%      | WCAG 1.4.10 320px viewport reflow overflow & 200% font-scale clipping                                         |
| `browser-privacy-strict` | `--browser-privacy-strict`       | Strict Privacy    | Denies `localStorage`/`sessionStorage`/`cookies` to detect uncaught `SecurityError` crashes                   |
| `browser-print`          | `--browser-print`                | `@media print`    | Detects hidden `display: none` print bodies, low-contrast text, missing print href cues                       |

### 5. Resilience & Fault Injection Profiles (8)

| Profile ID           | Direct CLI Flag        | Severity Range     | What It Checks                                                                                              |
| :------------------- | :--------------------- | :----------------- | :---------------------------------------------------------------------------------------------------------- |
| `image-failure`      | `--image-failure`      | `warning` / `info` | Blocks 100% of image requests; flags missing `alt` attributes and missing width/height causing layout shift |
| `font-failure`       | `--font-failure`       | `warning`          | Blocks 100% of web fonts; measures fallback font layout shift (FOUT/FOIT)                                   |
| `js-disabled`        | `--js-disabled`        | `warning` / `info` | Disables JavaScript; checks for blank content vs. SSR / `<noscript>` fallback                               |
| `reduced-motion`     | `--reduced-motion`     | `warning`          | Emulates `prefers-reduced-motion: reduce`; flags CSS/JS animations still running                            |
| `offline`            | `--offline`            | `info`             | Severs network after load; checks service worker registration and offline fallback                          |
| `broken-links`       | `--broken-links`       | `warning` / `info` | Probes same-origin anchor `href`s (capped at 100) for 404/410/5xx (`warning`) or 401/403/429 (`info`)       |
| `network-resilience` | `--network-resilience` | `warning`          | Aborts XHR/fetch requests; verifies graceful error states instead of crashes or blank views                 |
| `form-resilience`    | `--form-resilience`    | `warning` / `info` | Submits empty/invalid forms; checks for visible validation feedback (`heuristic` confidence)                |

### 6. Analysis & Security Profiles (3)

| Profile ID         | Direct CLI Flag                    | What It Checks                                                                                                |
| :----------------- | :--------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| `security-hygiene` | `--security-hygiene`, `--security` | CSP, HSTS, `X-Frame-Options` (`warning`), `X-Content-Type-Options`, `Referrer-Policy` (`info`), mixed content |
| `performance`      | `--performance`                    | Core Web Vitals (FCP < 1.8s, LCP < 2.5s, CLS < 0.1, TTFB), resource timing, render-blocking scripts           |
| `console-errors`   | `--console-errors`                 | Uncaught JavaScript exceptions, console errors, and failed network responses                                  |

---

## Evidence Contract & Severity Policy

- **Evidence types:** `screenshot`, `dom`, `request`, `header`, `metric`, `axe`, `console`.
- **Severity levels:**
  - `serious` (UI lore: **Scream**) — concrete breakage or WCAG serious failure.
  - `warning` (UI lore: **Chill**) — resilience degradation, missing security headers, or layout shift.
  - `info` (UI lore: **Whisper**) — informational observation or inconclusive probe (e.g., HTTP 401/403/429, no service worker).
- **Confidence levels:**
  - `observed` — directly seen in DOM, HTTP status, headers, or console.
  - `measured` — quantitative metric compared against an explicit threshold.
  - `heuristic` — inferred pattern (e.g., empty form submit). **Invariant:** `heuristic` findings can **never** exceed `warning` severity.
