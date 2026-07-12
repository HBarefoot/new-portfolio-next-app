import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// EEA + UK — visitors here get the opt-in (consent-required) banner model.
// Add CH/BR/etc. later if those regions should also be treated as opt-in.
const EEA_UK = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU',
  'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', // EU
  'IS', 'LI', 'NO', // EEA
  'GB', // UK
]);

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  setSecurityHeaders(response, request);
  setRegionCookie(response, request);
  return response;
}

// Classify the visitor by Cloudflare's CF-IPCountry header and expose a readable
// (non-HttpOnly) cookie the consent banner reads to choose opt-in vs opt-out UX.
// This only drives banner wording — the legally-critical consent default is
// enforced by Google Consent Mode's own geo-detection in the layout.
function setRegionCookie(response: NextResponse, request: NextRequest) {
  const country = request.headers.get('cf-ipcountry')?.toUpperCase() ?? 'US';
  const region = EEA_UK.has(country) ? 'eu' : 'us';
  response.cookies.set('bf_region', region, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
  });
}

function setSecurityHeaders(response: NextResponse, request: NextRequest) {
  // Allow the site to be embedded in iframes from Strapi admin panel
  // This is required for the Preview feature to work
  const cmsUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL?.replace('/api', '') || 'http://localhost:1337';

  // Meta Conversions API Gateway (Cloud Run). The pixel config tells browsers to
  // POST events here, so without it in connect-src every event send is blocked.
  // Env-overridable because the Cloud Run hostname changes if the gateway is redeployed.
  const metaCapiGateway =
    process.env.NEXT_PUBLIC_META_CAPIG_ORIGIN ||
    'https://g020343ca36156-capig-un5jvanpzq-uc.a.run.app';

  // Chatwoot live-chat widget origin (self-hosted). The SDK script, its XHR, and
  // its WebSocket all target this host. Env-overridable to match the GTM/CMS pattern.
  const chatwootOrigin =
    process.env.NEXT_PUBLIC_CHATWOOT_BASE_URL || 'https://chatwoot.barefootdigital.dev';
  const chatwootWs = chatwootOrigin.replace(/^https:/, 'wss:');

  // Localhost origins are dev-only; production must not advertise them.
  const isDev = process.env.NODE_ENV !== 'production';

  // Set Content Security Policy
  // - frame-ancestors: Allow embedding from Strapi for preview
  // - script-src: Allow GTM, GA, Meta Pixel, Cloudflare, Vercel analytics
  // - img-src: Allow tracking pixels
  // - connect-src: Allow Strapi CMS API, analytics, and tracking endpoints
  //
  // Each directive is built from a list and de-duplicated so that ${cmsUrl}
  // (which resolves to the CMS origin in production) does not produce repeated
  // entries alongside the hardcoded production CMS host.
  const directive = (name: string, sources: string[]) =>
    `${name} ${Array.from(new Set(sources)).join(' ')}`;

  const csp = [
    directive('frame-ancestors', [
      "'self'",
      cmsUrl,
      'https://cms.henrybarefoot.com',
      'https://vercel.live',
      'https://vercel.com',
    ]),
    directive('script-src', [
      "'self'",
      "'unsafe-inline'",
      "'unsafe-eval'",
      'https://static.cloudflareinsights.com',
      'https://cdn.vercel-insights.com',
      'https://www.googletagmanager.com',
      'https://www.google-analytics.com',
      'https://ssl.google-analytics.com',
      'https://tagmanager.google.com',
      'https://va.vercel-scripts.com',
      'https://connect.facebook.net',
      // Meta Event Setup Tool loads www.facebook.com/signals/iwl.js. Only needed
      // when using that tool — standard events are built as tags in GTM, not here.
      'https://www.facebook.com',
      'https://vercel.live',
      'https://vercel.com',
      'https://snap.licdn.com',
      // Cal.com scheduler embed (loads app.cal.com/embed/embed.js).
      // Note: no frame-src directive is defined, so scheduler iframes
      // (Calendly + Cal.com) remain unrestricted — do NOT add frame-src here
      // or it would break the Calendly embed.
      'https://app.cal.com',
      'https://cal.com',
      // Cloudflare Turnstile widget (loads challenges.cloudflare.com/turnstile/v0/api.js).
      // Its iframe also relies on frame-src staying undefined (see note above).
      'https://challenges.cloudflare.com',
      // Chatwoot live-chat widget SDK (loads /packs/js/sdk.js).
      chatwootOrigin,
    ]),
    directive('img-src', [
      "'self'",
      'data:',
      'blob:',
      'https:',
      ...(isDev ? ['http://localhost:1337'] : []),
    ]),
    directive('connect-src', [
      "'self'",
      cmsUrl,
      'https://cms.henrybarefoot.com',
      'https://www.google-analytics.com',
      'https://analytics.google.com',
      'https://region1.google-analytics.com',
      'https://www.google.com',
      'https://*.vercel-insights.com',
      'https://www.facebook.com',
      'https://connect.facebook.net',
      // Meta Conversions API Gateway — browser POSTs every pixel event here.
      metaCapiGateway,
      ...(isDev ? ['http://localhost:8000'] : []),
      'https://performance-service-production.up.railway.app',
      'https://pagespeed.barefootdigital.dev',
      'https://vercel.live',
      'https://vercel.com',
      'wss://ws-us3.pusher.com',
      'https://www.googletagmanager.com',
      'https://px.ads.linkedin.com',
      // Cal.com scheduler embed API/data calls
      'https://app.cal.com',
      'https://cal.com',
      // Cloudflare Turnstile challenge/verification calls from the widget
      'https://challenges.cloudflare.com',
      // Chatwoot live-chat: SDK XHR + realtime WebSocket back to its origin.
      chatwootOrigin,
      chatwootWs,
    ]),
  ].join('; ');

  response.headers.set('Content-Security-Policy', `${csp};`);
}

export const config = {
  matcher: [
    // Match all paths except static files
    '/((?!_next/static|_next/image|favicon.ico|.*\\.).*)',
  ],
};
