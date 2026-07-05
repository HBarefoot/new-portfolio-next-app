/**
 * Shared anti-spam guard for every lead-capturing API route.
 *
 * Layers, in order (see `guardLead`):
 *   1. Honeypot            — hidden field non-empty → drop
 *   2. Turnstile           — server-side siteverify (when required) → drop on fail
 *   3. Email-domain policy — free/disposable providers → REAL 400 (B2B policy, not bot detection)
 *   4. Rate limit          — in-memory sliding window per IP+route → drop
 *   5. Content heuristics   — link stuffing / BBCode / non-Latin body → drop
 *   6. Time-trap           — sub-human fill time → drop (cheap extra signal only)
 *
 * "Drop" = fake success (bots believe they won, nothing is saved) + a greppable
 * console.warn. The email-domain rejection is the ONE case that returns a real
 * 400 with a human message, because it's a business policy a real person needs
 * to see — not a silent bot trap.
 *
 * This module is framework-agnostic (no `next/*` imports) so it stays unit-testable.
 */

// ── Email-domain policy ──────────────────────────────────────────────────────
// Kept as simple, exported arrays so the lists are trivial to extend. A trailing
// `.*` marks a provider "family" (e.g. `yahoo.*` → yahoo.com, yahoo.co.uk) and is
// matched by first-label + shallow-depth so look-alikes like `yahoo.com.evil.co`
// do NOT match. Exact entries (no `.*`) match only on a full domain equality.

export const FREE_EMAIL_DOMAINS: string[] = [
  'gmail.com', 'googlemail.com',
  'yahoo.*',
  'outlook.*', 'hotmail.*', 'live.*', 'msn.com',
  'aol.com',
  'icloud.com', 'me.com', 'mac.com',
  'proton.me', 'protonmail.com',
  'gmx.*',
  'zoho.com',
  'mail.com', 'mail.ru',
  'yandex.*',
  'comcast.net', 'att.net', 'bellsouth.net', 'verizon.net', 'sbcglobal.net',
];

export const DISPOSABLE_EMAIL_DOMAINS: string[] = [
  'mailinator.com', 'guerrillamail.com', '10minutemail.com',
  'tempmail.*', 'temp-mail.org', 'yopmail.com', 'sharklasers.com',
  'getnada.com', 'trashmail.com', 'maildrop.cc', 'mohmal.com', 'fakeinbox.com',
];

/** Friendly, human message returned on a domain-policy rejection (a 400, not a drop). */
export const COMPANY_EMAIL_MESSAGE =
  "Please use your company email address. Don't have one? Text or call us at +1 (954) 280-9309 instead.";

/** Extract the lowercased domain from an email, or '' if it isn't parseable. */
export function emailDomain(email: string): string {
  const at = email.lastIndexOf('@');
  if (at === -1) return '';
  return email
    .slice(at + 1)
    .trim()
    .toLowerCase()
    .replace(/\.+$/, ''); // drop a trailing dot (foo@bar.com.)
}

function domainMatchesPattern(domain: string, pattern: string): boolean {
  if (pattern.endsWith('.*')) {
    // Family match: first label equals the family name, and the domain is a
    // shallow registrable domain (2–3 labels). This blocks yahoo.com and
    // yahoo.co.uk but NOT yahoo.com.evil.co (4 labels) or my-yahoo.com.
    const base = pattern.slice(0, -2);
    const labels = domain.split('.');
    return labels[0] === base && labels.length >= 2 && labels.length <= 3;
  }
  return domain === pattern;
}

/**
 * Classify an email's domain against the free/disposable lists.
 * Case-insensitive; returns null for business/unknown domains (allowed).
 */
export function classifyEmailDomain(email: string): 'free' | 'disposable' | null {
  const domain = emailDomain(email);
  if (!domain) return null;
  if (DISPOSABLE_EMAIL_DOMAINS.some((p) => domainMatchesPattern(domain, p))) return 'disposable';
  if (FREE_EMAIL_DOMAINS.some((p) => domainMatchesPattern(domain, p))) return 'free';
  return null;
}

// ── Turnstile ────────────────────────────────────────────────────────────────

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/**
 * Verify a Turnstile token server-side.
 * - No `TURNSTILE_SECRET_KEY` (local dev) → `{ ok: true, skipped: true }` (never hard-fail dev/builds).
 * - Secret set + missing/empty token → `{ ok: false }`.
 * - Secret set + token → real siteverify call; network/parse errors fail closed (`ok: false`).
 */
export async function verifyTurnstile(
  token: unknown,
  ip: string
): Promise<{ ok: boolean; skipped: boolean }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.warn('[lead-guard] TURNSTILE_SECRET_KEY unset — skipping Turnstile verification');
    return { ok: true, skipped: true };
  }
  if (typeof token !== 'string' || token.trim() === '') {
    return { ok: false, skipped: false };
  }
  try {
    const params = new URLSearchParams({ secret, response: token });
    if (ip && ip !== 'unknown') params.set('remoteip', ip);
    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });
    const data = (await res.json().catch(() => ({ success: false }))) as { success?: boolean };
    return { ok: data.success === true, skipped: false };
  } catch (err) {
    console.error('[lead-guard] Turnstile verification error', err);
    return { ok: false, skipped: false };
  }
}

// ── Rate limiting (in-memory, per serverless instance) ───────────────────────
// Best-effort only: serverless instances don't share memory, so a determined
// attacker fanning across instances gets more than the nominal cap. The strong
// layer is Turnstile — this just blunts trivial single-instance floods. For a
// hard limit, add the Cloudflare rate-limiting rule noted in the PR.

const rateStore = new Map<string, number[]>();

export interface RateLimitConfig {
  max: number;
  windowMs: number;
}

export const DEFAULT_RATE_LIMIT: RateLimitConfig = { max: 3, windowMs: 60 * 60 * 1000 };

/**
 * Sliding-window check. Returns true if the request is ALLOWED (and records it),
 * false if the window is already full. `now` is injectable for tests.
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig = DEFAULT_RATE_LIMIT,
  now: number = Date.now()
): boolean {
  const recent = (rateStore.get(key) ?? []).filter((t) => now - t < config.windowMs);
  if (recent.length >= config.max) {
    rateStore.set(key, recent);
    return false;
  }
  recent.push(now);
  rateStore.set(key, recent);
  return true;
}

/** Test helper: wipe the in-memory rate-limit store. */
export function __resetRateLimit(): void {
  rateStore.clear();
}

// ── Content heuristics ───────────────────────────────────────────────────────

/** Cheap message-body spam signals. Returns a reason string, or null if clean. */
export function spamContentReason(message: string): string | null {
  if ((message.match(/https?:\/\//gi) || []).length >= 3) return 'link-stuffing';
  if (/\[(?:url|link)\b/i.test(message)) return 'bbcode-links';
  // Entirely non-Latin body: has real letters but not a single Latin a–z.
  const letters = message.match(/\p{L}/gu) || [];
  if (letters.length >= 5 && !/[a-z]/i.test(message)) return 'non-latin-script';
  return null;
}

// ── Client IP ────────────────────────────────────────────────────────────────

/** Best-effort client IP from proxy headers (matches the routes' existing logic). */
export function getClientIp(req: { headers: { get(name: string): string | null } }): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

// ── The guard ────────────────────────────────────────────────────────────────

export interface GuardOptions {
  /** Route name for logging + rate-limit bucketing (e.g. 'contact'). */
  route: string;
  /** Client IP (use getClientIp). */
  ip: string;
  /** Require a valid Turnstile token. Only true for routes with a real UI widget. */
  requireTurnstile?: boolean;
  /** Apply the free/disposable email-domain policy to body.email. Default true. */
  checkEmail?: boolean;
  /** Apply body.message content heuristics. Default true. */
  checkContent?: boolean;
  /** Rate-limit config, or false to disable. Default 3/hour. */
  rateLimit?: RateLimitConfig | false;
}

export type GuardResult =
  | { ok: true }
  /** Silently drop as a fake success — nothing should be persisted. */
  | { ok: false; kind: 'drop'; reason: string }
  /** Return a real error response to a human (currently only the email policy). */
  | { ok: false; kind: 'reject'; status: number; error: string };

/**
 * Run the shared guard against a parsed request body. The caller maps the result
 * to a response: `drop` → the route's usual success shape (via fakeSuccess),
 * `reject` → a real error with the given status/message.
 */
export async function guardLead(
  body: Record<string, unknown>,
  opts: GuardOptions
): Promise<GuardResult> {
  const {
    route,
    ip,
    requireTurnstile = false,
    checkEmail = true,
    checkContent = true,
    rateLimit = DEFAULT_RATE_LIMIT,
  } = opts;

  const drop = (reason: string): GuardResult => {
    console.warn(`[lead-guard] ${route} drop (${reason})`, { ip });
    return { ok: false, kind: 'drop', reason };
  };

  // 1. Honeypot — hidden "website" field must stay empty.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return drop('honeypot');
  }

  // 2. Turnstile (only when the route has a real widget).
  if (requireTurnstile) {
    const { ok } = await verifyTurnstile(body.turnstileToken, ip);
    if (!ok) return drop('turnstile');
  }

  // 3. Email-domain policy — a real 400 with a human message (B2B: company email only).
  if (checkEmail) {
    const email = typeof body.email === 'string' ? body.email : '';
    if (email.includes('@')) {
      const cls = classifyEmailDomain(email);
      if (cls) {
        console.warn(`[lead-guard] ${route} email-policy reject (${cls})`, { ip });
        return { ok: false, kind: 'reject', status: 400, error: COMPANY_EMAIL_MESSAGE };
      }
    }
  }

  // 4. Rate limit.
  if (rateLimit) {
    if (!checkRateLimit(`${route}:${ip}`, rateLimit)) return drop('rate-limit');
  }

  // 5. Content heuristics.
  if (checkContent && typeof body.message === 'string' && body.message.trim() !== '') {
    const reason = spamContentReason(body.message);
    if (reason) return drop(reason);
  }

  // 6. Time-trap — cheap extra only; trivially forgeable, so absence is NOT penalized.
  const startedAt = Number(body.startedAt);
  if (Number.isFinite(startedAt) && Date.now() - startedAt < 3000) {
    return drop('time-trap');
  }

  return { ok: true };
}
