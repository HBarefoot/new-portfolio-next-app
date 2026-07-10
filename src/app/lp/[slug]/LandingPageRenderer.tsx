'use client';

import { LandingPageSection } from '@/types/strapi';
import {
  LPHeroSection,
  LPProblemSolutionSection,
  LPServicesSection,
  LPSocialProofSection,
  LPProcessSection,
  LPFaqSection,
  LPCtaSection,
  LPUrgencyBanner,
  LPTextSection,
} from '@/components/landing-page';
import Script from 'next/script';

interface Props {
  sections: LandingPageSection[];
  calendlyUrl?: string;
  trackingPixels?: {
    facebookPixel?: string;
    googleAnalytics?: string;
    [key: string]: string | undefined;
  };
}

export default function LandingPageRenderer({ sections, calendlyUrl, trackingPixels }: Props) {
  const renderSection = (section: LandingPageSection, index: number) => {
    const key = `section-${section.__component}-${section.id || index}`;

    switch (section.__component) {
      case 'landing-page.hero-section':
        return <LPHeroSection key={key} section={section} calendlyUrl={calendlyUrl} />;
      
      case 'landing-page.problem-solution-section':
        return <LPProblemSolutionSection key={key} section={section} />;
      
      case 'landing-page.services-section':
        return <LPServicesSection key={key} section={section} calendlyUrl={calendlyUrl} />;
      
      case 'landing-page.social-proof-section':
        return <LPSocialProofSection key={key} section={section} />;
      
      case 'landing-page.process-section':
        return <LPProcessSection key={key} section={section} />;
      
      case 'landing-page.faq-section':
        return <LPFaqSection key={key} section={section} />;
      
      case 'landing-page.cta-section':
        return <LPCtaSection key={key} section={section} calendlyUrl={calendlyUrl} />;
      
      case 'landing-page.urgency-banner':
        return <LPUrgencyBanner key={key} section={section} calendlyUrl={calendlyUrl} />;
      
      case 'landing-page.text-section':
        return <LPTextSection key={key} section={section} />;
      
      default:
        console.warn(`Unknown section component: ${(section as any).__component}`);
        return null;
    }
  };

  return (
    <>
      {/* Google Analytics */}
      {trackingPixels?.googleAnalytics && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${trackingPixels.googleAnalytics}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${trackingPixels.googleAnalytics}');
            `}
          </Script>
        </>
      )}

      {/*
        Meta Pixel is intentionally NOT loaded here. It is fired site-wide by GTM
        (GTM-MGZ8LLPP) via layout.tsx, which wraps /lp/[slug] too, so it is gated by
        Consent Mode and fires once. A hardcoded fbq('init') here would run outside
        consent and duplicate the pixel (Duplicate Pixel ID warning). The Strapi
        `trackingPixels.facebookPixel` field is now unused; route per-page pixels
        through GTM by path rather than re-adding a snippet here.
      */}

      {/* Render all sections */}
      {sections.map((section, index) => renderSection(section, index))}
    </>
  );
}
