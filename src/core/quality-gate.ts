/**
 * QualityGate - Evaluates TestReport results against CI/CD threshold policies
 */

import { z } from 'zod';
import type { TestReport } from '../types/profiles';
import { calculateResilienceScore } from './resilience-scorer';

export const FailOnLevelSchema = z.enum(['error', 'warning', 'info', 'none']);
export type FailOnLevel = z.infer<typeof FailOnLevelSchema>;

export const QualityGatePolicySchema = z.object({
  failOn: FailOnLevelSchema.default('error'),
  maxErrors: z.number().int().min(0).optional(),
  maxWarnings: z.number().int().min(0).optional(),
  minScore: z.number().min(0).max(100).optional(),
  maxFailedProfiles: z.number().int().min(0).optional(),
});

export type QualityGatePolicy = z.infer<typeof QualityGatePolicySchema>;

export interface QualityGateResult {
  passed: boolean;
  reasons: string[];
  metrics: {
    errors: number;
    warnings: number;
    info: number;
    score: number;
    failedProfiles: number;
  };
}

/**
 * Evaluate a TestReport against a CI/CD quality gate policy.
 * Uses precomputed summary.resilienceScore when available, or computes it via ResilienceScorer.
 */
export function evaluateQualityGate(
  report: TestReport,
  policyInput: Partial<QualityGatePolicy> = {}
): QualityGateResult {
  const policy = QualityGatePolicySchema.parse(policyInput);

  const errors = report.summary.findingsBySeverity.error ?? 0;
  const warnings = report.summary.findingsBySeverity.warning ?? 0;
  const info = report.summary.findingsBySeverity.info ?? 0;
  const failedProfiles = report.summary.failedProfiles ?? 0;
  const score =
    report.summary.resilienceScore ??
    calculateResilienceScore(
      report.profileResults,
      report.profileResults.flatMap((r) => r.findings)
    ).score;

  const reasons: string[] = [];

  if (policy.failOn === 'error' && errors > 0) {
    reasons.push(`failOn=error triggered: ${errors} error finding(s)`);
  } else if (policy.failOn === 'warning' && (errors > 0 || warnings > 0)) {
    reasons.push(`failOn=warning triggered: ${errors} error and ${warnings} warning finding(s)`);
  } else if (policy.failOn === 'info' && (errors > 0 || warnings > 0 || info > 0)) {
    reasons.push(
      `failOn=info triggered: ${errors} error, ${warnings} warning, ${info} info finding(s)`
    );
  }

  if (policy.maxErrors !== undefined && errors > policy.maxErrors) {
    reasons.push(`Error count ${errors} exceeds maxErrors (${policy.maxErrors})`);
  }

  if (policy.maxWarnings !== undefined && warnings > policy.maxWarnings) {
    reasons.push(`Warning count ${warnings} exceeds maxWarnings (${policy.maxWarnings})`);
  }

  if (policy.minScore !== undefined && score < policy.minScore) {
    reasons.push(`Resilience score ${score} is below minScore (${policy.minScore})`);
  }

  if (policy.maxFailedProfiles !== undefined && failedProfiles > policy.maxFailedProfiles) {
    reasons.push(
      `Failed profile count ${failedProfiles} exceeds maxFailedProfiles (${policy.maxFailedProfiles})`
    );
  }

  return {
    passed: reasons.length === 0,
    reasons,
    metrics: {
      errors,
      warnings,
      info,
      score,
      failedProfiles,
    },
  };
}
