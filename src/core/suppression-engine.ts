/**
 * SuppressionEngine - Transparent finding suppression with expiry tracking
 */

import { z } from 'zod';
import type { Finding } from '../types/profiles';

export const SuppressionRuleSchema = z
  .object({
    ruleId: z.string().min(1).optional(),
    profileId: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    messagePattern: z.string().min(1).optional(),
    reason: z.string().min(3),
    expiresAt: z.string().optional(),
  })
  .refine((r) => Boolean(r.ruleId || r.profileId || r.category || r.messagePattern), {
    message:
      'Suppression rule must specify at least one of ruleId, profileId, category, or messagePattern',
  });

export type SuppressionRule = z.infer<typeof SuppressionRuleSchema>;

export interface SuppressedFindingRecord {
  finding: Finding;
  rule: SuppressionRule;
}

export interface SuppressionResult {
  active: Finding[];
  suppressed: SuppressedFindingRecord[];
  expiredRules: SuppressionRule[];
}

function isRuleExpired(rule: SuppressionRule, nowMs: number): boolean {
  if (!rule.expiresAt) return false;
  const parsed = Date.parse(rule.expiresAt);
  if (!Number.isFinite(parsed)) return false;
  return parsed <= nowMs;
}

function matchesPattern(message: string, pattern: string): boolean {
  try {
    const regex = new RegExp(pattern, 'i');
    return regex.test(message);
  } catch {
    return message.toLowerCase().includes(pattern.toLowerCase());
  }
}

function matchesRule(finding: Finding, rule: SuppressionRule): boolean {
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

/**
 * Apply active suppression rules to findings while tracking expired rules transparently.
 */
export function applySuppressions(
  findings: Finding[],
  rules: SuppressionRule[],
  now: number = Date.now()
): SuppressionResult {
  const activeRules: SuppressionRule[] = [];
  const expiredRules: SuppressionRule[] = [];

  for (const rawRule of rules) {
    const rule = SuppressionRuleSchema.parse(rawRule);
    if (isRuleExpired(rule, now)) {
      expiredRules.push(rule);
    } else {
      activeRules.push(rule);
    }
  }

  const active: Finding[] = [];
  const suppressed: SuppressedFindingRecord[] = [];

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
