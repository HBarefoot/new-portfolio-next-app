import { Metadata } from 'next';
import CaseStudiesPageContent from '@/components/case-studies/CaseStudiesPageContent';
import { seoMeta } from '@/lib/page-metadata';

const CASE_STUDIES_DESCRIPTION =
  'Explore detailed case studies of my client work, showcasing problem-solving approaches, technical solutions, and measurable results across various industries.';

export const metadata: Metadata = {
  title: 'Case Studies - Henry Barefoot',
  description: CASE_STUDIES_DESCRIPTION,
  ...seoMeta({ path: '/case-studies', title: 'Case Studies | Barefoot Digital', description: CASE_STUDIES_DESCRIPTION }),
};

export const revalidate = 60; // Revalidate every 60 seconds

export default async function CaseStudiesPage() {
  return <CaseStudiesPageContent locale="en" />;
}
