---
inclusion: always
---

# Type & Schema Guardrails — HauntView

These rules govern TypeScript strictness, Zod schema usage, and API output contracts.
Kiro **must** apply these rules to every file it generates or modifies.

> **As-built note (v0.3.0):** contracts live in `src/types/contracts.ts` (a single
> module, not a `contracts/` directory). Only `strict` is enabled in `tsconfig.json`;
> the additional strictness flags below are recommended conventions, not enforced
> compiler settings. There is no `@haunt/*` path alias — use `@/*` or relative
> imports. `docs/CONTRACTS.md` is generated from `src/types/contracts.ts`.

## TypeScript Compiler Flags

Active in `tsconfig.json`:

```json
{ "strict": true }
```

Recommended conventions (not currently enforced by the compiler — apply them anyway):

- Treat indexed access as possibly `undefined`: narrow before use
  (`arr[0] ?? defaultValue`).
- Do not assign `undefined` to optional properties; omit the property instead.
- Always narrow `unknown`; prefer Zod `.parse()` / `.safeParse()` over casts.
- Avoid `any`. Avoid non-null assertion (`!`) unless a comment proves it safe.

## Zod — Single Source of Truth

All shared contract shapes are Zod schemas in `src/types/contracts.ts`.
TypeScript types are derived:

```ts
// Good — matches shipped code
export const SeveritySchema = z.enum(['info', 'warning', 'serious']);
export type Severity = z.infer<typeof SeveritySchema>;

// Bad — duplicate manual interface for a contract type
export interface Severity { ... } // ← never do this for contract types
```

`docs/CONTRACTS.md` documents these contracts — keep it in sync when
`src/types/contracts.ts` changes.

## Evidence Contract

`Finding.evidence` must never be empty. The canonical `CanonicalFinding` /
evidence union lives in `src/types/contracts.ts`, and property tests in
`src/types/__tests__/invariants.test.ts` enforce the invariant (fast-check,
`numRuns: 100`). Never emit a finding without verified evidence.

## UntrustedText Shape

```ts
interface UntrustedText {
  untrusted: true;
  text: string; // sanitized: control chars stripped, capped at 300 chars
}
```

Shipped helper: `sanitizeUntrusted(raw)` in `src/types/contracts.ts` strips
control characters (`[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]` — tab/LF/CR preserved)
and truncates to 300 chars. Use it for any
page-originated string (console messages, DOM snippets, headers, alt text)
before it reaches the UI, MCP responses, or reports.

Never interpolate an `UntrustedText` value directly into HTML, SQL, or shell
commands.

## Severity & Confidence Policy

Canonical enums (`src/types/contracts.ts`):

- `Severity`: `'info' | 'warning' | 'serious'`
- `Confidence`: `'observed' | 'measured' | 'heuristic'`

Policy rules:

- `heuristic` confidence may NOT produce `serious` severity.
- Missing recommended security headers cap at `warning`.
- Classification guidance (document load failures → `serious`/`observed`,
  overflow → `warning`/`measured`, axe impact mapping, etc.) follows the
  per-finding rules in `src/core/finding-classifier.ts` and the profile
  implementations in `src/profiles/`.

## API Response Shapes

REST routes under `app/api/` return `NextResponse.json(...)` with a `success`
flag and payload (e.g. `POST /api/test` → `{ success, report, ... }`). MCP tool
responses are structured content via `src/mcp/register-tools.ts`.

Regardless of shape: errors must never expose internal stack traces, and error
payloads should carry an actionable message.

## Property-Based Testing

Invariants enforced by spec **should** have fast-check property tests. The
shipped suite is `src/types/__tests__/invariants.test.ts` (`numRuns: 100`)
covering: evidence is never empty (`buildFinding` throws), heuristic
confidence never pairs with `serious` (`assertValidSeverityConfidence`),
`UntrustedText` truncation/sanitization, pixel-diff `changedRatio` never
producing a finding alone, and `assertFindingHasEvidence` guarding legacy
findings. URL safety has its own suite at `src/lib/server/__tests__/url-safety.test.ts`;
version-carrier sync is covered by `src/__tests__/versioning.test.ts` and
`pnpm version:check`. When adding an invariant, add a property test alongside it.

## Import Conventions

- Path alias available: `@/*` → repo root (`tsconfig.json` paths).
- No `@haunt/*` alias exists.
- Keep engine code (`src/`) free of DOM/browser imports; keep browser-only code
  in `src/lib/client/` and `app/` client components.
- Barrel files (`index.ts`) may only re-export, never contain logic.
