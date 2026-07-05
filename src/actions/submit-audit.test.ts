import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COMPANY_EMAIL_MESSAGE, __resetRateLimit } from '@/lib/lead-guard';

// Server actions read the request headers; mock them so guardLead gets an IP.
vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9', 'user-agent': 'vitest' }),
}));

import { submitAudit } from './submit-audit';

const blueprint = (email: string) =>
  ({ email, leadSource: 'Blueprint Download', auditData: {} }) as const;

beforeEach(() => {
  __resetRateLimit();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  // No Strapi URL configured → the action returns demo-mode success once the
  // guard passes, so these tests never hit the network.
  delete process.env.NEXT_PUBLIC_STRAPI_API_URL;
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('submitAudit — guard integration', () => {
  it('rejects free-mail with the company-email policy message', async () => {
    const res = await submitAudit(blueprint('someone@gmail.com'));
    expect(res.success).toBe(false);
    expect(res.message).toBe(COMPANY_EMAIL_MESSAGE);
    expect(res.error).toBe(COMPANY_EMAIL_MESSAGE);
  });

  it('lets a business email through the guard (demo-mode success, nothing posted)', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const res = await submitAudit(blueprint('jane@acme.com'));
    expect(res.success).toBe(true);
    expect(res.message).toMatch(/demo mode/i); // guard passed, reached the Strapi-unset branch
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('drops (fake-success) when a honeypot is filled — nothing saved', async () => {
    const res = await submitAudit(blueprint('jane@acme.com'), undefined, { website: 'http://spam' });
    expect(res).toEqual({ success: true, message: 'Submission successful' });
  });

  it('drops (fake-success) when Turnstile is required, secret is set, and token is missing', async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'sekret');
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const res = await submitAudit(blueprint('jane@acme.com'), undefined, { requireTurnstile: true });
    // Fake success (distinct from the demo-mode message) and no Strapi call.
    expect(res).toEqual({ success: true, message: 'Submission successful' });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('passes when Turnstile is required and a valid token verifies (siteverify mocked)', async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'sekret');
    vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ success: true }) })));
    const res = await submitAudit(blueprint('jane@acme.com'), undefined, {
      requireTurnstile: true,
      turnstileToken: 'good-token',
    });
    // Guard passed → reached the Strapi-unset demo-mode branch.
    expect(res.success).toBe(true);
    expect(res.message).toMatch(/demo mode/i);
  });
});
