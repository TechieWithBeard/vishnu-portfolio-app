import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { createHmac } from 'crypto';
import { AdminAuthGuard } from '../guards/admin-auth.guard';
import { SupabaseService } from '../supabase/supabase.service';

export interface TrackVisitRequest {
  path?: string;
  referrer?: string;
  viewMode?: string;
}

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly supabaseService: SupabaseService) {}

  /**
   * Privacy-first visit beacon endpoint (no raw IPs or cookies stored).
   * Stores only normalized path, referrer hostname, view mode, device class,
   * and an HMAC-SHA256 daily visitor hash.
   */
  @Post('visit')
  @HttpCode(HttpStatus.ACCEPTED)
  async recordVisit(@Body() body: TrackVisitRequest, @Req() req?: any) {
    const cleanPath = this.normalizePath(body?.path);
    const referrerHost = this.extractReferrerHost(body?.referrer);
    const viewMode: 'ai' | 'classic' = body?.viewMode === 'classic' ? 'classic' : 'ai';

    const ua = String(req?.headers?.['user-agent'] || '');
    const deviceType: 'desktop' | 'mobile' = /mobile|android|iphone|ipad|ipod/i.test(ua)
      ? 'mobile'
      : 'desktop';

    const visitorHash = this.computeDailyVisitorHash(req);

    // Fire-and-forget persistence so visitors never wait on analytics
    void this.supabaseService.logSiteVisit({
      path: cleanPath,
      referrerHost,
      viewMode,
      deviceType,
      visitorHash,
    });

    return { accepted: true };
  }

  /**
   * Admin-only aggregated traffic dashboard summary.
   */
  @Get('summary')
  @UseGuards(AdminAuthGuard)
  async getSummary(@Query('days') days?: string) {
    const parsedDays = days ? parseInt(days, 10) : 30;
    return this.supabaseService.getSiteVisitSummary(
      Number.isFinite(parsedDays) ? parsedDays : 30,
    );
  }

  private normalizePath(raw?: string): string {
    const trimmed = String(raw || '/').trim();
    const withoutQuery = trimmed.split('?')[0].split('#')[0] || '/';
    const safe = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
    return safe.slice(0, 120);
  }

  private extractReferrerHost(raw?: string): string {
    if (!raw || typeof raw !== 'string') return 'direct';
    const trimmed = raw.trim();
    if (!trimmed) return 'direct';
    try {
      const host = new URL(trimmed).hostname.toLowerCase().replace(/^www\./, '');
      if (!host || host === 'techiewithbeard.com' || host === 'localhost' || host === '127.0.0.1') {
        return 'direct';
      }
      return host.slice(0, 100);
    } catch {
      return 'direct';
    }
  }

  private computeDailyVisitorHash(req?: any): string {
    const clientIp =
      (req?.headers?.['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req?.socket?.remoteAddress ||
      'anon';
    const dayBucket = new Date().toISOString().slice(0, 10);
    const salt = process.env['RATE_LIMIT_SALT'] || 'techiewithbeard-portfolio-guard-2026';
    return createHmac('sha256', salt)
      .update(`${clientIp}|${dayBucket}`)
      .digest('hex')
      .slice(0, 24);
  }
}
