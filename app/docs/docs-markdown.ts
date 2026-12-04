/**
 * app/docs/docs-markdown.ts
 *
 * Full Markdown export of the HauntView Developer Manual.
 * Used by the "Copy page as Markdown" button for instant LLM and agent context ingestion.
 */

import { VERSION } from '../../src/version';

export const HAUNTVIEW_DOCS_MARKDOWN = `# HauntView Developer Manual (v${VERSION})

> Deterministic failure-mode resilience, accessibility, and visual chaos testing engine with Model Context Protocol (MCP) and CLI integration.
> Primary Support for Kiro IDE, Kiro Powers, and Terminal/CI Workflows.
> Hosted Service: https://hauntview.onrender.com
> GitHub: https://github.com/kingjethro999/hauntview
> GitHub Releases: https://github.com/kingjethro999/hauntview/releases
> CLI Installer: https://hauntview.onrender.com/install
> Agent Skill: npx skills add kingjethro999/hauntview
> Protocol Version: Model Context Protocol (MCP) 2024-11-05

---

## 1. Overview

HauntView photographs your website under 29 automated test profiles covering device compatibility, resilience, accessibility, internationalization, browser engines, performance, and environmental fault injection.

Every finding carries empirical proof: DOM snippets, bounding boxes, console logs, or pixelmatch visual diff plates. HauntView refuses to flag any defect it cannot prove.

---

## 2. Command-Line Interface (\`haunt\` / \`hauntview\`)

HauntView provides an official command-line interface distributed via GitHub Releases (do not use the frozen legacy npm package at \`v0.1.9\`):

\`\`\`bash
# macOS / Linux / WSL
curl -fsSL https://hauntview.onrender.com/install.sh | sh

# Windows (PowerShell)
# irm https://hauntview.onrender.com/install.ps1 | iex

# Install the HauntView skill for AI agents (Kiro, Claude Code, Cursor, Codex, etc.)
npx skills add kingjethro999/hauntview
\`\`\`

### 2.1 Basic Execution

\`\`\`bash
# Run all 29 test rites against any target URL
haunt http://localhost:3000
haunt https://example.com
\`\`\`

### 2.2 Direct Profile Flags & Targeted Runs

Run 1, 2, or 3 specific profiles directly without needing profile IDs or configuration:

\`\`\`bash
# Run specific profiles via direct flags
haunt http://localhost:3000 --mobile --desktop --offline --broken-links

# Run fault injection profiles
haunt https://example.com --image-failure --font-failure --js-disabled

# Run security and performance audits
haunt https://example.com --performance --security-hygiene
\`\`\`

### 2.3 Category Shortcut Flags

Run entire categories of tests with a single flag:

| Shortcut Flag | Description | Included Profiles |
| :--- | :--- | :--- |
| \`--a11y\`, \`--accessibility\` | All accessibility audits | \`a11y-screenreader\`, \`a11y-keyboard\`, \`a11y-visual\`, \`a11y-cognitive\` |
| \`--resilience\` | Resilience and degradation rites | \`offline\`, \`broken-links\`, \`network-resilience\`, \`form-resilience\` |
| \`--devices\` | Responsive viewports | \`mobile\`, \`tablet\`, \`desktop\`, \`mobile-iphone15\`, \`mobile-android\`, \`tablet-ipad\`, \`desktop-1080p\`, \`desktop-4k\` |
| \`--browsers\` | Browser engine compatibility | \`browser-webkit\`, \`browser-firefox\`, \`browser-edge\`, \`browser-legacy\` |
| \`--i18n\` | Internationalization rites | \`i18n-rtl\`, \`i18n-cjk\`, \`i18n-mixed\` |
| \`--faults\` | Environmental fault injection | \`image-failure\`, \`font-failure\`, \`js-disabled\`, \`reduced-motion\` |

\`\`\`bash
# Examples:
haunt https://example.com --a11y
haunt https://example.com --resilience
haunt https://example.com --browsers
\`\`\`

### 2.4 Tag-Based Filtering

\`\`\`bash
# Comma-separated tags or profile IDs
haunt https://example.com --tag mobile,resilience
haunt https://example.com --tags devices,faults
\`\`\`

### 2.5 Non-Interactive & CI/CD Pipeline Automation

\`\`\`bash
haunt https://example.com \\
  --output zip,html \\
  --out-dir ./reports \\
  --concurrency \\
  --concurrency-amount 2 \\
  --yes
\`\`\`

#### CLI Flags Reference

| Flag | Short | Description | Default |
| :--- | :--- | :--- | :--- |
| \`--output <formats>\` | \`-o\` | Comma-separated formats (\`zip\`, \`html\`, \`md\`, \`json\`, \`sarif\`) | From saved config (\`zip,html\`) |
| \`--sarif\` | | Also emit SARIF 2.1.0 output | False |
| \`--fail-on <level>\` | | CI quality gate threshold (\`error\`, \`warning\`, \`info\`, \`none\`) | Error (when gated) |
| \`--min-score <n>\` | | Fail CI gate if resilience score is below \`0-100\` | Unset |
| \`--config <path>\` | | Explicit \`.hauntrc.json\` suppression/gate config | Auto-discovered |
| \`--out-dir <path>\` | \`-d\` | Destination directory (\`.\`, \`~\`, or absolute path) | From saved config (\`.\`) |
| \`--profiles <ids>\` | \`-p\` | Comma-separated profile IDs to execute | All 36 profiles |
| \`--concurrency\` | \`-c\` | Enable concurrent profile execution | From saved config |
| \`--no-concurrency\` | | Force sequential profile execution | False |
| \`--concurrency-amount <n>\` | \`-a\` | Worker pool concurrency limit | From saved config (\`2\`) |
| \`--interactive\` | \`-i\` | Prompt for output formats interactively | False |
| \`--yes\` | \`-y\` | Non-interactive mode, skip prompts | False |

### 2.6 Multi-Page Crawling (\`haunt crawl\` / \`haunt prowl\`) & Interactive Agent Sessions (\`haunt sneak\`)

\`\`\`bash
# Crawl up to 15 same-origin routes at depth 2
haunt crawl https://example.com --max-pages 15 --max-depth 2 --fail-on error

# Stateful interactive step session with live console/network deltas & DOM audit
haunt sneak https://example.com/checkout \\
  --step "fill:#email=user@test.dev" \\
  --step "click:#submit" \\
  --step "assert:no-console-errors" \\
  --audit
\`\`\`

### 2.7 CLI Setup & Diagnostics

\`\`\`bash
# Interactive setup wizard to configure defaults
haunt setup

# View currently saved configuration
haunt setup --show

# Reset configuration to factory defaults
haunt setup --reset

# System diagnostics (Node version, browsers, hardware capability)
haunt doctor

# Self-update to the latest GitHub Release
haunt self-update
# (Aliases: haunt update, haunt upgrade)
\`\`\`

### 2.8 Exit Codes

- **\`0\`**: Success. All requested profiles executed and zero error-severity findings were discovered.
- **\`1\`**: Test failure. One or more error-severity findings were discovered (ideal for CI test gates).
- **\`2\`**: Fatal error. URL safety violation, unhandled exception, or missing permissions.

---

## 3. The 36 Testing Profiles

### Device Compatibility (8 Profiles)
- **\`mobile\`**: Canonical mobile viewport (390×844, 48px touch target validation).
- **\`desktop\`**: Canonical desktop viewport (1280×800).
- **\`tablet\`**: Canonical tablet viewport (820×1180, 44px touch target validation).
- **\`mobile-iphone15\`**: Apple iPhone 15 Pro (390×844 @3x DPR).
- **\`mobile-android\`**: Samsung Galaxy S23 (360×800 @2x DPR).
- **\`tablet-ipad\`**: Apple iPad Pro 12.9" (1024×1366 @2x DPR).
- **\`desktop-1080p\`**: Standard 1080p Full HD viewport (1920×1080).
- **\`desktop-4k\`**: High-resolution 4K UHD viewport (3840×2160).

### Resilience & Fault Tolerance (4 Profiles)
- **\`offline\`**: Loads page, severs network, inspects service worker and offline fallback.
- **\`broken-links\`**: Crawls same-origin anchor hrefs (cap 100) for 404/410/5xx status codes.
- **\`network-resilience\`**: Aborts all fetch and XHR requests; verifies page degrades gracefully.
- **\`form-resilience\`**: Submits empty and invalid forms; checks for visible validation feedback.

### Accessibility Standards (4 Profiles)
- **\`a11y-visual\`**: Evaluates color contrast (WCAG AA 4.5:1) with recursive alpha compositing.
- **\`a11y-keyboard\`**: Validates tab sequence, visible focus rings, and detects focus traps.
- **\`a11y-screenreader\`**: Audits ARIA roles, skip-to-main content links, and heading hierarchies.
- **\`a11y-cognitive\`**: Checks reading complexity, visual clutter, and motion thresholds.

### Internationalization (3 Profiles)
- **\`i18n-rtl\`**: Right-to-Left Arabic (ar-SA) layout, mirrored navigation, and numeral formats.
- **\`i18n-cjk\`**: Japanese (ja-JP) CJK font stack rendering and word-break boundary behavior.
- **\`i18n-mixed\`**: Mixed script support (Hindi Devanagari + Latin numerals and punctuation).

### Browser Engines & Compatibility Modes (10 Profiles)
- **\`browser-webkit\`**: Safari / WebKit engine compatibility.
- **\`browser-firefox\`**: Mozilla Firefox Gecko engine rendering.
- **\`browser-edge\`**: Microsoft Edge Chromium compatibility.
- **\`browser-legacy\`**: Legacy browser CSS Custom Properties and Grid fallbacks.
- **\`browser-mobile-safari\`**: iOS WebKit checks (\`<16px\` input zoom triggers, \`100vh\`, safe-area padding).
- **\`browser-dark-mode\`**: Emulated \`prefers-color-scheme: dark\` contrast and light-surface flash detection.
- **\`browser-forced-colors\`**: Windows High Contrast (\`forced-colors: active\`) borders, SVGs, and focus outlines.
- **\`browser-zoom-reflow\`**: WCAG 1.4.10 320px viewport reflow and 200% font-scale clipping checks.
- **\`browser-privacy-strict\`**: Blocks \`localStorage\`, \`sessionStorage\`, and cookies to expose uncaught privacy crashes.
- **\`browser-print\`**: Emulates \`@media print\` to catch hidden body content and invisible print typography.

### Performance, Console & Security (3 Profiles)
- **\`performance\`**: Core Web Vitals (FCP < 1.8s, LCP < 2.5s, CLS < 0.1) and render-blocking scripts.
- **\`console-errors\`**: Uncaught runtime page exceptions and console error telemetry.
- **\`security-hygiene\`**: HTTP headers audit (CSP, HSTS, X-Frame-Options, X-Content-Type-Options).

### Environmental Chaos (4 Profiles)
- **\`image-failure\`**: Blocks 100% of image requests; checks for missing alt attributes and layout shift.
- **\`font-failure\`**: Blocks 100% of web fonts; verifies fallback font substitution and FOUT/FOIT.
- **\`js-disabled\`**: Completely disables JavaScript execution; verifies meaningful content and <noscript>.
- **\`reduced-motion\`**: Sets prefers-reduced-motion: reduce; flags unhalted CSS/JS animations.

---

## 4. Connecting Your Agent (Kiro First)

Connect your AI coding agent to HauntView over the Model Context Protocol (MCP). Kiro is the primary client; every other MCP client works too.

### 4.1 Option A: Install the AI Agent Skill (\`npx skills\`)

Install the detailed HauntView skill (\`skills/hauntview/\`) into Kiro, Claude Code, Cursor, Codex, Antigravity, Windsurf, or any open Agent Skills client:

\`\`\`bash
npx skills add kingjethro999/hauntview
\`\`\`

### 4.2 Option B: Install as a Kiro Power (Recommended for Kiro IDE)
1. In Kiro IDE, open the **Powers** sidebar and click **Add Custom Power**.
2. Select **Import power from GitHub**.
3. Paste repository URL: \`https://github.com/kingjethro999/hauntview\`
4. Confirm installation.

#### Included Kiro Agent Skills
- **\`haunt-a-website\`**: Automatically activated when asking Kiro to test a website or check for failure modes.
- **\`exorcise-findings\`**: Automatically activated when asking Kiro to fix or patch findings discovered in reports.
- **\`setup\`**: Configures environment, Playwright browsers, and local defaults.

### 4.3 Option C: Workspace MCP Configuration (\`.kiro/settings/mcp.json\`)
\`\`\`json
{
  "mcpServers": {
    "hauntview": {
      "command": "pnpm",
      "args": ["mcp"],
      "disabled": false
    }
  }
}
\`\`\`

### 4.4 Remote HTTP / SSE (Hosted)

Connect any MCP client over Server-Sent Events directly to the hosted engine — no local install.

\`\`\`json
{
  "mcpServers": {
    "hauntview-remote": {
      "url": "https://hauntview.onrender.com/api/mcp"
    }
  }
}
\`\`\`

### 4.5 Cursor (\`.cursor/mcp.json\`)

\`\`\`json
{
  "mcpServers": {
    "hauntview": {
      "command": "node",
      "args": ["/absolute/path/to/hauntview/dist/cli.js"]
    }
  }
}
\`\`\`

### 4.6 Windsurf (\`~/.codeium/windsurf/mcp_config.json\`)

\`\`\`json
{
  "mcpServers": {
    "hauntview": {
      "command": "pnpm",
      "args": ["--prefix", "/absolute/path/to/hauntview", "mcp"]
    }
  }
}
\`\`\`

### 4.7 VS Code (\`.vscode/mcp.json\`)

\`\`\`json
{
  "servers": {
    "hauntview": {
      "type": "stdio",
      "command": "pnpm",
      "args": ["mcp"]
    }
  }
}
\`\`\`

### 4.8 Remote URL vs. Stdio Subprocess

| Transport | Best for | Trade-off |
| :--- | :--- | :--- |
| Remote URL (SSE) | Zero local dependencies; streams diagnostics from the hosted engine | Runs in the cloud sandbox, one rite at a time |
| Stdio subprocess | Spawns a local Node.js process inside your IDE | Needs Node 22 + browsers locally; no cloud round-trips and full parallel execution |

---

## 5. Model Context Protocol Tools Reference

HauntView registers 14 tools on the MCP server:

1. **\`list-test-profiles\`**: Returns all 36 testing profiles, viewports, and timeout matrices.
2. **\`run-test-profile\`**: Executes testing profiles against a URL. Arguments: \`url\` (required), \`profileId\` or \`profiles[]\`, \`concurrency\`.
3. **\`get-run-status\`**: Checks execution progress and severity counters for an active or completed run.
4. **\`get-latest-report\`**: Retrieves the full structured JSON report from the most recent run.
5. **\`compare-runs\`**: Computes visual and finding regressions between two runs (\`runId1\`, \`runId2\`).
6. **\`export-report\`**: Generates HTML Grimoire, Markdown, JSON, or SARIF 2.1.0 exports.
7. **\`list-runs\`**: Lists persisted runs with severity, date, and URL filters.
8. **\`get-run-findings\`**: Queries evidence-backed findings for a run by severity, category, or profile ID.
9. **\`crawl-site\`**: Multi-page same-origin BFS crawler ("The Prowl") with site-wide deduplication and \`worstPages\` ranking.
10. **\`sneak-start\`**: Opens a stateful interactive Playwright session ("The Sneak") with live console and network capture.
11. **\`sneak-act\`**: Executes deterministic actions (\`click\`, \`fill\`, \`type\`, \`press\`, \`select\`, \`hover\`, \`scroll\`, \`wait\`, \`assert\`, \`goto\`, \`screenshot\`, \`snapshot\`) with per-step telemetry deltas.
12. **\`sneak-inspect\`**: Extracts live DOM landmarks, interactive selectors, horizontal overflow, and sanitized text preview.
13. **\`sneak-audit\`**: Audits the current interacted DOM without reloading, returning evidence-backed findings and a resilience score.
14. **\`sneak-close\`**: Closes a specific or all active Sneak sessions.

---

## 6. Local Development

\`\`\`bash
# 1. Clone repository
git clone https://github.com/kingjethro999/hauntview.git
cd hauntview

# 2. Install dependencies (Node 22 LTS + pnpm recommended)
pnpm install

# 3. Start local development server (Victorian Parlour UI at http://localhost:3000)
pnpm dev

# 4. Run test suites (unit, property, & live browser integration)
pnpm test

# 5. Build standalone CLI bundle
node scripts/build-cli.mjs

# 6. Typecheck and lint
pnpm run typecheck
pnpm run lint
\`\`\`
`;
