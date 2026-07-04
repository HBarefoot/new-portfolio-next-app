'use client';

import { useEffect } from 'react';
import { InlineWidget, useCalendlyEventListener } from 'react-calendly';
import Cal, { getCalApi } from '@calcom/embed-react';
import { motion } from 'framer-motion';

declare global {
  interface Window {
    dataLayer: any[];
  }
}

// Fire a GTM dataLayer event on a completed booking. GTM forwards it to
// downstream analytics (GA / Meta / etc.); do not fire marketing pixels
// directly here. (This repo has no PostHog — dataLayer is the site-wide
// custom-event pattern, e.g. audit_cta_click / assessment_lead.)
function trackBookingCompleted(provider: string) {
  try {
    if (typeof window !== 'undefined' && window.dataLayer) {
      window.dataLayer.push({ event: 'booking_completed', provider });
    }
  } catch (err) {
    console.warn('dataLayer push skipped', err);
  }
}

interface SchedulerEmbedProps {
  /**
   * Provider-agnostic scheduler URL. Sourced from Strapi
   * `siteSettings.calendlyUrl` — the Strapi field keeps its historical name
   * but is treated here as a generic scheduler URL (Calendly or Cal.com).
   */
  url: string;
}

function EmbedWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <div className="calendly-embed-container rounded-lg overflow-hidden shadow-lg">
        {children}
      </div>
    </motion.div>
  );
}

function CalendlyScheduler({ url }: { url: string }) {
  useCalendlyEventListener({
    onEventScheduled: () => trackBookingCompleted('calendly'),
  });

  return <InlineWidget url={url} styles={{ height: '700px', minWidth: '320px' }} />;
}

function CalcomScheduler({ url }: { url: string }) {
  // Cal expects a calLink of "username" or "username/event-type", not a full
  // URL. Strip the origin and any leading/trailing slashes (a trailing slash,
  // e.g. from a bare-username link like cal.com/barefoot-digital/, breaks the embed).
  const calLink = (() => {
    const trim = (s: string) => s.replace(/^\/+|\/+$/g, '');
    try {
      return trim(new URL(url).pathname);
    } catch {
      return trim(url.replace(/^https?:\/\/(www\.)?cal\.com/i, ''));
    }
  })();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cal = await getCalApi();
      if (cancelled) return;
      cal('on', {
        action: 'bookingSuccessful',
        callback: () => trackBookingCompleted('calcom'),
      });
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Cal
      calLink={calLink}
      style={{ width: '100%', height: '700px', overflow: 'scroll' }}
    />
  );
}

export default function SchedulerEmbed({ url }: SchedulerEmbedProps) {
  const lower = url.toLowerCase();

  // Order matters: "calendly.com" must be checked before "cal.com".
  if (lower.includes('calendly.com')) {
    return (
      <EmbedWrapper>
        <CalendlyScheduler url={url} />
      </EmbedWrapper>
    );
  }

  if (lower.includes('cal.com')) {
    return (
      <EmbedWrapper>
        <CalcomScheduler url={url} />
      </EmbedWrapper>
    );
  }

  // Unknown provider — graceful degradation: link out to the scheduler.
  return (
    <div className="text-center">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90"
      >
        Open the scheduler
      </a>
    </div>
  );
}
