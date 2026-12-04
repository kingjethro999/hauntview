# HauntView CLI, MCP & REST Integration Reference

## 1. CLI Installation & Updates (GitHub Releases)

Official HauntView CLI releases are distributed via GitHub Releases and served from `https://hauntview.onrender.com/install`. Do **not** use `npm install -g hauntview` (frozen at legacy `v0.1.9`).

### Install

**macOS / Linux / WSL:**

```sh
curl -fsSL https://hauntview.onrender.com/install.sh | sh
```

**Windows (PowerShell):**

```powershell
irm https://hauntview.onrender.com/install.ps1 | iex
```

**Smart auto-detecting endpoint (serves `.ps1` to PowerShell, `.sh` to curl/Unix):**

```sh
curl -fsSL https://hauntview.onrender.com/install | sh
```

**Pin a specific version or skip browsers (useful in CI):**

```sh
HAUNTVIEW_VERSION=v0.3.2 SKIP_PLAYWRIGHT_INSTALL=1 \
  curl -fsSL https://hauntview.onrender.com/install.sh | sh
```

### Update & Diagnostics

```sh
haunt doctor        # Verify Node >= 22.12, Playwright browsers, CPU/RAM concurrency limits
haunt setup         # Interactive wizard for default formats, output dir, concurrency
haunt setup --show  # Print saved config path and contents
haunt self-update   # Update to the latest GitHub Release (aliases: update, upgrade)
```

---

## 2. CLI Flags, Environment Variables & Exit Codes

### Core Flags

| Flag                       | Short | Purpose                                                              | Default                   |
| :------------------------- | :---- | :------------------------------------------------------------------- | :------------------------ |
| `--output <formats>`       | `-o`  | Comma-separated report formats: `zip`, `html`, `md`, `json`, `sarif` | Saved config (`zip,html`) |
| `--sarif`                  |       | Write SARIF 2.1.0 report alongside configured exports                | `false`                   |
| `--fail-on <level>`        |       | Quality gate severity threshold (`error`, `warning`, `info`, `none`) | Error (when gated)        |
| `--min-score <n>`          |       | Fail CI exit code if resilience score drops below `0-100`            | Unset                     |
| `--config <path>`          |       | Load `.hauntrc.json` / `haunt.config.json` suppressions & policies   | Auto-discovered           |
| `--out-dir <path>`         | `-d`  | Report output directory (`.`, `~`, or absolute path)                 | Saved config (`.`)        |
| `--profiles <ids>`         | `-p`  | Explicit comma-separated profile IDs                                 | All 36 profiles           |
| `--tag <tags>` / `--tags`  |       | Category tags or profile IDs (`a11y,resilience,mobile`)              | —                         |
| `--concurrency`            | `-c`  | Enable bounded parallel browser workers                              | Saved config (`false`)    |
| `--no-concurrency`         |       | Force sequential execution                                           | —                         |
| `--concurrency-amount <n>` | `-a`  | Worker count (clamped to `min(floor(cores/2), floor(ramGB/2), 8)`)   | `2`                       |
| `--interactive`            | `-i`  | Prompt interactively for output formats                              | `false`                   |
| `--yes`                    | `-y`  | Non-interactive CI mode (skip all prompts)                           | `false`                   |

### Environment Variables

| Variable                       | Effect                                                  |
| :----------------------------- | :------------------------------------------------------ |
| `HAUNT_ALLOW_PRIVATE=1`        | Allow testing private RFC 1918 / internal network IPs   |
| `HAUNT_CONCURRENCY=1`          | Enable concurrent execution by default                  |
| `HAUNT_CONCURRENCY_AMOUNT=<n>` | Default concurrent worker count (still hardware-capped) |
| `HAUNTVIEW_VERSION=vX.Y.Z`     | Pin installer release tag                               |
| `SKIP_PLAYWRIGHT_INSTALL=1`    | Skip automatic Chromium download during install         |

### Exit Codes

- `0` — All requested profiles ran with **zero error-severity findings** (`warning` and `info` allowed).
- `1` — One or more **error-severity findings** discovered (triggers CI gate failure).
- `2` — Fatal runtime error (invalid/blocked URL, missing permissions, crash).

### CI Example (GitHub Actions)

```yaml
- name: Install HauntView CLI
  run: curl -fsSL https://hauntview.onrender.com/install.sh | sh

- name: Run HauntView resilience & a11y gate
  run: |
    export PATH="$HOME/.local/bin:$PATH"
    haunt http://localhost:3000 --a11y --resilience --security -o json,md -d ./haunt-reports -y
```

---

## 3. MCP Server Integration

### Option A — Remote Hosted SSE (Zero Local Install)

Works with any MCP client that supports remote HTTP/SSE transport (sequential execution, 1 rite at a time):

```json
{
  "mcpServers": {
    "hauntview-remote": {
      "url": "https://hauntview.onrender.com/api/mcp"
    }
  }
}
```

### Option B — Local Stdio Subprocess (Full Speed & Localhost Access)

From a cloned HauntView repo (`pnpm install`):

- **Kiro (`.kiro/settings/mcp.json`)**:
  ```json
  {
    "mcpServers": {
      "hauntview": {
        "command": "pnpm",
        "args": ["mcp"],
        "disabled": false
      }
    }
  }
  ```
- **VS Code (`.vscode/mcp.json`)**:
  ```json
  {
    "servers": {
      "hauntview": {
        "type": "stdio",
        "command": "pnpm",
        "args": ["mcp"]
      }
    }
  }
  ```
- **Kiro Power (one-click):** Kiro IDE → **Powers** → **Add Custom Power** → **Import power from GitHub** → `https://github.com/kingjethro999/hauntview`.

### Multi-Page Crawling (`haunt crawl` / `haunt prowl`) & Interactive Mode (`haunt sneak`)

```sh
haunt crawl https://example.com --max-pages 15 --max-depth 2 --fail-on error --out ./crawl.json
haunt sneak https://example.com/checkout --step "fill:#email=a@b.com" --step "click:#submit" --step "assert:no-console-errors" --audit
```

### MCP Tool Contracts (14 Tools)

Every MCP tool responds with `{ ok: true, data }` or `{ ok: false, error: { code, message, hint } }`:

1. `list-test-profiles` — `{}` -> `{ total: 36, profiles: [{ id, name, description, viewport, timeout }] }`
2. `run-test-profile` — `{ url, profileId?, profiles?, concurrency?, concurrencyAmount? }` -> executes rite(s) and returns `runId` + structured report.
3. `get-run-status` — `{ runId }` -> progress & severity counters for a run.
4. `get-latest-report` — `{}` -> full structured JSON report of the most recent SQLite-persisted run.
5. `compare-runs` — `{ runId1, runId2 }` -> finding and visual regression diff between two runs.
6. `export-report` — `{ runId, format: "html" | "markdown" | "json" | "sarif" }` -> self-contained report or SARIF 2.1.0 payload.
7. `list-runs` — `{ limit?, urlContains?, hasErrors? }` -> browse stored run summaries.
8. `get-run-findings` — `{ runId, severity?, category?, profileId? }` -> filter evidence-backed findings.
9. `crawl-site` — `{ url, maxPages?, maxDepth?, profiles?, includePatterns?, excludePatterns?, concurrency? }` -> same-origin BFS crawler ("The Prowl") with site-wide deduplication & `worstPages`.
10. `sneak-start` — `{ url, browser?, viewport?, colorScheme?, reducedMotion?, locale?, timeoutMs? }` -> start stateful interactive Playwright session ("The Sneak").
11. `sneak-act` — `{ sessionId, action? | actions?, stopOnFailure? }` -> execute deterministic clicks, fills, assertions, waits, or screenshots with per-step console/network deltas.
12. `sneak-inspect` — `{ sessionId, captureScreenshot?, fullPage?, includeText? }` -> extract live DOM landmarks, interactive CSS selectors, overflow metrics, and text preview.
13. `sneak-audit` — `{ sessionId, checks? }` -> audit the current interacted DOM without reloading, returning evidence-backed findings and resilience score.
14. `sneak-close` — `{ sessionId? | closeAll? }` -> close one or all interactive Sneak sessions.

---

## 4. REST API

When running HauntView locally (`pnpm dev`) or targeting the hosted instance (`https://hauntview.onrender.com`):

```sh
curl -X POST http://localhost:3000/api/test \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com",
    "profiles": ["image-failure", "security-hygiene", "broken-links"],
    "includeScreenshots": true
  }'
```

_(Note: `concurrency: true` is rejected with HTTP `400` on `hauntview.onrender.com`.)_

---

## 5. Troubleshooting

| Symptom                                                        | Cause                                                                                         | Fix                                                                                      |
| :------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| `haunt: command not found` after install                       | `~/.local/bin` (Unix) or `%LOCALAPPDATA%\HauntView\bin` (Windows) not loaded in current shell | Open a new terminal or `export PATH="$HOME/.local/bin:$PATH"`                            |
| `browserType.launch: Executable doesn't exist`                 | Playwright browsers not installed                                                             | Run `npx playwright install chromium` (or `haunt doctor`)                                |
| Missing shared libraries on Linux (`libgtk-3`, `libgstreamer`) | OS packages required by Playwright Chromium/WebKit missing                                    | Run `sudo npx playwright install-deps`                                                   |
| `INVALID_URL` on local/staging IP                              | SSRF guard blocks private RFC 1918 addresses                                                  | Use `http://localhost:<port>` or set `HAUNT_ALLOW_PRIVATE=1` for authorized internal IPs |
| `HTTP 400` on `hauntview.onrender.com/api/test`                | `concurrency: true` sent to 512 MB hosted instance                                            | Omit `concurrency` on hosted runs or use the local CLI                                   |
| PowerShell script execution blocked on Windows                 | Restricted execution policy                                                                   | Run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned`                   |
