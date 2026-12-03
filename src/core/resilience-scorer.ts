/**
 * ResilienceScorer - Computes deterministic 0-100 website resilience health scores,
 * letter grades (A+ to F), and per-category breakdowns from verified findings.
 */

import type { Finding, ProfileResult, ResilienceGrade } from '../types';

export type { ResilienceGrade };

export interface ResilienceScoreResult {
  score: number;
  grade: ResilienceGrade;
  categoryScores: Record<string, number>;
  deductions: {
    errors: number;
    warnings: number;
    info: number;
    failedProfiles: number;
  };
}

const WEIGHT_ERROR = 12;
const WEIGHT_WARNING_OBSERVED = 4;
const WEIGHT_WARNING_HEURISTIC = 2;
const WEIGHT_INFO = 1;
const MAX_INFO_DEDUCTION = 10;
const WEIGHT_FAILED_PROFILE = 8;

function isHeuristicFinding(finding: Finding): boolean {
  const canonical = finding.details?.canonicalFinding as { confidence?: string } | undefined;
  return canonical?.confidence === 'heuristic';
}

export function gradeForScore(score: number): ResilienceGrade {
  if (score >= 95) return 'A+';
  if (score >= 88) return 'A';
  if (score >= 75) return 'B';
  if (score >= 60) return 'C';
  if (score >= 45) return 'D';
  return 'F';
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Calculates deterministic overall and per-category resilience scores.
 * Monotonicity invariant: adding findings or failed profiles never increases the score.
 */
export function calculateResilienceScore(
  profileResults: ProfileResult[],
  deduplicatedFindings: Finding[]
): ResilienceScoreResult {
  let errorDeduction = 0;
  let warningDeduction = 0;
  let rawInfoDeduction = 0;

  const categoryDeductions: Record<string, { main: number; info: number }> = {};

  for (const finding of deduplicatedFindings) {
    const category = finding.category || 'general';
    if (!categoryDeductions[category]) {
      categoryDeductions[category] = { main: 0, info: 0 };
    }

    if (finding.severity === 'error') {
      errorDeduction += WEIGHT_ERROR;
      categoryDeductions[category].main += WEIGHT_ERROR;
    } else if (finding.severity === 'warning') {
      const weight = isHeuristicFinding(finding)
        ? WEIGHT_WARNING_HEURISTIC
        : WEIGHT_WARNING_OBSERVED;
      warningDeduction += weight;
      categoryDeductions[category].main += weight;
    } else {
      rawInfoDeduction += WEIGHT_INFO;
      categoryDeductions[category].info += WEIGHT_INFO;
    }
  }

  const infoDeduction = Math.min(MAX_INFO_DEDUCTION, rawInfoDeduction);

  // Penalize profiles that crashed/threw an unexpected execution error
  const crashedProfilesCount = profileResults.filter((r) => !r.success && Boolean(r.error)).length;
  const failedProfilesDeduction = crashedProfilesCount * WEIGHT_FAILED_PROFILE;

  const totalDeduction =
    errorDeduction + warningDeduction + infoDeduction + failedProfilesDeduction;
  const score = clampScore(100 - totalDeduction);

  const categoryScores: Record<string, number> = {};
  for (const [category, d] of Object.entries(categoryDeductions)) {
    const catTotal = d.main + Math.min(MAX_INFO_DEDUCTION, d.info);
    categoryScores[category] = clampScore(100 - catTotal);
  }

  return {
    score,
    grade: gradeForScore(score),
    categoryScores,
    deductions: {
      errors: errorDeduction,
      warnings: warningDeduction,
      info: infoDeduction,
      failedProfiles: failedProfilesDeduction,
    },
  };
}
