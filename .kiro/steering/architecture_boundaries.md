---
inclusion: always
---

# Architecture Boundaries — HauntView

This steering document locks the separation of concerns across HauntView's layers.
Kiro **must not** generate code that crosses these boundaries without explicit approval.

> **As-built note (v0.3.0):** the original plan described a `packages/*` monorepo
> (`packages/core`, `packages/web`, `packages/mcp`, `packages/cli`, `packages/report`)
> and a `src/core/contracts/` directory. What shipped is a single-package layout:
> `src/{core,profiles,reports,cli,mcp,types,lib}` plus the Next.js app in `app/`.
> Contracts live in `src/types/contracts.ts`. There is no `packages/` directory.

## Layer Map

```
┌─────────────────────────────────────────────────────────┐
│  FACES                                                  │
│  app/ (Next.js UI + app/api/* routes), src/cli/,        │
│  src/mcp/ (stdio + /api/mcp HTTP)                       │
│  ─ UI components hold no engine logic                   │
│  ─ call Core / lib services, never reach into profiles  │
├─────────────────────────────────────────────────────────┤
│  CORE                                                   │
│  src/engine.ts, src/core/, src/profiles/, src/reports/, │
│  src/types/                                             │
│  ─ orchestrator, rites, findings, diff, report pipeline │
│  ─ owns Zod schemas and TypeScript types                │
│  ─ may use Playwright, axe-core, pixelmatch, SQLite     │
│  ─ must NOT import from app/ or src/lib/client/         │
├─────────────────────────────────────────────────────────┤
│  STORAGE                                                │
│  SQLite (.hauntview/data/hauntview.db), JSON reports    │
│  (.hauntview/results/), browser localStorage            │
│  ─ accessed only through the storage modules below      │
└─────────────────────────────────────────────────────────┘
```

## Non-Negotiable Rules

1. **Faces contain no engine business logic.** Profile orchestration, finding
   classification, and report generation belong in `src/engine.ts`, `src/core/`,
   `src/profiles/`, `src/reports/`. Faces may format and display results only.
2. **One source of truth for contracts.** Shared shapes are Zod schemas in
   `src/types/contracts.ts`; types are derived with `z.infer<>`. Never define a
   contract type twice.
3. **Evidence is never manufactured.** A finding without populated `evidence[]`
   must not be returned by any rite. The canonical contract lives in
   `src/types/contracts.ts`; property tests in `src/types/__tests__/` enforce it.
4. **UntrustedText wrapping.** Any string originating from a tested page (console
   messages, DOM text, headers, alt text) **must** pass through
   `sanitizeUntrusted()` in `src/types/contracts.ts` — control characters stripped,
   capped at 300 chars — before it reaches the UI, MCP response, or a report.
5. **Headless/UI separation.** `src/` engine code (CLI, MCP, REST paths) must never
   import `zustand`, `window`, `document`, or anything under `src/lib/client/`.
   Browser-only state lives in `src/lib/client/crypt-store.ts` (Zustand persist →
   localStorage). `app/` client components call the local `/api/*` routes; `src/cli/`
   and `src/mcp/` call Core services directly.
6. **SQLite is synchronous and local.** `better-sqlite3` via
   `src/lib/server/database.ts` only (`.hauntview/data/hauntview.db`, override with
   `HAUNT_DB_PATH`). No raw SQL outside that module. JSON report files are written
   by `src/core/report-store.ts` (`.hauntview/results/`).
7. **Playwright pages are managed by the engine.** Rites receive a Playwright
   `Page` (created inside a managed `BrowserContext` by the engine/BrowserPool)
   and return a `ProfileResult`. Contexts are closed when the run completes.

## Directory Ownership

| Directory         | Layer      | May import from                                         |
| ----------------- | ---------- | ------------------------------------------------------- |
| `app/`            | Web UI/API | `src/` services via `/api/*` routes; client stores      |
| `src/cli/`        | CLI face   | `src/core`, `src/types`, `src/lib/server`               |
| `src/mcp/`        | MCP face   | `src/core`, `src/types`, `src/lib/server`               |
| `src/core/`       | Core       | Node stdlib, Playwright, axe, pixelmatch, Zod           |
| `src/profiles/`   | Core       | `src/core`, `src/types`                                 |
| `src/reports/`    | Core       | `src/types` (read contracts)                            |
| `src/types/`      | Contracts  | Zod only                                                |
| `src/lib/server/` | Storage    | Node stdlib, `better-sqlite3`                           |
| `src/lib/client/` | Web store  | browser APIs, Zustand — never imported by headless code |

## Rite Isolation

Each profile ("rite"):

- Receives a Playwright `Page` and the target URL from the engine.
- Returns a `ProfileResult` (contracts in `src/types/`).
- Does **not** write to the database or report store directly.
- Does **not** call other profiles.
- Does **not** throw unhandled exceptions — failures are captured as findings or
  an error status on the result.

## Security Boundary

- `pnpm dev` binds to `127.0.0.1` (`next dev --hostname 127.0.0.1`); `next start`
  binds `0.0.0.0` for the hosted deployment — the hosted `/api/test` route disables
  concurrency and relies on `src/lib/server/url-safety.ts` for SSRF protection.
- All user-supplied target URLs go through `src/lib/server/url-safety.ts`:
  private/loopback/link-local ranges are blocked unless `HAUNT_ALLOW_PRIVATE=1`.
- `stdout` in `src/mcp/` is reserved for the MCP JSON-RPC protocol. All logging
  goes to `stderr`.
