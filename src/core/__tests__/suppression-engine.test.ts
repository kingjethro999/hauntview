import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { applySuppressions } from '../suppression-engine';
import { loadProjectConfig } from '../project-config';
import type { Finding } from '../../types/profiles';

function makeFinding(overrides: Partial<Finding> = {}): Finding {
  return {
    id: overrides.id ?? 'finding-1',
    profileId: overrides.profileId ?? 'desktop',
    severity: overrides.severity ?? 'warning',
    category: overrides.category ?? 'layout',
    message: overrides.message ?? 'Horizontal overflow detected on container',
    timestamp: overrides.timestamp ?? 1000,
    isClassified: overrides.isClassified ?? false,
    evidence: overrides.evidence ?? [
      { kind: 'dom', selector: 'body', snippet: { untrusted: true, text: '<div>' } },
    ],
  };
}

describe('SuppressionEngine', () => {
  it('suppresses findings matching ruleId, profileId, category, and regex patterns', () => {
    const f1 = makeFinding({
      id: 'missing-csp',
      profileId: 'security-hygiene',
      category: 'security',
    });
    const f2 = makeFinding({
      id: 'console-1',
      profileId: 'console-errors',
      category: 'runtime',
      message: 'ResizeObserver loop completed',
    });
    const f3 = makeFinding({
      id: 'real-issue',
      profileId: 'mobile',
      category: 'a11y',
      message: 'Missing alt text',
    });

    const res = applySuppressions(
      [f1, f2, f3],
      [
        { ruleId: 'missing-csp', profileId: 'security-hygiene', reason: 'Managed at CDN edge' },
        {
          category: 'runtime',
          messagePattern: 'resizeobserver\\s+loop',
          reason: 'Benign browser warning',
        },
      ]
    );

    expect(res.active).toEqual([f3]);
    expect(res.suppressed).toHaveLength(2);
    expect(res.expiredRules).toEqual([]);
  });

  it('falls back safely to case-insensitive substring matching on invalid regex patterns', () => {
    const f1 = makeFinding({ message: 'Failed loading [unclosed-bracket asset' });
    const res = applySuppressions(
      [f1],
      [{ messagePattern: '[unclosed-bracket', reason: 'Known fixture URL pattern' }]
    );

    expect(res.active).toHaveLength(0);
    expect(res.suppressed).toHaveLength(1);
  });

  it('tracks expired rules separately and does not apply them', () => {
    const f1 = makeFinding({ id: 'temp-ignore' });
    const now = Date.parse('2026-12-01T00:00:00Z');

    const res = applySuppressions(
      [f1],
      [
        {
          ruleId: 'temp-ignore',
          reason: 'Temporary waiver during migration',
          expiresAt: '2026-11-01T00:00:00Z',
        },
        {
          ruleId: 'future-ignore',
          reason: 'Valid future waiver',
          expiresAt: '2027-01-01T00:00:00Z',
        },
      ],
      now
    );

    expect(res.active).toEqual([f1]);
    expect(res.suppressed).toHaveLength(0);
    expect(res.expiredRules).toHaveLength(1);
    expect(res.expiredRules[0]?.ruleId).toBe('temp-ignore');
  });
});

describe('loadProjectConfig', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hauntview-cfg-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('returns empty config with no warnings when no config file exists', () => {
    const loaded = loadProjectConfig(tmpDir);
    expect(loaded.config).toEqual({});
    expect(loaded.configPath).toBeUndefined();
    expect(loaded.warnings).toEqual([]);
  });

  it('loads valid hauntview.config.json including qualityGate and suppressions', () => {
    const cfgPath = path.join(tmpDir, 'hauntview.config.json');
    fs.writeFileSync(
      cfgPath,
      JSON.stringify({
        url: 'https://example.com',
        retries: 1,
        qualityGate: { failOn: 'warning', minScore: 85 },
        suppressions: [{ category: 'legacy', reason: 'Expected IE check' }],
      }),
      'utf-8'
    );

    const loaded = loadProjectConfig(tmpDir);
    expect(loaded.warnings).toEqual([]);
    expect(loaded.configPath).toBe(cfgPath);
    expect(loaded.config.retries).toBe(1);
    expect(loaded.config.qualityGate?.minScore).toBe(85);
    expect(loaded.config.suppressions).toHaveLength(1);
  });

  it('records warnings on malformed JSON or schema violations', () => {
    const badJsonPath = path.join(tmpDir, 'hauntview.config.json');
    fs.writeFileSync(badJsonPath, '{ not valid json', 'utf-8');
    const badJson = loadProjectConfig(tmpDir);
    expect(badJson.config).toEqual({});
    expect(badJson.warnings).toHaveLength(1);

    const invalidSchemaPath = path.join(tmpDir, 'custom.json');
    fs.writeFileSync(
      invalidSchemaPath,
      JSON.stringify({ qualityGate: { minScore: 999 } }),
      'utf-8'
    );
    const badSchema = loadProjectConfig(tmpDir, 'custom.json');
    expect(badSchema.config).toEqual({});
    expect(badSchema.warnings[0]).toContain('Invalid HauntView project config');
  });
});
