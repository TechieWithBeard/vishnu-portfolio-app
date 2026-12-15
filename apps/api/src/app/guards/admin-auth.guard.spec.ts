import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { AdminAuthGuard } from './admin-auth.guard';

function mockContext(headers: Record<string, string | string[] | undefined>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers }),
    }),
  } as unknown as ExecutionContext;
}

describe('AdminAuthGuard', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env['ADMIN_API_TOKEN'];
    delete process.env['RENDER'];
    delete process.env['NODE_ENV'];
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('fails closed in production when ADMIN_API_TOKEN is missing', () => {
    process.env['RENDER'] = 'true';
    const guard = new AdminAuthGuard();
    expect(() => guard.canActivate(mockContext({}))).toThrow(ForbiddenException);
  });

  it('fails closed when NODE_ENV=production and ADMIN_API_TOKEN is missing', () => {
    process.env['NODE_ENV'] = 'production';
    const guard = new AdminAuthGuard();
    expect(() => guard.canActivate(mockContext({}))).toThrow(ForbiddenException);
  });

  it('allows local development requests when ADMIN_API_TOKEN is unset', () => {
    process.env['NODE_ENV'] = 'development';
    const guard = new AdminAuthGuard();
    expect(guard.canActivate(mockContext({}))).toBe(true);
  });

  it('rejects missing or invalid tokens when ADMIN_API_TOKEN is configured', () => {
    process.env['ADMIN_API_TOKEN'] = 'super-secret-token-123';
    const guard = new AdminAuthGuard();
    expect(() => guard.canActivate(mockContext({}))).toThrow(UnauthorizedException);
    expect(() =>
      guard.canActivate(mockContext({ 'x-admin-token': 'wrong-token-456' })),
    ).toThrow(UnauthorizedException);
  });

  it('accepts matching x-admin-token or Bearer authorization header', () => {
    process.env['ADMIN_API_TOKEN'] = 'super-secret-token-123';
    process.env['RENDER'] = 'true';
    const guard = new AdminAuthGuard();

    expect(
      guard.canActivate(mockContext({ 'x-admin-token': 'super-secret-token-123' })),
    ).toBe(true);
    expect(
      guard.canActivate(
        mockContext({ authorization: 'Bearer super-secret-token-123' }),
      ),
    ).toBe(true);
  });
});
