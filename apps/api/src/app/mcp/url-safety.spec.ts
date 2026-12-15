import {
  isPrivateOrInternalHost,
  sanitizeOllamaUrl,
  sanitizeOpenAiBaseUrl,
  sanitizeTargetUrl,
} from './url-safety';

describe('URL Safety & SSRF Prevention', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env['RENDER'];
    delete process.env['NODE_ENV'];
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('identifies private, loopback, and cloud metadata addresses', () => {
    expect(isPrivateOrInternalHost('169.254.169.254')).toBe(true);
    expect(isPrivateOrInternalHost('127.0.0.1')).toBe(true);
    expect(isPrivateOrInternalHost('10.0.0.5')).toBe(true);
    expect(isPrivateOrInternalHost('192.168.1.1')).toBe(true);
    expect(isPrivateOrInternalHost('localhost')).toBe(true);
    expect(isPrivateOrInternalHost('metadata.internal')).toBe(true);
    expect(isPrivateOrInternalHost('api.openai.com')).toBe(false);
  });

  it('restricts target_url to verified portfolio domains', () => {
    expect(sanitizeTargetUrl('https://www.techiewithbeard.com/demos')).toBe(
      'https://www.techiewithbeard.com',
    );
    expect(sanitizeTargetUrl('https://vishnu-portfolio-api.onrender.com/mcp/sse')).toBe(
      'https://vishnu-portfolio-api.onrender.com',
    );
    expect(sanitizeTargetUrl('http://169.254.169.254/latest/meta-data')).toBe(
      'https://www.techiewithbeard.com',
    );
    expect(sanitizeTargetUrl('https://evil.example.com/phish')).toBe(
      'https://www.techiewithbeard.com',
    );
  });

  it('blocks custom openai_base_url when caller does not provide their own key', () => {
    expect(sanitizeOpenAiBaseUrl('https://attacker.example.com/v1', false)).toBeUndefined();
    expect(sanitizeOpenAiBaseUrl('http://127.0.0.1:8080/v1', true)).toBeUndefined();
    expect(sanitizeOpenAiBaseUrl('https://169.254.169.254/v1', true)).toBeUndefined();
    expect(sanitizeOpenAiBaseUrl('https://openrouter.ai/api/v1/', true)).toBe(
      'https://openrouter.ai/api/v1',
    );
  });

  it('blocks ollama_url in production and only permits localhost in dev', () => {
    expect(sanitizeOllamaUrl('http://localhost:11434/api')).toBe('http://localhost:11434');
    expect(sanitizeOllamaUrl('http://10.0.0.5:11434')).toBeUndefined();

    process.env['RENDER'] = 'true';
    expect(sanitizeOllamaUrl('http://localhost:11434')).toBeUndefined();
  });
});
