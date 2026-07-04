/**
 * JSON-LD structured data builders (SEO + AI-SEO/GEO).
 *
 * The site-wide ProfessionalService node (rendered in the root layout, so it's
 * present on every page) carries @id = ORG_ID. Page-level schemas reference it
 * by @id (`provider`, `publisher`, `about`) so crawlers merge the graph and the
 * business facts live in exactly one place.
 *
 * All facts here are verbatim from the company handoff — do not invent others.
 */

export const SITE_URL = "https://www.barefootdigital.dev";
export const ORG_ID = `${SITE_URL}/#organization`;

const AREA_SERVED = [
  { "@type": "AdministrativeArea", name: "Broward County" },
  { "@type": "AdministrativeArea", name: "Miami-Dade County" },
  { "@type": "City", name: "Fort Lauderdale" },
  { "@type": "City", name: "Miami" },
  "Remote",
];

/** Site-wide identity: ProfessionalService (a LocalBusiness → Organization subtype). */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": ORG_ID,
    name: "Barefoot Digital",
    legalName: "Astral Events Miami LLC d/b/a Barefoot Digital",
    url: SITE_URL,
    telephone: "+19542809309",
    email: "hb@barefootdigital.dev",
    description:
      "AI adoption — strategy, enablement, and production AI systems, plus AI automation for local service businesses. Based in South Florida (Broward and Miami-Dade), serving clients remotely.",
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/HBeat-youtube-logo.webp`,
    },
    image: `${SITE_URL}/og-default.png`,
    founder: { "@type": "Person", name: "Henry Barefoot" },
    areaServed: AREA_SERVED,
    knowsLanguage: ["en", "es"],
    sameAs: [
      "https://github.com/HBarefoot",
      "https://www.linkedin.com/in/hbarefoot/",
    ],
  };
}

// Descriptions kept identical to the homepage services cards so page + schema
// can't drift (src/components/barefoot-home/services-section.tsx).
const SERVICES = [
  {
    name: "AI Readiness Audit",
    description:
      "A flat-fee diagnostic that maps where AI can help your operations — and where it can't yet — with a prioritized, actionable roadmap.",
  },
  {
    name: "Custom AI & Automation Systems",
    description:
      "RAG, AI agents, and automation built into your stack — document processing, internal tools, and workflows that run in production.",
  },
  {
    name: "Full-Stack AI Engineering",
    description:
      "Production applications and infrastructure — Next.js, FastAPI, and modern tooling — built to scale.",
  },
  {
    name: "AI Enablement & Training",
    description:
      "Workshops and hands-on guidance that get your team confidently using AI — practical, role-specific, grounded in real tools.",
  },
];

/** Homepage: one Service per productized offering, provider → the Organization. */
export function servicesSchema() {
  return SERVICES.map((s) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.description,
    provider: { "@id": ORG_ID },
    areaServed: AREA_SERVED,
  }));
}

/**
 * /audit: the AI Readiness Audit as a Service. Price is included only because
 * the page visibly displays "$4,500" — keep schema and page in lockstep.
 */
export function auditServiceSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}/audit#service`,
    name: "AI Readiness Audit",
    serviceType: "AI readiness assessment",
    description:
      'A fixed-scope, fixed-price engagement that turns "we should be doing something with AI" into a prioritized, costed roadmap your team can execute.',
    provider: { "@id": ORG_ID },
    areaServed: AREA_SERVED,
    offers: {
      "@type": "Offer",
      price: "4500",
      priceCurrency: "USD",
    },
  };
}

/** Build a FAQPage from the same items the visible FAQ renders. */
export function faqPageSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.question,
      acceptedAnswer: { "@type": "Answer", text: it.answer },
    })),
  };
}

/** /strategy: a ContactPage with a ScheduleAction pointing at the booking page. */
export function contactPageSchema() {
  const url = `${SITE_URL}/strategy`;
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${url}#contactpage`,
    url,
    name: "Book a 15-Minute Call",
    about: { "@id": ORG_ID },
    potentialAction: {
      "@type": "ScheduleAction",
      name: "Book a 15-minute call",
      target: url,
    },
  };
}

/**
 * /about: a ProfilePage whose mainEntity is the Person (Henry Barefoot).
 * worksFor references the site-wide Organization by @id. sameAs mirrors the
 * profiles listed on the Organization node (LinkedIn + GitHub).
 */
export function aboutProfilePageSchema() {
  const url = `${SITE_URL}/about`;
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#profilepage`,
    url,
    name: "About Henry Barefoot",
    mainEntity: {
      "@type": "Person",
      "@id": `${SITE_URL}/#henry-barefoot`,
      name: "Henry Barefoot",
      jobTitle: "Founder & Principal Engineer",
      worksFor: { "@id": ORG_ID },
      url,
      sameAs: [
        "https://www.linkedin.com/in/hbarefoot/",
        "https://github.com/HBarefoot",
      ],
    },
  };
}

/** /blog/[slug]: BlogPosting wired from Strapi fields (no hardcoded dates). */
export function blogPostingSchema(post: {
  title: string;
  slug: string;
  publishedAt?: string;
  updatedAt?: string;
  description?: string;
  image?: string;
}) {
  const url = `${SITE_URL}/blog/${post.slug}`;
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: { "@type": "Person", name: "Henry Barefoot", url: SITE_URL },
    publisher: { "@id": ORG_ID },
  };
  if (post.publishedAt) schema.datePublished = post.publishedAt;
  schema.dateModified = post.updatedAt || post.publishedAt;
  if (post.description) schema.description = post.description;
  if (post.image) schema.image = [post.image];
  return schema;
}
