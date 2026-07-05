import { NextRequest, NextResponse } from 'next/server';
import { guardLead, getClientIp } from '@/lib/lead-guard';

const STRAPI_API_URL = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://cms.henrybarefoot.com/api';
const STRAPI_API_KEY = process.env.STRAPI_API_KEY;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Fake success: bots believe they succeeded and don't retry/adapt. Nothing is saved. */
function fakeSuccess() {
  return NextResponse.json(
    { success: true, message: 'Form submitted successfully' },
    { status: 200 }
  );
}

function validate(body: Record<string, unknown>): string | null {
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const message = String(body.message ?? '').trim();

  if (name.length < 2 || name.length > 100) return 'Invalid name';
  if (!EMAIL_RE.test(email) || email.length > 254) return 'Invalid email';
  if (message.length < 10 || message.length > 5000) return 'Message must be 10-5000 characters';
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const ipAddress = getClientIp(request);

    // Shared anti-spam guard: honeypot, Turnstile, company-email policy,
    // rate limit, content heuristics, time-trap.
    const guard = await guardLead(body, {
      route: 'contact',
      ip: ipAddress,
      requireTurnstile: true,
    });
    if (!guard.ok) {
      // Domain policy → real 400 the visitor sees; everything else → fake success.
      if (guard.kind === 'reject') {
        return NextResponse.json({ success: false, error: guard.error }, { status: guard.status });
      }
      return fakeSuccess();
    }

    // Reject malformed human input with a real error
    const validationError = validate(body);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    const userAgent = request.headers.get('user-agent') || 'unknown';
    const referrer = request.headers.get('referer') || request.headers.get('referrer') || '';

    // Save to Strapi - this triggers the webhook to n8n → CRM
    const strapiResponse = await fetch(`${STRAPI_API_URL}/contact-submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(STRAPI_API_KEY && { 'Authorization': `Bearer ${STRAPI_API_KEY}` }),
      },
      body: JSON.stringify({
        data: {
          name: String(body.name).trim(),
          email: String(body.email).trim(),
          phone: String(body.phone ?? ''),
          company: String(body.company ?? ''),
          message: String(body.message).trim(),
          source: 'Website',
          submittedAt: new Date().toISOString(),
          status: 'New',
          ipAddress,
          userAgent,
          referrer,
        },
      }),
    });

    if (!strapiResponse.ok) {
      const errorText = await strapiResponse.text();
      console.error('Strapi API error:', errorText);
      return NextResponse.json(
        { success: false, error: 'Failed to save submission' },
        { status: 500 }
      );
    }

    const data = await strapiResponse.json();

    return NextResponse.json({
      success: true,
      submissionId: data.data.id,
      message: 'Form submitted successfully'
    }, { status: 200 });

  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
