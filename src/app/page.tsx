import { HeroSection } from '@/components/barefoot-home/hero-section';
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
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd data={servicesSchema()} />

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
