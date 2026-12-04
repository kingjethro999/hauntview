/**
 * CLI runner for `haunt sneak <url>` — deterministic interactive browser
 * step runner with live console/network delta feedback and DOM inspection/auditing.
 */

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { SneakSessionManager, type SneakBrowserName } from '../core/sneak-session';
import {
  SneakActionSchema,
  type SneakAction,
  type SneakAuditResult,
  type SneakDomSnapshot,
  type SneakStepFeedback,
} from '../core/sneak-types';

export interface SneakCliOptions {
  step?: string[];
  script?: string;
  browser?: SneakBrowserName;
  viewport?: string;
  dark?: boolean;
  reducedMotion?: boolean;
  audit?: boolean;
  inspect?: boolean;
  stopOnFailure?: boolean;
  json?: boolean;
}

function splitFirstSeparator(input: string, sep: string): [string, string] | null {
  const idx = input.indexOf(sep);
  if (idx === -1) return null;
  return [input.slice(0, idx), input.slice(idx + sep.length)];
}

/**
 * Parse a compact inline CLI step string into a validated `SneakAction`:
 * - `click:<selector>`
 * - `fill:<selector>=<value>`
 * - `type:<selector>=<text>`
 * - `press:<key>` or `press:<selector>:<key>`
 * - `select:<selector>=<value>`
 * - `hover:<selector>`
 * - `goto:<url>`
 * - `scroll:<down|up|top|bottom>` or `scroll:<selector>`
 * - `wait:<ms>` or `wait:<selector>`
 * - `assert:visible:<selector>`, `assert:hidden:<selector>`, `assert:text:<selector>=<expected>`,
 *   `assert:url:<expected>`, `assert:no-console-errors`, `assert:no-failed-requests`
 * - `screenshot` or `screenshot:<label>`
 * - `snapshot`
 */
export function parseInlineSneakStep(raw: string): SneakAction {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error('Empty sneak step expression');
  }

  if (trimmed === 'snapshot') {
    return SneakActionSchema.parse({ type: 'snapshot', includeText: true });
  }
  if (trimmed === 'screenshot') {
    return SneakActionSchema.parse({ type: 'screenshot' });
  }

  const parts = splitFirstSeparator(trimmed, ':');
  if (!parts) {
    throw new Error(`Invalid sneak step syntax "${trimmed}". Expected "<verb>:<arg>".`);
  }

  const verb = parts[0].trim().toLowerCase();
  const rest = parts[1].trim();
  if (!rest) {
    throw new Error(`Sneak step "${verb}:" is missing its target argument.`);
  }

  switch (verb) {
    case 'goto':
      return SneakActionSchema.parse({ type: 'goto', url: rest });
    case 'click':
      return SneakActionSchema.parse({ type: 'click', selector: rest });
    case 'hover':
      return SneakActionSchema.parse({ type: 'hover', selector: rest });
    case 'screenshot':
      return SneakActionSchema.parse({ type: 'screenshot', label: rest });
    case 'fill': {
      const kv = splitFirstSeparator(rest, '=');
      if (!kv || !kv[0].trim()) {
        throw new Error(`Invalid fill syntax "${trimmed}". Expected "fill:<selector>=<value>".`);
      }
      return SneakActionSchema.parse({ type: 'fill', selector: kv[0].trim(), value: kv[1] });
    }
    case 'type': {
      const kv = splitFirstSeparator(rest, '=');
      if (!kv || !kv[0].trim()) {
        throw new Error(`Invalid type syntax "${trimmed}". Expected "type:<selector>=<text>".`);
      }
      return SneakActionSchema.parse({ type: 'type', selector: kv[0].trim(), text: kv[1] });
    }
    case 'select': {
      const kv = splitFirstSeparator(rest, '=');
      if (!kv || !kv[0].trim()) {
        throw new Error(
          `Invalid select syntax "${trimmed}". Expected "select:<selector>=<value>".`
        );
      }
      return SneakActionSchema.parse({ type: 'select', selector: kv[0].trim(), values: kv[1] });
    }
    case 'press': {
      const lastColon = rest.lastIndexOf(':');
      if (lastColon > 0) {
        return SneakActionSchema.parse({
          type: 'press',
          selector: rest.slice(0, lastColon).trim(),
          key: rest.slice(lastColon + 1).trim(),
        });
      }
      return SneakActionSchema.parse({ type: 'press', key: rest });
    }
    case 'scroll': {
      if (rest === 'up' || rest === 'down' || rest === 'top' || rest === 'bottom') {
        return SneakActionSchema.parse({ type: 'scroll', direction: rest });
      }
      return SneakActionSchema.parse({ type: 'scroll', selector: rest });
    }
    case 'wait': {
      if (/^\d+$/.test(rest)) {
        return SneakActionSchema.parse({ type: 'wait', ms: Number(rest) });
      }
      return SneakActionSchema.parse({ type: 'wait', selector: rest });
    }
    case 'assert': {
      if (rest === 'no-console-errors') {
        return SneakActionSchema.parse({ type: 'assert', assertion: 'noConsoleErrors' });
      }
      if (rest === 'no-failed-requests') {
        return SneakActionSchema.parse({ type: 'assert', assertion: 'noFailedRequests' });
      }
      const assertParts = splitFirstSeparator(rest, ':');
      if (!assertParts) {
        throw new Error(`Invalid assert syntax "${trimmed}". Expected "assert:<kind>:<target>".`);
      }
      const kind = assertParts[0].trim().toLowerCase();
      const target = assertParts[1].trim();
      if (kind === 'visible') {
        return SneakActionSchema.parse({ type: 'assert', assertion: 'visible', selector: target });
      }
      if (kind === 'hidden') {
        return SneakActionSchema.parse({ type: 'assert', assertion: 'hidden', selector: target });
      }
      if (kind === 'url') {
        return SneakActionSchema.parse({
          type: 'assert',
          assertion: 'urlMatches',
          expected: target,
        });
      }
      if (kind === 'text') {
        const kv = splitFirstSeparator(target, '=');
        if (kv && kv[0].trim()) {
          return SneakActionSchema.parse({
            type: 'assert',
            assertion: 'textContains',
            selector: kv[0].trim(),
            expected: kv[1],
          });
        }
        return SneakActionSchema.parse({
          type: 'assert',
          assertion: 'textContains',
          expected: target,
        });
      }
      throw new Error(`Unsupported assert condition "${kind}" in "${trimmed}".`);
    }
    default:
      throw new Error(`Unknown sneak step verb "${verb}" in "${trimmed}".`);
  }
}

export function parseViewportOption(raw?: string): { width: number; height: number } | undefined {
  if (!raw) return undefined;
  const match = raw.trim().match(/^(\d+)x(\d+)$/i);
  if (!match) {
    throw new Error(`Invalid viewport "${raw}". Expected "<width>x<height>" (e.g. 390x844).`);
  }
  return { width: Number(match[1]), height: Number(match[2]) };
}

export async function runSneak(url: string, options: SneakCliOptions = {}): Promise<void> {
  const actions: SneakAction[] = [];

  if (options.script) {
    const resolvedScript = path.resolve(options.script);
    const rawJson = await fs.readFile(resolvedScript, 'utf8');
    const parsedJson = JSON.parse(rawJson) as unknown;
    const rawList = Array.isArray(parsedJson)
      ? parsedJson
      : typeof parsedJson === 'object' &&
          parsedJson !== null &&
          Array.isArray((parsedJson as { actions?: unknown[] }).actions)
        ? (parsedJson as { actions: unknown[] }).actions
        : [];
    for (const item of rawList) {
      actions.push(SneakActionSchema.parse(item));
    }
  }

  for (const stepExpr of options.step ?? []) {
    actions.push(parseInlineSneakStep(stepExpr));
  }

  const viewport = parseViewportOption(options.viewport);
  const manager = new SneakSessionManager();

  let steps: SneakStepFeedback[] = [];
  let allPassed = true;
  let stoppedEarly = false;
  let snapshot: SneakDomSnapshot | undefined;
  let auditResult: SneakAuditResult | undefined;

  if (!options.json) {
    console.log(`\n🕵️  HauntView Sneak opening ${url}`);
  }

  try {
    const summary = await manager.startSession({
      url,
      browser: options.browser,
      viewport,
      colorScheme: options.dark ? 'dark' : undefined,
      reducedMotion: options.reducedMotion ? 'reduce' : undefined,
    });

    if (actions.length > 0) {
      const scriptRes = await manager.runScript(summary.sessionId, actions, {
        stopOnFailure: options.stopOnFailure ?? true,
      });
      steps = scriptRes.steps;
      allPassed = scriptRes.allPassed;
      stoppedEarly = scriptRes.stoppedEarly;

      if (!options.json) {
        for (const step of steps) {
          const icon = step.passed ? '✓' : '✗';
          const deltaSummary =
            step.newConsoleErrors.length > 0 || step.newFailedRequests.length > 0
              ? ` [console+${step.newConsoleErrors.length}, netErr+${step.newFailedRequests.length}]`
              : '';
          console.log(
            `   ${icon} [${step.stepIndex}] ${step.message} (${step.durationMs}ms)${deltaSummary}`
          );
        }
      }
    }

    if (options.inspect || (actions.length === 0 && !options.audit)) {
      snapshot = await manager.inspect(summary.sessionId);
      if (!options.json) {
        console.log(
          `\n🔍 Inspect: "${snapshot.title}" (${snapshot.interactiveElements.length} interactive controls, overflow ${snapshot.horizontalOverflowPx}px)`
        );
      }
    }

    if (options.audit) {
      auditResult = await manager.auditCurrentPage(summary.sessionId);
      if (!options.json) {
        console.log(
          `\n👻 Live Audit: Score ${auditResult.resilienceScore}/100 (Grade ${auditResult.grade}), ${auditResult.findings.length} finding(s)`
        );
        for (const finding of auditResult.findings.slice(0, 10)) {
          console.log(`   - [${finding.severity.toUpperCase()}] ${finding.message}`);
        }
      }
    }

    const hasAuditErrors = Boolean(
      auditResult && auditResult.findings.some((f) => f.severity === 'error')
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
            audit: auditResult,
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
