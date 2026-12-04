/**
 * Contracts for interactive stateful browser sessions ("The Sneak").
 */

import { z } from 'zod';
import type { Finding, ResilienceGrade } from '../types/profiles';

export const SneakActionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('goto'),
    url: z.string().min(1),
    timeoutMs: z.number().int().min(500).max(60_000).optional(),
  }),
  z.object({
    type: z.literal('click'),
    selector: z.string().min(1),
    button: z.enum(['left', 'right', 'middle']).optional(),
    clickCount: z.number().int().min(1).max(3).optional(),
    timeoutMs: z.number().int().min(500).max(60_000).optional(),
  }),
  z.object({
    type: z.literal('fill'),
    selector: z.string().min(1),
    value: z.string(),
    timeoutMs: z.number().int().min(500).max(60_000).optional(),
  }),
  z.object({
    type: z.literal('type'),
    selector: z.string().min(1),
    text: z.string(),
    delayMs: z.number().int().min(0).max(500).optional(),
    timeoutMs: z.number().int().min(500).max(60_000).optional(),
  }),
  z.object({
    type: z.literal('press'),
    key: z.string().min(1),
    selector: z.string().min(1).optional(),
    timeoutMs: z.number().int().min(500).max(60_000).optional(),
  }),
  z.object({
    type: z.literal('select'),
    selector: z.string().min(1),
    values: z.union([z.string(), z.array(z.string())]),
    timeoutMs: z.number().int().min(500).max(60_000).optional(),
  }),
  z.object({
    type: z.literal('hover'),
    selector: z.string().min(1),
    timeoutMs: z.number().int().min(500).max(60_000).optional(),
  }),
  z.object({
    type: z.literal('scroll'),
    selector: z.string().min(1).optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    direction: z.enum(['up', 'down', 'top', 'bottom']).optional(),
    amount: z.number().int().min(1).max(20_000).optional(),
  }),
  z.object({
    type: z.literal('wait'),
    ms: z.number().int().min(0).max(30_000).optional(),
    selector: z.string().min(1).optional(),
    state: z.enum(['visible', 'hidden', 'attached', 'detached']).optional(),
    timeoutMs: z.number().int().min(500).max(60_000).optional(),
  }),
  z.object({
    type: z.literal('assert'),
    assertion: z.enum([
      'visible',
      'hidden',
      'textContains',
      'urlMatches',
      'noConsoleErrors',
      'noFailedRequests',
    ]),
    selector: z.string().min(1).optional(),
    expected: z.string().optional(),
    timeoutMs: z.number().int().min(500).max(60_000).optional(),
  }),
  z.object({
    type: z.literal('screenshot'),
    label: z.string().min(1).max(80).optional(),
    fullPage: z.boolean().optional(),
  }),
  z.object({
    type: z.literal('snapshot'),
    includeText: z.boolean().optional(),
  }),
]);

export type SneakAction = z.infer<typeof SneakActionSchema>;

export const SneakStartOptionsSchema = z.object({
  url: z.string().min(1),
  browser: z.enum(['chromium', 'webkit', 'firefox', 'edge']).optional(),
  viewport: z
    .object({
      width: z.number().int().min(200).max(4096),
      height: z.number().int().min(200).max(4096),
    })
    .optional(),
  colorScheme: z.enum(['light', 'dark', 'no-preference']).optional(),
  reducedMotion: z.enum(['reduce', 'no-preference']).optional(),
  locale: z.string().min(2).max(32).optional(),
  timeoutMs: z.number().int().min(1000).max(60_000).optional(),
  saveScreenshots: z.boolean().optional(),
});

export type SneakStartOptions = z.infer<typeof SneakStartOptionsSchema>;

export interface SneakConsoleEntry {
  level: 'error' | 'warning' | 'pageerror';
  text: string;
  timestamp: string;
  url: string;
}

export interface SneakFailedRequest {
  url: string;
  method: string;
  status?: number;
  errorText?: string;
  resourceType?: string;
  timestamp: string;
}

export interface SneakDomElement {
  tag: string;
  role?: string;
  id?: string;
  name?: string;
  type?: string;
  text: string;
  ariaLabel?: string;
  href?: string;
  selector: string;
  disabled?: boolean;
}

export interface SneakDomSnapshot {
  url: string;
  title: string;
  viewport: { width: number; height: number };
  scrollHeight: number;
  scrollWidth: number;
  horizontalOverflowPx: number;
  landmarks: Array<{ tag: string; role?: string; label?: string }>;
  interactiveElements: SneakDomElement[];
  textPreview: string;
  screenshotPath?: string;
}

export interface SneakStepFeedback {
  sessionId: string;
  stepIndex: number;
  action: SneakAction;
  passed: boolean;
  message: string;
  url: string;
  title: string;
  durationMs: number;
  newConsoleErrors: SneakConsoleEntry[];
  newFailedRequests: SneakFailedRequest[];
  snapshot?: SneakDomSnapshot;
  screenshotPath?: string;
}

export interface SneakAuditResult {
  sessionId: string;
  url: string;
  title: string;
  auditedAt: string;
  findings: Finding[];
  resilienceScore: number;
  grade: ResilienceGrade;
  consoleErrorsTotal: number;
  failedRequestsTotal: number;
}

export interface SneakSessionSummary {
  sessionId: string;
  initialUrl: string;
  currentUrl: string;
  title: string;
  browser: 'chromium' | 'webkit' | 'firefox' | 'edge';
  createdAt: string;
  lastActiveAt: string;
  stepCount: number;
  consoleErrorCount: number;
  failedRequestCount: number;
}
