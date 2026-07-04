import { getSiteSettings } from '@/lib/strapi-api';
import SchedulerEmbed from '@/components/SchedulerEmbed';
import { Metadata } from 'next';
import { Clock, Phone, CheckCircle } from 'lucide-react';
import { JsonLd } from '@/components/JsonLd';
import { contactPageSchema } from '@/lib/schema';
import { seoMeta } from '@/lib/page-metadata';

const STRATEGY_DESCRIPTION =
  "Book a 15-minute call. We'll look at how your business handles incoming calls and leads, and show you where jobs are slipping away — no pitch, no obligation.";

export const metadata: Metadata = {
  // `absolute` bypasses the root layout's "%s | Barefoot Digital" template
  // so the title isn't doubled.
  title: { absolute: 'Book a 15-Minute Call | Barefoot Digital' },
  description: STRATEGY_DESCRIPTION,
  ...seoMeta({
    path: '/strategy',
    title: 'Book a 15-Minute Call | Barefoot Digital',
    description: STRATEGY_DESCRIPTION,
  }),
};

export default async function StrategyPage() {
  const siteSettings = await getSiteSettings();
  // Provider-agnostic scheduler URL. The Strapi field is still named
  // `calendlyUrl` for backwards-compatibility, but it may point at Calendly
  // or Cal.com — SchedulerEmbed detects the provider from the URL.
  const schedulerUrl = siteSettings?.calendlyUrl;

  // Fallback UI if no scheduler URL is configured
  if (!schedulerUrl) {
    return (
      <div className="min-h-screen pt-24 px-6 flex flex-col items-center justify-center text-center">
        <JsonLd data={contactPageSchema()} />
        <h1 className="text-4xl font-bold mb-4">Book your 15-minute call</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Scheduling is coming online shortly.
        </p>
        <a
          href="mailto:hb@barefootdigital.dev"
          className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90"
        >
          Email us instead
        </a>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd data={contactPageSchema()} />
      <div className="container mx-auto px-4 pt-20 pb-10 md:pt-28 md:pb-24">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-8 md:mb-12">
            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              Book your 15-minute call
            </h1>
            <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto mb-4">
              You reply, we talk, you leave with something useful. We&apos;ll look at how your
              business handles incoming calls and leads, and show you exactly where jobs are
              slipping away — no pitch marathon, no obligation.
            </p>
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto mb-8">
              ¿Prefieres hablar en español? Sin problema — menciónalo al reservar.
            </p>

            {/* Benefits Grid — compact horizontal rows on mobile, centered columns on desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-6 mb-8 md:mb-12 text-left sm:text-center">
              <div className="flex sm:flex-col items-center gap-3 sm:gap-0 p-3">
                <div className="w-12 h-12 flex-shrink-0 rounded-full bg-primary/10 flex items-center justify-center sm:mb-3">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-0.5 sm:mb-1">15 minutes</h3>
                  <p className="text-sm text-muted-foreground">Short and specific</p>
                </div>
              </div>
              <div className="flex sm:flex-col items-center gap-3 sm:gap-0 p-3">
                <div className="w-12 h-12 flex-shrink-0 rounded-full bg-primary/10 flex items-center justify-center sm:mb-3">
                  <Phone className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-0.5 sm:mb-1">Phone or video</h3>
                  <p className="text-sm text-muted-foreground">Whatever&apos;s easiest</p>
                </div>
              </div>
              <div className="flex sm:flex-col items-center gap-3 sm:gap-0 p-3">
                <div className="w-12 h-12 flex-shrink-0 rounded-full bg-primary/10 flex items-center justify-center sm:mb-3">
                  <CheckCircle className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-0.5 sm:mb-1">Walk away with answers</h3>
                  <p className="text-sm text-muted-foreground">
                    2–3 concrete fixes, whether or not we work together
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Scheduler embed (Calendly or Cal.com, detected from the URL) */}
          <SchedulerEmbed url={schedulerUrl} />

          {/* Alternative Contact */}
          <div className="text-center mt-8 pt-8 border-t border-border">
            <p className="text-sm text-muted-foreground mb-2">
              Prefer a different way to connect?
            </p>
            <a
              href="mailto:hb@barefootdigital.dev"
              className="text-primary hover:underline"
            >
              Send us an email instead
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
