import { AnalyticsController } from './analytics.controller';

describe('AnalyticsController', () => {
  it('normalizes path, extracts referrer host, classifies mobile/desktop, and hashes IP without storing raw IP', async () => {
    const logSiteVisit = jest.fn().mockResolvedValue(undefined);
    const getSiteVisitSummary = jest.fn().mockResolvedValue({ totalVisits: 1 });
    const controller = new AnalyticsController({
      logSiteVisit,
      getSiteVisitSummary,
    } as any);

    const res = await controller.recordVisit(
      {
        path: '/demos?demo=ai-resume-rag#top',
        referrer: 'https://www.linkedin.com/feed/update/123',
        viewMode: 'ai',
      },
      {
        headers: {
          'x-forwarded-for': '203.0.113.42, 10.0.0.1',
          'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
        },
      },
    );

    expect(res).toEqual({ accepted: true });
    expect(logSiteVisit).toHaveBeenCalledTimes(1);

    const logged = logSiteVisit.mock.calls[0][0];
    expect(logged.path).toBe('/demos');
    expect(logged.referrerHost).toBe('linkedin.com');
    expect(logged.viewMode).toBe('ai');
    expect(logged.deviceType).toBe('mobile');
    expect(logged.visitorHash).toMatch(/^[a-f0-9]{24}$/);
    expect(logged.visitorHash).not.toContain('203.0.113.42');
  });

  it('normalizes self-referrals and malformed referrers to direct', async () => {
    const logSiteVisit = jest.fn().mockResolvedValue(undefined);
    const controller = new AnalyticsController({ logSiteVisit } as any);

    await controller.recordVisit(
      { path: '/', referrer: 'https://www.techiewithbeard.com/experience' },
      { headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X)' } },
    );

    const logged = logSiteVisit.mock.calls[0][0];
    expect(logged.referrerHost).toBe('direct');
    expect(logged.deviceType).toBe('desktop');
  });
});
