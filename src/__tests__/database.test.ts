import {
  initDatabase,
  saveTestReportToDb,
  getRunById,
  listStoredRuns,
  listStoredRunsFiltered,
  deleteRun,
  compareStoredRuns,
} from '../lib/server/database';
import { TestReport } from '../types';

describe('SQLite Database Layer', () => {
  let db: ReturnType<typeof initDatabase>;

  beforeEach(() => {
    db = initDatabase(':memory:');
  });

  afterEach(() => {
    db.close();
  });

  const mockReport: TestReport = {
    id: 'test-run-1',
    url: 'https://example.com',
    startTime: 1000,
    endTime: 2000,
    duration: 1000,
    summary: {
      totalProfiles: 1,
      successfulProfiles: 1,
      failedProfiles: 0,
      totalFindings: 1,
      findingsBySeverity: { error: 0, warning: 1, info: 0 },
      findingsByCategory: { performance: 1 },
      canonicalizedFindings: 1,
    },
    profileResults: [
      {
        profileId: 'mobile-iphone15',
        profileName: 'Mobile - iPhone 15',
        success: true,
        startTime: 1000,
        endTime: 2000,
        duration: 1000,
        findings: [
          {
            id: 'find-1',
            profileId: 'mobile-iphone15',
            severity: 'warning',
            category: 'performance',
            message: 'Image load slow',
            timestamp: 1500,
            evidence: [{ kind: 'metric', name: 'fixture', value: 1, unit: 'count' }],
            isClassified: true,
          },
        ],
        screenshots: [],
        metadata: {
          browserEngine: 'chromium',
          browserVersion: '120.0',
          nodeVersion: 'v22.0.0',
        },
      },
    ],
  };

  it('persists and retrieves a test report', () => {
    saveTestReportToDb(
      mockReport,
      { html: '/reports/test.html', markdown: '/reports/test.md' },
      db
    );

    const fetched = getRunById('test-run-1', db);
    expect(fetched).not.toBeNull();
    expect(fetched!.run.id).toBe('test-run-1');
    expect(fetched!.run.targetUrl).toBe('https://example.com');
    expect(fetched!.run.totalFindings).toBe(1);
    expect(fetched!.run.warningCount).toBe(1);
    expect(fetched!.run.htmlReportPath).toBe('/reports/test.html');

    expect(fetched!.findings).toHaveLength(1);
    expect(fetched!.findings[0].message).toBe('Image load slow');
  });

  it('lists stored runs ordered by start time', () => {
    saveTestReportToDb(mockReport, undefined, db);

    const report2: TestReport = {
      ...mockReport,
      id: 'test-run-2',
      startTime: 3000,
      endTime: 4000,
    };
    saveTestReportToDb(report2, undefined, db);

    const list = listStoredRuns(10, db);
    expect(list).toHaveLength(2);
    expect(list[0].id).toBe('test-run-2');
    expect(list[1].id).toBe('test-run-1');
  });

  it('compares two runs accurately', () => {
    saveTestReportToDb(mockReport, undefined, db);

    const report2: TestReport = {
      ...mockReport,
      id: 'test-run-2',
      startTime: 3000,
      endTime: 4000,
      profileResults: [
        {
          ...mockReport.profileResults[0],
          findings: [
            {
              id: 'find-2',
              profileId: 'mobile-iphone15',
              severity: 'error',
              category: 'accessibility',
              message: 'Missing alt text',
              timestamp: 3500,
              evidence: [{ kind: 'metric', name: 'fixture', value: 1, unit: 'count' }],
              isClassified: true,
            },
          ],
        },
      ],
    };
    saveTestReportToDb(report2, undefined, db);

    const comp = compareStoredRuns('test-run-1', 'test-run-2', db);
    expect(comp).not.toBeNull();
    expect(comp!.findingDiff.fixedFindings).toBe(1); // 'Image load slow' was fixed
    expect(comp!.findingDiff.newFindings).toBe(1); // 'Missing alt text' is new
    expect(comp!.findingDiff.persistingFindings).toBe(0);
  });

  it('persists and retrieves healthScore, grade, and canonicalHash', () => {
    const scoredReport: TestReport = {
      ...mockReport,
      id: 'scored-run',
      summary: {
        ...mockReport.summary,
        resilienceScore: 91,
        grade: 'A',
      },
      profileResults: [
        {
          ...mockReport.profileResults[0],
          findings: [
            {
              ...mockReport.profileResults[0].findings[0],
              id: 'scored-find-1',
              canonicalHash: 'canon-abc-123',
            },
          ],
        },
      ],
    };
    saveTestReportToDb(scoredReport, undefined, db);

    const fetched = getRunById('scored-run', db);
    expect(fetched?.run.healthScore).toBe(91);
    expect(fetched?.run.grade).toBe('A');
    expect(fetched?.findings[0]?.canonicalHash).toBe('canon-abc-123');
  });

  it('supports URL/status filtering, pagination, deletion cascade, and rich canonical diffs', () => {
    const baseRun: TestReport = {
      ...mockReport,
      id: 'cmp-run-1',
      url: 'https://staging.example.com/checkout',
      startTime: 1000,
      endTime: 2000,
      summary: {
        ...mockReport.summary,
        resilienceScore: 80,
        grade: 'B',
      },
      profileResults: [
        {
          ...mockReport.profileResults[0],
          findings: [
            {
              ...mockReport.profileResults[0].findings[0],
              id: 'f-run1-shared',
              canonicalHash: 'shared-hash-1',
              message: 'Button slightly clipped',
            },
            {
              ...mockReport.profileResults[0].findings[0],
              id: 'f-run1-fixed',
              canonicalHash: 'fixed-hash-2',
              message: 'Legacy TLS warning',
            },
          ],
        },
      ],
    };

    const nextRun: TestReport = {
      ...mockReport,
      id: 'cmp-run-2',
      url: 'https://prod.example.com/home',
      startTime: 2000,
      endTime: 3000,
      summary: {
        ...mockReport.summary,
        failedProfiles: 1,
        resilienceScore: 95,
        grade: 'A+',
      },
      profileResults: [
        {
          ...mockReport.profileResults[0],
          findings: [
            {
              ...mockReport.profileResults[0].findings[0],
              id: 'f-run2-shared',
              canonicalHash: 'shared-hash-1',
              message: 'Button slightly clipped (reworded)',
            },
            {
              ...mockReport.profileResults[0].findings[0],
              id: 'f-run2-new',
              canonicalHash: 'new-hash-3',
              message: 'Missing HSTS header',
            },
          ],
        },
      ],
    };

    saveTestReportToDb(baseRun, undefined, db);
    saveTestReportToDb(nextRun, undefined, db);

    const filteredUrl = listStoredRunsFiltered({ urlContains: 'staging' }, db);
    expect(filteredUrl.map((r) => r.id)).toEqual(['cmp-run-1']);

    const filteredStatus = listStoredRunsFiltered({ status: 'completed_with_findings' }, db);
    expect(filteredStatus.map((r) => r.id)).toEqual(['cmp-run-2']);

    const paged = listStoredRunsFiltered({ limit: 1, offset: 1 }, db);
    expect(paged.map((r) => r.id)).toEqual(['cmp-run-1']);

    const comparison = compareStoredRuns('cmp-run-1', 'cmp-run-2', db);
    expect(comparison?.scoreDelta).toBe(15);
    expect(comparison?.findingDiff).toEqual({
      newFindings: 1,
      fixedFindings: 1,
      persistingFindings: 1,
    });
    expect(comparison?.details?.newFindings[0]?.id).toBe('f-run2-new');
    expect(comparison?.details?.fixedFindings[0]?.id).toBe('f-run1-fixed');
    expect(comparison?.details?.persistingFindings[0]?.id).toBe('f-run2-shared');

    expect(deleteRun('cmp-run-1', db)).toBe(true);
    expect(deleteRun('cmp-run-1', db)).toBe(false);
    expect(getRunById('cmp-run-1', db)).toBeNull();
  });
});
