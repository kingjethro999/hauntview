import JSZip from 'jszip';
import { ReportFactory } from '../factory';
import { JSONReportGenerator } from '../json-generator';
import { SarifReportGenerator } from '../sarif-generator';
import { MarkdownReportGenerator } from '../markdown-generator';
import { HTMLReportGenerator } from '../html-generator';
import { ZipReportGenerator } from '../zip-generator';
import type { TestReport } from '../../types';

function makeSampleReport(): TestReport {
  return {
    id: 'report-gen-1',
    url: 'https://example.com',
    startTime: 1_700_000_000_000,
    endTime: 1_700_000_005_000,
    duration: 5000,
    summary: {
      totalProfiles: 2,
      successfulProfiles: 1,
      failedProfiles: 1,
      totalFindings: 3,
      findingsBySeverity: { error: 1, warning: 1, info: 1 },
      findingsByCategory: { runtime: 1, security: 2 },
      canonicalizedFindings: 2,
      resilienceScore: 78,
      grade: 'C',
      suppressedFindings: 2,
    },
    profileResults: [
      {
        profileId: 'console-errors',
        profileName: 'Console Errors',
        success: false,
        startTime: 1_700_000_000_000,
        endTime: 1_700_000_002_000,
        duration: 2000,
        findings: [
          {
            id: 'err-1',
            profileId: 'console-errors',
            severity: 'error',
            category: 'runtime',
            message: 'Uncaught ReferenceError: foo is not defined',
            location: { file: 'https://example.com/app.js', line: 42, column: 7 },
            timestamp: 1_700_000_001_000,
            isClassified: true,
            canonicalHash: 'hash-err-1',
            details: { canonicalFinding: { ruleId: 'console-errors.uncaught' } },
            evidence: [
              {
                kind: 'console',
                level: 'error',
                text: { untrusted: true, text: 'ReferenceError: foo' },
              },
            ],
          },
        ],
        screenshots: [
          {
            profileId: 'console-errors',
            url: 'https://example.com',
            viewport: { width: 1440, height: 900, isMobile: false, hasTouch: false },
            timestamp: 1_700_000_001_500,
            hash: 'shot-hash-1',
            fileName: 'console-errors.png',
          },
        ],
        metadata: {
          browserEngine: 'chromium',
          browserVersion: '124.0',
          nodeVersion: '22.12.0',
        },
      },
      {
        profileId: 'security-hygiene',
        profileName: 'Security Hygiene',
        success: true,
        startTime: 1_700_000_002_000,
        endTime: 1_700_000_005_000,
        duration: 3000,
        findings: [
          {
            id: 'warn-1',
            profileId: 'security-hygiene',
            severity: 'warning',
            category: 'security',
            message: 'Content-Security-Policy header is missing',
            timestamp: 1_700_000_003_000,
            isClassified: true,
            details: { canonicalFinding: { ruleId: 'security-hygiene.missing-csp' } },
            evidence: [{ kind: 'header', name: 'content-security-policy' }],
          },
          {
            id: 'info-1',
            profileId: 'security-hygiene',
            severity: 'info',
            category: 'security',
            message: 'Permissions-Policy header is missing',
            timestamp: 1_700_000_003_500,
            isClassified: true,
            details: {
              canonicalFinding: { ruleId: 'security-hygiene.missing-permissions-policy' },
            },
            evidence: [{ kind: 'header', name: 'permissions-policy' }],
          },
        ],
        screenshots: [],
        metadata: {
          browserEngine: 'chromium',
          browserVersion: '124.0',
          nodeVersion: '22.12.0',
        },
      },
    ],
  };
}

describe('ReportFactory & JSON / SARIF / Score Generators', () => {
  it('supports json and sarif formats via ReportFactory', () => {
    expect(ReportFactory.getAvailableFormats()).toEqual(
      expect.arrayContaining(['zip', 'html', 'markdown', 'json', 'sarif'])
    );
    expect(ReportFactory.createGenerator('json')).toBeInstanceOf(JSONReportGenerator);
    expect(ReportFactory.createGenerator('sarif')).toBeInstanceOf(SarifReportGenerator);
  });

  it('generates structured JSON reports and respects includeScreenshots: false', async () => {
    const gen = new JSONReportGenerator();
    const res = await gen.generate(makeSampleReport(), {
      format: 'json',
      includeScreenshots: false,
    });

    expect(res.mimeType).toBe('application/json');
    expect(res.filename).toBe('hauntview-report-report-gen-1.json');

    const parsed = JSON.parse(res.content as string);
    expect(parsed.summary.resilienceScore).toBe(78);
    expect(parsed.profileResults[0].screenshots).toEqual([]);
  });

  it('generates valid SARIF 2.1.0 with deduplicated rules and mapped severity levels', async () => {
    const report = makeSampleReport();
    // Add duplicate ruleId occurrence to test rule deduplication
    report.profileResults[1].findings.push({
      id: 'warn-dup',
      profileId: 'security-hygiene',
      severity: 'warning',
      category: 'security',
      message: 'Content-Security-Policy header is missing on iframe',
      timestamp: 1_700_000_004_000,
      isClassified: true,
      details: { canonicalFinding: { ruleId: 'security-hygiene.missing-csp' } },
      evidence: [{ kind: 'header', name: 'content-security-policy' }],
    });

    const gen = new SarifReportGenerator();
    const res = await gen.generate(report, { format: 'sarif' });

    expect(res.mimeType).toBe('application/sarif+json');
    const sarif = JSON.parse(res.content as string);

    expect(sarif.version).toBe('2.1.0');
    expect(sarif.$schema).toContain('sarif-2.1.0');
    expect(sarif.runs).toHaveLength(1);
    expect(sarif.runs[0].tool.driver.name).toBe('HauntView');
    expect(sarif.runs[0].tool.driver.rules).toHaveLength(3);
    expect(sarif.runs[0].results).toHaveLength(4);
    expect(sarif.runs[0].results.map((r: { level: string }) => r.level)).toEqual([
      'error',
      'warning',
      'note',
      'warning',
    ]);
    expect(sarif.runs[0].results[0].locations[0].physicalLocation.region.startLine).toBe(42);
  });

  it('surfaces Resilience Score, grade, and suppressed count in Markdown, HTML, and Zip bundles', async () => {
    const report = makeSampleReport();

    const md = await new MarkdownReportGenerator().generate(report, {
      format: 'markdown',
      includeScreenshots: false,
    });
    expect(md.content as string).toContain('78/100 (Grade C)');
    expect(md.content as string).toContain('Suppressed Findings');

    const html = await new HTMLReportGenerator().generate(report, {
      format: 'html',
      includeScreenshots: false,
    });
    expect(html.content as string).toContain('78/100 (C)');
    expect(html.content as string).toContain('2 suppressed');

    const zipRes = await new ZipReportGenerator().generate(report, {
      format: 'zip',
      includeScreenshots: false,
    });
    const zip = await JSZip.loadAsync(zipRes.content as Buffer);
    expect(zip.file('hauntview-report.sarif')).not.toBeNull();
  });
});
