import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'crypto';

/**
 * Protects administrative mutation endpoints and private visitor query logs.
 * Requires a constant-time match against `ADMIN_API_TOKEN` (`x-admin-token` header
 * or `Authorization: Bearer <token>`). In production (`RENDER` or `NODE_ENV=production`),
 * missing server configuration fails closed instead of leaving mutations open.
 */
@Injectable()
export class AdminAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const expectedToken = (process.env.ADMIN_API_TOKEN || '').trim();
    const isProduction =
      Boolean(process.env.RENDER) || process.env.NODE_ENV === 'production';

    if (!expectedToken) {
      if (isProduction) {
        throw new ForbiddenException(
          'Admin endpoints are locked: ADMIN_API_TOKEN is not configured.',
        );
      }
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      headers?: Record<string, string | string[] | undefined>;
    }>();

    const provided = this.extractToken(request?.headers);
    if (!provided || !this.constantTimeEquals(provided, expectedToken)) {
      throw new UnauthorizedException(
        'Valid admin authentication token is required.',
      );
    }

    return true;
  }

  private extractToken(
    headers?: Record<string, string | string[] | undefined>,
  ): string {
    if (!headers) {
      return '';
    }

    const headerToken = headers['x-admin-token'];
    if (typeof headerToken === 'string' && headerToken.trim()) {
      return headerToken.trim();
    }
    if (Array.isArray(headerToken) && headerToken[0]?.trim()) {
      return headerToken[0].trim();
    }

    const authHeader = headers['authorization'];
    const authValue = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    if (typeof authValue === 'string' && authValue.toLowerCase().startsWith('bearer ')) {
      return authValue.slice(7).trim();
    }

    return '';
  }

  private constantTimeEquals(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) {
      return false;
    }
    return timingSafeEqual(bufA, bufB);
  }
}
