import { isIP } from 'net';

const DEFAULT_PORTFOLIO_TARGET = 'https://www.techiewithbeard.com';

const ALLOWED_PORTFOLIO_HOSTS = new Set([
  'techiewithbeard.com',
  'www.techiewithbeard.com',
  'vishnu-portfolio-api.onrender.com',
]);

function isProductionEnv(): boolean {
  return Boolean(process.env['RENDER']) || process.env['NODE_ENV'] === 'production';
}

/**
 * Checks whether a hostname resolves cleanly to a private, loopback, link-local,
 * or metadata address literal (blocking SSRF probes against cloud metadata or internal services).
 */
export function isPrivateOrInternalHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return true;

  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    return true;
  }

  const ipVersion = isIP(host);
  if (ipVersion === 4) {
    const parts = host.split('.').map(Number);
    const [a, b] = parts;
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
  } else if (ipVersion === 6) {
    if (
      host === '::1' ||
      host.startsWith('fe80:') ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('::ffff:127.') ||
      host.startsWith('::ffff:10.') ||
      host.startsWith('::ffff:169.254.') ||
      host.startsWith('::ffff:192.168.')
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Restricts `target_url` to verified portfolio origins so callers cannot pivot
 * server-side MCP discovery/fetch requests toward arbitrary hosts or internal IPs.
 */
export function sanitizeTargetUrl(rawUrl?: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return DEFAULT_PORTFOLIO_TARGET;
  }

  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.username || parsed.password) {
      return DEFAULT_PORTFOLIO_TARGET;
    }

    const host = parsed.hostname.toLowerCase();
    const isLocalDevHost = !isProductionEnv() && (host === 'localhost' || host === '127.0.0.1');

    if (ALLOWED_PORTFOLIO_HOSTS.has(host) && parsed.protocol === 'https:') {
      return parsed.origin;
    }

    if (isLocalDevHost && (parsed.protocol === 'http:' || parsed.protocol === 'https:')) {
      return parsed.origin;
    }
  } catch {
    // Fall back to canonical portfolio URL
  }

  return DEFAULT_PORTFOLIO_TARGET;
}

/**
 * Prevents exfiltration of the server's `OPENAI_API_KEY` to an attacker-supplied base URL.
 * Only permits a custom HTTPS non-private `openai_base_url` when the caller supplied their own API key.
 */
export function sanitizeOpenAiBaseUrl(
  rawUrl?: string,
  hasCustomOpenAiKey?: boolean,
): string | undefined {
  if (!hasCustomOpenAiKey || !rawUrl || typeof rawUrl !== 'string') {
    return undefined;
  }

  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      return undefined;
    }
    if (isPrivateOrInternalHost(parsed.hostname)) {
      return undefined;
    }
    return parsed.toString().replace(/\/$/, '');
  } catch {
    return undefined;
  }
}

/**
 * Restricts caller-supplied `ollama_url` overrides. Blocked in hosted production;
 * in local development limited strictly to localhost Ollama endpoints.
 */
export function sanitizeOllamaUrl(rawUrl?: string): string | undefined {
  if (isProductionEnv() || !rawUrl || typeof rawUrl !== 'string') {
    return undefined;
  }

  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (host === 'localhost' || host === '127.0.0.1') &&
      !parsed.username &&
      !parsed.password
    ) {
      return parsed.origin;
    }
  } catch {
    // Ignore malformed URLs
  }

  return undefined;
}
