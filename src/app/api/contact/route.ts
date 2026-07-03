import { NextRequest, NextResponse } from 'next/server';

const STRAPI_API_URL = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://cms.henrybarefoot.com/api';
const STRAPI_API_KEY = process.env.STRAPI_API_KEY;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_FILL_MS = 3000; // humans take longer than 3s to fill a form

/** Fake success: bots believe they succeeded and don't retry/adapt. Nothing is saved. */
function fakeSuccess() {
  return NextResponse.json(
    { success: true, message: 'Form submitted successfully' },
    { status: 200 }
  );
}

function isSpam(body: Record<string, unknown>): string | null {
  // 1. Honeypot: hidden "website" field must stay empty (humans never see it)
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return 'honeypot';
  }

  // 2. Time trap: form injects startedAt on mount; direct API posts lack it,
  //    and sub-3-second submissions are not human
  const startedAt = Number(body.startedAt);
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return 'time-trap';
  }

  // 3. Content heuristics
  const message = String(body.message ?? '');
  const linkCount = (message.match(/https?:\/\//gi) || []).length;
  if (linkCount >= 3) return 'link-stuffing';

  return null;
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

    // Silently drop bot traffic
    const spamReason = isSpam(body);
    if (spamReason) {
      console.warn(`Contact spam dropped (${spamReason})`, {
        ip: request.headers.get('x-forwarded-for') || 'unknown',
      });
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

    // Get request metadata
    const ipAddress = request.headers.get('x-forwarded-for') ||
                      request.headers.get('x-real-ip') ||
                      'unknown';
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
