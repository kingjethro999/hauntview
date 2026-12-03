import { execSync } from 'child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { resolveCliQualityGatePolicy } from '../cli/runner';
import { evaluateQualityGate } from '../core/quality-gate';
import { loadProjectConfig } from '../core/project-config';
import type { TestReport } from '../types';

jest.mock('@inquirer/prompts', () => ({
  checkbox: jest.fn(),
}));

const ROOT = path.resolve(__dirname, '../..');
const CLI_PATH = path.join(ROOT, 'dist', 'cli.js');

describe('CLI quality gates, config precedence, and SARIF flags', () => {
  beforeAll(() => {
    execSync('node scripts/build-cli.mjs', { cwd: ROOT });
  });

  it('exposes quality-gate, retry, config, and sarif flags in --help output', () => {
    const help = execSync(`node ${CLI_PATH} --help`, { cwd: ROOT }).toString();
    expect(help).toContain('--fail-on');
    expect(help).toContain('--max-errors');
    expect(help).toContain('--max-warnings');
    expect(help).toContain('--min-score');
    expect(help).toContain('--retries');
    expect(help).toContain('--config');
    expect(help).toContain('sarif');
  });

  it('merges hauntview.config.json defaults with CLI flag overrides', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hauntview-cli-cfg-'));
    try {
      fs.writeFileSync(
        path.join(tmpDir, 'hauntview.config.json'),
        JSON.stringify({
          qualityGate: { failOn: 'warning', minScore: 90, maxWarnings: 3 },
        }),
        'utf-8'
      );

      const loaded = loadProjectConfig(tmpDir);
      const policyFromConfig = resolveCliQualityGatePolicy({}, loaded.config);
      expect(policyFromConfig).toEqual({
        failOn: 'warning',
        minScore: 90,
        maxWarnings: 3,
      });

      const overridden = resolveCliQualityGatePolicy(
        { failOn: 'none', minScore: '70' },
        loaded.config
      );
      expect(overridden).toEqual({
        failOn: 'none',
        minScore: 70,
        maxWarnings: 3,
      });

      const report: TestReport = {
        id: 'cli-gate-1',
        url: 'https://example.com',
        startTime: 1000,
        endTime: 2000,
        duration: 1000,
        profileResults: [],
        summary: {
          totalProfiles: 1,
          successfulProfiles: 1,
          failedProfiles: 0,
          totalFindings: 2,
          findingsBySeverity: { error: 0, warning: 2, info: 0 },
          findingsByCategory: { security: 2 },
          canonicalizedFindings: 2,
          resilienceScore: 84,
          grade: 'B',
        },
      };

      expect(evaluateQualityGate(report, policyFromConfig).passed).toBe(false);
      expect(evaluateQualityGate(report, overridden).passed).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
