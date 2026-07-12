'use client';

import { useEffect } from 'react';

/**
 * Chatwoot live-chat widget (self-hosted). Loaded lazily — the SDK is heavy, and
 * the site holds a 94+ PageSpeed bar with the consent banner as the mobile LCP
 * element, so we defer the script until first interaction or a timeout (mirroring
 * the GTM loader in layout.tsx) rather than requesting it during initial paint.
 *
 * Always-on / strictly necessary: live chat is a first-party functional tool the
 * visitor chooses to use, so it is not gated behind a consent category. Disclosed
 * in the privacy policy. The website token is a public identifier (it ships in
 * every visitor's page), so a hardcoded fallback is safe.
 *
 * CSP: chatwoot.barefootdigital.dev (script-src + connect-src) and its wss:
 * variant (connect-src) are allow-listed in src/middleware.ts.
 */

const BASE_URL =
  process.env.NEXT_PUBLIC_CHATWOOT_BASE_URL || 'https://chatwoot.barefootdigital.dev';
const TOKEN =
  process.env.NEXT_PUBLIC_CHATWOOT_TOKEN || 'iD4ibcLPgFE5jcUxfQH5tDNV';

const SDK_SRC = `${BASE_URL}/packs/js/sdk.js`;

interface ChatwootSDK {
  run: (opts: { websiteToken: string; baseUrl: string }) => void;
}

declare global {
  interface Window {
    chatwootSDK?: ChatwootSDK;
    chatwootSettings?: Record<string, unknown>;
    $chatwoot?: unknown;
  }
}

let loaded = false;

function loadChatwoot() {
  if (loaded || typeof window === 'undefined') return;
  // $chatwoot is defined once run() completes; guards against a double init if
  // the SDK was already injected (e.g. HMR, or another mount).
  if (window.$chatwoot || document.querySelector(`script[src="${SDK_SRC}"]`)) {
    loaded = true;
    return;
  }
  loaded = true;

  window.chatwootSettings = { position: 'right', ...window.chatwootSettings };

  const script = document.createElement('script');
  script.src = SDK_SRC;
  script.async = true;
  script.onload = () => {
    window.chatwootSDK?.run({ websiteToken: TOKEN, baseUrl: BASE_URL });
  };
  document.head.appendChild(script);
}

const INTERACTION_EVENTS = ['scroll', 'click', 'touchstart', 'keydown'] as const;
// Later than the GTM 5s fallback so the chat SDK never competes with LCP or GTM.
const FALLBACK_MS = 7000;

export default function ChatwootWidget() {
  useEffect(() => {
    let done = false;
    const start = () => {
      if (done) return;
      done = true;
      cleanup();
      loadChatwoot();
    };
    const cleanup = () => {
      INTERACTION_EVENTS.forEach((e) => window.removeEventListener(e, start));
      clearTimeout(timer);
    };
    INTERACTION_EVENTS.forEach((e) =>
      window.addEventListener(e, start, { once: true, passive: true })
    );
    const timer = setTimeout(start, FALLBACK_MS);
    return cleanup;
  }, []);

  return null;
}
