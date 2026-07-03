import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Free Website Performance Audit — Barefoot Digital',
    description:
        'Run a free, instant Lighthouse-powered audit. See how your site speed, accessibility, and SEO scores translate into lost leads and revenue — results in ~15 seconds.',
    alternates: { canonical: '/demos/website-audit' },
    openGraph: {
        title: 'Free Website Performance Audit — Barefoot Digital',
        description:
            'Instant Lighthouse-powered audit: speed, accessibility, and SEO scores translated into real business impact.',
        type: 'website',
        url: '/demos/website-audit',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Free Website Performance Audit — Barefoot Digital',
        description:
            'Instant Lighthouse-powered audit: speed, accessibility, and SEO scores translated into real business impact.',
    },
};

export default function WebsiteAuditLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
