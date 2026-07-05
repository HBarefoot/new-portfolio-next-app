import { HeroSection } from '@/components/barefoot-home/hero-section';
import { PageScrub } from '@/components/barefoot-home/page-scrub';
import { ServicesSection } from '@/components/barefoot-home/services-section';
import { FeaturedWorkSection } from '@/components/barefoot-home/featured-work-section';
import { LeadMagnetSection } from '@/components/barefoot-home/lead-magnet-section';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { servicesSchema } from '@/lib/schema';
import { seoMeta } from '@/lib/page-metadata';

export const metadata: Metadata = seoMeta({
  path: '/',
  title: 'Barefoot Digital — AI Adoption & Production AI Systems',
  description:
    'Barefoot Digital helps organizations adopt AI that works — strategy, enablement, and production systems, backed by shipped tools (Engram, Paw) and real deployments.',
});

export default function Home() {
  return (
    // `dark` scopes the dark-mode tokens to the whole homepage: the scrub
    // backdrop is a fixed canvas behind every section, so sections stay
    // transparent and the page reads as one continuous dark scene.
    <main className="dark relative min-h-screen text-foreground">
      <JsonLd data={servicesSchema()} />
      <PageScrub />

      {/* Hero Section - The new pivot */}
      <div id="hero">
        <HeroSection />
      </div>

      {/* Services - New section */}
      <ServicesSection />

      {/* Featured Work - Replaces Projects, mapped to 'work' */}
      <FeaturedWorkSection />

      {/* Lead Magnet - New conversion element 
          This IS the 'Get the Automation Blueprint' section
      */}
      <LeadMagnetSection />

      {/* Empty divs for legacy anchor links */}
      <div id="about" className="h-0 w-0" />
      <div id="projects-gallery" className="h-0 w-0" />
    </main>
  );
}
