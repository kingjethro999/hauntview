# HauntView — Agent Guide

Local-first website resilience, accessibility, failure-mode and visual regression testing. "See what breaks before your users do." Built for Kiroween 2026.

## Stack

- **Next.js 16.5.0** (App Router) + React 19 + TypeScript (ESM) — see the auto-generated block below; this Next version has breaking changes, check `node_modules/next/dist/docs/` before writing Next.js code
- **Playwright** for browser automation; **@axe-core/playwright** for a11y
- **Zustand** + localStorage (web UI) / **better-sqlite3** (CLI, MCP, REST)
- **pixelmatch** for visual diffs, **zod** for contracts, **commander** for the CLI, **@modelcontextprotocol/server** for MCP
- Package manager: **pnpm** (Node ≥22.12). CLI bundle built with esbuild → `dist/cli.js`

## Commands

```bash
pnpm dev            # Next.js dev server on 127.0.0.1:3000
pnpm build          # build CLI bundle + next build
pnpm package:cli    # package GitHub Release tar.gz/zip + SHA256SUMS.txt
pnpm mcp            # MCP server (stdio) for Kiro
pnpm typecheck      # tsc --noEmit
pnpm lint           # eslint
pnpm format:check   # prettier
pnpm check          # typecheck + lint + format:check
pnpm test           # Jest unit & live integration tests
pnpm test:e2e       # Playwright e2e
pnpm presubmit      # full pre-submit gate
pnpm version:check  # verify VERSION file matches all carriers
pnpm version:bump   # bump version manually (husky pre-commit also does this)
pnpm browsers:install  # install Chromium/Firefox/WebKit
```

## Project layout

- `src/engine.ts` — `HauntViewEngine` orchestrator
- `src/core/` — BrowserPool, ScreenshotManager, FindingClassifier, ProfileManager, SiteCrawler ("The Prowl"), SneakSessionManager ("The Sneak"), ResilienceScorer, QualityGate, SuppressionEngine, ProjectConfig, VisualDiff, report-store (SQLite), system-capability, concurrency-resolver, platform abstractions
- `src/profiles/` — 36 test profiles (device viewports, a11y, i18n, browser compatibility & engines, resilience rites)
- `src/cli/` — `haunt` CLI: runner, crawl-runner (`crawl`/`prowl`), sneak-runner (`sneak`), setup wizard, doctor, config, self-update
- `src/mcp/` — 14-tool MCP server (stdio / Streamable HTTP, including `crawl-site` and `sneak-*` interactive tools)
- `src/reports/` — HTML / Markdown / JSON / SARIF 2.1.0 / Zip export pipeline
- `src/types/` — Zod contracts, `CanonicalFinding`, finding-utils
- `app/` — Next.js "Victorian Parlour" web UI + `/api/test`, `/install`, `/install.sh`, `/install.ps1` routes
- `install.sh` / `install.ps1` — Official cross-platform CLI installers (pull from GitHub Releases)
- `skills/hauntview/` — Installable AI Agent Skill (`npx skills add kingjethro999/hauntview`)
- `plugin.json` / `mcp.json` — Root Agent Plugins 1.0.0 / Kiro Power manifest (Streamable HTTP MCP)
- `power/` — Mirrored Kiro Power packaging (plugin.json, mcp.json, skills)
- `docs/` — ARCHITECTURE.md, CLI.md, CONCURRENCY.md, CONTRACTS.md, DEMO_SCRIPT.md, DEVPOST_STORY.md

## Invariants — do not break these

1. **Evidence contract**: every finding must carry ≥1 verified evidence item (`screenshot`, `dom`, `request`, `header`, `metric`, `axe`, `console`). Never emit an unproven finding.
2. **Severity policy**: findings with `heuristic` confidence may never exceed `warning` severity.
3. **Dual storage**: web UI history lives in browser localStorage via Zustand persist (`src/lib/client/crypt-store.ts`) — never import `zustand`, `window`, or DOM APIs into `src/` headless code (CLI/MCP/REST share it). Headless runs persist to SQLite at `.hauntview/data/hauntview.db`.
4. **Concurrency**: opt-in worker pool, hardware-capped (`min(cores/2, RAM/2, 8)`); forced sequential under 4 GB RAM / 2 cores; disabled on the hosted Render instance (`/api/test` rejects with 400).
5. **Cross-platform**: support Windows/macOS/Linux/WSL — use `src/core/platform.ts` for paths, env vars, and terminal rendering; never hardcode `~` or POSIX-only APIs.
6. **URL safety**: all target URLs go through `src/lib/server/url-safety.ts` (SSRF protection). Keep it on every entry point that fetches a user-supplied URL.

## Versioning

`VERSION` is the single source of truth. Husky pre-commit auto-bumps (patch rolls at 9 → minor, minor rolls at 99 → major). Carriers that must stay in sync: `package.json`, `plugin.json`, `power/plugin.json`, `src/version.ts`, and the web footer (reads `src/version.ts`). Always run `pnpm version:check` after version changes; the hook skips bumps during amend/rebase/merge.

## Testing conventions

- Jest for unit tests (co-located in `__tests__/`), Playwright for e2e (`tests/`)
- fast-check for property-based tests (20 correctness properties in the Kiro spec)
- Write a failing test first when fixing bugs; match existing profile implementation patterns in `src/profiles/`

## Design system & lore rules

`.kiro` spec tasks cite `AGENTS.md §x.y` anchors from a pre-rewrite rulebook that no longer exists. The rules they point at live here and in `.kiro/steering/` (`kiroween_design_system.md`, `architecture_boundaries.md`, `type_and_schema_guardrails.md`). Summary:

- **Spooky wrapper, serious core** — the séance theme must never compromise functionality or professionalism.
- **Tokens only** — no hardcoded colors/spacing/durations in `app/`; use the CSS custom properties in `app/components/design-tokens.css` (canonical) remapped by `app/nocturne.css`.
- **Severity chips** — info=Whisper, warning=Chill, serious=Scream; always icon shape + text label, never color alone (CSS classes `.severity-whisper/chill/scream`).
- **Component states** — `CandleIndicator`: queued/running/ok/findings/skipped/error. `WispGhost`: idle/running/finding-serious/finding-info/error/complete; one per page.
- **Lore copy rules** — functional text (buttons, errors, labels) is plain English sentence case with no lore; atmospheric text gets one lore term + a plain subtitle; max one lore term per sentence; errors never joke — state what happened and what to do next.
- **Motion** — respect `prefers-reduced-motion` (reset already in `app/globals.css`); every animated element needs a static fallback; no animation above 3 Hz; generative `AmbientAudio` starts only on explicit user interaction.
- **Accessibility floor** — the UI must pass HauntView's own Accessibility rite with zero serious findings: visible `:focus-visible` ring, ≥44px touch targets, `aria-label` on icon-only buttons, `role="status"`/`aria-live` on status indicators, full keyboard nav (Veil slider operable via arrow keys), `forced-colors` support, WCAG AA contrast.
- **Signature components** — TheVeil (before/after slider), HauntedHouse (run overview, one window per rite), ProgressTracker, FindingsTable, ExorcismPromptModal ("Copy fix prompt for Kiro"), ReportActions (self-contained HTML export).
- **Conventions** — semantic HTML, plain CSS with custom properties (no UI kit), BEM-lite kebab-case class names, no `!important` outside the reduced-motion reset.

## Docs for agents

- `README.md` — user-facing docs, profile catalog, severity table
- `docs/ARCHITECTURE.md` — system design
- `docs/CONTRACTS.md` — auto-generated Zod contract reference
- `.kiro/specs/` — original Kiro spec history (requirements/design/tasks)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
