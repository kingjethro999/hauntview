/**
 * JSON Report Generator - Produces structured JSON TestReport exports
 */

import type { TestReport } from '../types';
import type { GeneratedReport, ReportGenerator, ReportOptions } from './types';

export class JSONReportGenerator implements ReportGenerator {
  async generate(report: TestReport, options: ReportOptions): Promise<GeneratedReport> {
    const payload: TestReport =
      options.includeScreenshots === false
        ? {
            ...report,
            profileResults: report.profileResults.map((pr) => ({
              ...pr,
              screenshots: [],
            })),
          }
        : report;

    return {
      format: 'json',
      content: JSON.stringify(payload, null, 2),
      filename: `hauntview-report-${report.id}.json`,
      mimeType: 'application/json',
    };
  }
}
