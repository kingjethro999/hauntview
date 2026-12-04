/**
 * Core engine exports for HauntView
 */

export { BrowserPool } from './browser-pool';
export { ScreenshotManager } from './screenshot-manager';
export { FindingClassifier } from './finding-classifier';
export { ProfileManager } from './profile-manager';
export { calculateResilienceScore, gradeForScore } from './resilience-scorer';
export type { ResilienceGrade, ResilienceScoreResult } from './resilience-scorer';
export { evaluateQualityGate, FailOnLevelSchema, QualityGatePolicySchema } from './quality-gate';
export type { FailOnLevel, QualityGatePolicy, QualityGateResult } from './quality-gate';
export { applySuppressions, SuppressionRuleSchema } from './suppression-engine';
export type {
  SuppressedFindingRecord,
  SuppressionResult,
  SuppressionRule,
} from './suppression-engine';
export { loadProjectConfig, PROJECT_CONFIG_FILENAMES, ProjectConfigSchema } from './project-config';
export type { LoadedProjectConfig, ProjectConfig } from './project-config';
export {
  CrawlOptionsSchema,
  SiteCrawler,
  extractLinksFromHtml,
  isCrawlableHttpUrl,
  normalizeCrawlUrl,
} from './site-crawler';
export type {
  CrawlEngineAdapter,
  CrawlLinkFetcher,
  CrawlOptions,
  CrawlPageEntry,
  CrawlProgressEvent,
  CrawlReport,
  CrawlWorstPage,
  SiteCrawlerDeps,
} from './site-crawler';
export { SneakActionSchema, SneakStartOptionsSchema } from './sneak-types';
export type {
  SneakAction,
  SneakAuditResult,
  SneakConsoleEntry,
  SneakDomElement,
  SneakDomSnapshot,
  SneakFailedRequest,
  SneakSessionSummary,
  SneakStartOptions,
  SneakStepFeedback,
} from './sneak-types';
export { SneakSessionManager } from './sneak-session';
export type { SneakBrowserName, SneakSessionManagerOptions } from './sneak-session';
