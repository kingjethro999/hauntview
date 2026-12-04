/**
 * SARIF 2.1.0 Report Generator - GitHub Code Scanning / CI/CD interoperable diagnostics
 */

import { VERSION } from '../version';
import type { Finding, TestReport } from '../types';
import type { GeneratedReport, ReportGenerator, ReportOptions } from './types';

function mapSeverityToSarifLevel(severity: Finding['severity']): 'error' | 'warning' | 'note' {
  switch (severity) {
    case 'error':
      return 'error';
    case 'warning':
      return 'warning';
    case 'info':
    default:
      return 'note';
  }
}

function deriveRuleId(finding: Finding): string {
  const canonical = finding.details?.canonicalFinding as { ruleId?: string } | undefined;
  if (canonical?.ruleId) return canonical.ruleId;
  return `${finding.profileId}.${finding.category || finding.id}`;
}

export class SarifReportGenerator implements ReportGenerator {
  async generate(report: TestReport, options?: ReportOptions): Promise<GeneratedReport> {
    void options;
    const allFindings = report.profileResults.flatMap((r) => r.findings);

    const rulesMap = new Map<
      string,
      {
        id: string;
        name: string;
        shortDescription: { text: string };
        defaultConfiguration: { level: 'error' | 'warning' | 'note' };
        properties: { category: string };
      }
    >();

    const results = allFindings.map((finding) => {
      const ruleId = deriveRuleId(finding);
      const level = mapSeverityToSarifLevel(finding.severity);

      if (!rulesMap.has(ruleId)) {
        rulesMap.set(ruleId, {
          id: ruleId,
          name: ruleId,
          shortDescription: {
            text: finding.message.slice(0, 200),
          },
          defaultConfiguration: { level },
          properties: {
            category: finding.category,
          },
        });
      }

      const artifactUri = finding.location?.file || report.url;
      const logicalLocationName = finding.location?.selector || finding.profileId;

      return {
        ruleId,
        level,
        message: {
          text: `[${finding.profileId}] ${finding.message}`,
        },
        locations: [
          {
            physicalLocation: {
              artifactLocation: {
                uri: artifactUri,
              },
              ...(finding.location?.line
                ? {
                    region: {
                      startLine: finding.location.line,
                      ...(finding.location.column ? { startColumn: finding.location.column } : {}),
                    },
                  }
                : {}),
            },
            logicalLocations: [
              {
                name: logicalLocationName,
                kind: 'element',
              },
            ],
          },
        ],
        properties: {
          profileId: finding.profileId,
          category: finding.category,
          canonicalHash: finding.canonicalHash,
          evidenceCount: finding.evidence.length,
        },
      };
    });

    const sarif = {
      $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
      version: '2.1.0',
      runs: [
        {
          tool: {
            driver: {
              name: 'HauntView',
              version: VERSION,
              informationUri: 'https://github.com/kingjethro999/hauntview',
              rules: Array.from(rulesMap.values()),
            },
          },
          invocations: [
            {
              executionSuccessful: true,
              startTimeUtc: new Date(report.startTime).toISOString(),
              endTimeUtc: new Date(report.endTime).toISOString(),
            },
          ],
          results,
          properties: {
            reportId: report.id,
            targetUrl: report.url,
            resilienceScore: report.summary.resilienceScore,
            grade: report.summary.grade,
          },
        },
      ],
    };

    return {
      format: 'sarif',
      content: JSON.stringify(sarif, null, 2),
      filename: `hauntview-report-${report.id}.sarif`,
      mimeType: 'application/sarif+json',
    };
  }
}
