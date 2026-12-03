/**
 * Project Config Loader - Reads repo-level hauntview.config.json / .hauntviewrc.json
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { z } from 'zod';
import { QualityGatePolicySchema } from './quality-gate';
import { SuppressionRuleSchema } from './suppression-engine';

export const PROJECT_CONFIG_FILENAMES = ['hauntview.config.json', '.hauntviewrc.json'] as const;

export const ProjectConfigSchema = z.object({
  url: z.string().min(1).optional(),
  profiles: z.array(z.string().min(1)).optional(),
  timeout: z.number().int().positive().max(120_000).optional(),
  retries: z.number().int().min(0).max(5).optional(),
  concurrency: z.boolean().optional(),
  concurrencyAmount: z.number().int().min(1).max(8).optional(),
  includeScreenshots: z.boolean().optional(),
  qualityGate: QualityGatePolicySchema.optional(),
  suppressions: z.array(SuppressionRuleSchema).optional(),
});

export type ProjectConfig = z.infer<typeof ProjectConfigSchema>;

export interface LoadedProjectConfig {
  config: ProjectConfig;
  configPath?: string;
  warnings: string[];
}

/**
 * Load and validate project-level HauntView configuration from an explicit file
 * or the first matching filename in `cwd`.
 */
export function loadProjectConfig(
  cwd: string = process.cwd(),
  explicitPath?: string
): LoadedProjectConfig {
  const warnings: string[] = [];

  let resolvedPath: string | undefined;
  if (explicitPath) {
    const candidate = path.isAbsolute(explicitPath)
      ? explicitPath
      : path.resolve(cwd, explicitPath);
    if (!fs.existsSync(candidate)) {
      warnings.push(`Config file not found: ${candidate}`);
      return { config: {}, warnings };
    }
    resolvedPath = candidate;
  } else {
    for (const filename of PROJECT_CONFIG_FILENAMES) {
      const candidate = path.join(cwd, filename);
      if (fs.existsSync(candidate)) {
        resolvedPath = candidate;
        break;
      }
    }
  }

  if (!resolvedPath) {
    return { config: {}, warnings };
  }

  try {
    const raw = fs.readFileSync(resolvedPath, 'utf-8');
    const parsedJson = JSON.parse(raw);
    const validation = ProjectConfigSchema.safeParse(parsedJson);

    if (!validation.success) {
      const issueSummary = validation.error.issues
        .map((issue) => `${issue.path.join('.') || '<root>'}: ${issue.message}`)
        .join('; ');
      warnings.push(`Invalid HauntView project config (${resolvedPath}): ${issueSummary}`);
      return { config: {}, configPath: resolvedPath, warnings };
    }

    return {
      config: validation.data,
      configPath: resolvedPath,
      warnings,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    warnings.push(`Failed to read HauntView project config (${resolvedPath}): ${msg}`);
    return { config: {}, configPath: resolvedPath, warnings };
  }
}
