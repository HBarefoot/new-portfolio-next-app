import type { Metadata } from "next";
import Link from "next/link";
import AuditCtaButton from "./AuditCtaButton";
import AuditFaq from "./AuditFaq";
import { auditFaqItems } from "./faq-data";
import { JsonLd } from "@/components/JsonLd";
import { faqPageSchema, auditServiceSchema } from "@/lib/schema";

export const metadata: Metadata = {
    // `absolute` avoids the root "%s | Barefoot Digital" template doubling the brand.
    title: { absolute: "AI Readiness Audit — Barefoot Digital" },
    description:
        "A fixed-scope, fixed-price engagement that turns \"we should be doing something with AI\" into a prioritized, costed roadmap your team can execute — in two weeks.",
    keywords: [
        "AI readiness audit",
        "AI strategy",
        "AI adoption",
        "AI roadmap",
        "AI consulting",
        "operations AI",
        "Barefoot Digital",
    ],
    alternates: { canonical: "/audit" },
    openGraph: {
        title: "AI Readiness Audit — Barefoot Digital",
        description:
            "Know exactly where AI fits in your organization — in two weeks. A fixed-scope, fixed-price audit that ends in a prioritized, costed roadmap.",
        type: "website",
        url: "/audit",
    },
    twitter: {
        card: "summary_large_image",
        title: "AI Readiness Audit — Barefoot Digital",
        description:
            "Know exactly where AI fits in your organization — in two weeks. A prioritized, costed roadmap your team can execute.",
    },
};

const deliverables = [
    {
        lead: "Readiness deep-dive",
        body: "across the five dimensions that decide whether AI sticks: strategy & use cases, data & infrastructure, people & skills, governance & trust, tooling & adoption.",
    },
    {
        lead: "Stakeholder interviews (3–5)",
        body: "with the leaders who'll own adoption — where the real blockers and quick wins surface.",
    },
    {
        lead: "Systems & data review",
        body: "— what your stack can support today, what needs work before AI can reach it.",
    },
    {
        lead: "Prioritized use-case roadmap",
        body: "— ranked by value and feasibility, with a recommended starting point, rough effort, and what \"good\" looks like for each.",
    },
    {
        lead: "Executive readout",
        body: "— a working session with your leadership, not a PDF over the wall. You end the engagement knowing what to do first, second, and not at all.",
    },
];

const steps = [
    {
        title: "Intro call (30 min)",
        body: "Fit check, both directions.",
    },
    {
        title: "Week 1",
        body: "Kickoff, readiness assessment, stakeholder interviews, systems review.",
    },
    {
        title: "Week 2",
        body: "Synthesis, roadmap build, executive readout.",
    },
    {
        title: "After",
        body: "You execute with your team, or we scope the implementation together (audit fee credited).",
    },
];

export default function AuditPage() {
    return (
        <div className="bg-background text-foreground">
            <JsonLd data={[faqPageSchema(auditFaqItems), auditServiceSchema()]} />

            {/* Hero */}
            <section className="heroA relative flex min-h-[80vh] items-center overflow-hidden bg-background pt-24 text-foreground">
                <div className="ha-grid-layer pointer-events-none absolute inset-0" />
                <div className="ha-glow pointer-events-none absolute inset-0" />

                <div className="relative mx-auto w-full max-w-5xl px-6 py-16 md:py-24">
                    <p
                        className="ha-rise text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                        style={{ margin: "0 0 22px" }}
                    >
                        AI Readiness Audit
                    </p>

                    <h1 className="ha-h1 ha-rise">
                        Know exactly where AI fits in your organization — in two weeks.
                    </h1>

                    <p className="ha-sub ha-rise-2" style={{ marginTop: 26 }}>
                        The AI Readiness Audit is a fixed-scope, fixed-price engagement that turns &ldquo;we should be
                        doing something with AI&rdquo; into a prioritized, costed roadmap your team can execute.
                    </p>

                    <div className="ha-rise-2" style={{ marginTop: 38 }}>
                        <AuditCtaButton>Book an intro call</AuditCtaButton>
                        <p className="mt-4 text-sm text-muted-foreground">
                            30 minutes, no pitch deck. We&apos;ll tell you if the audit isn&apos;t the right fit.
                        </p>
                    </div>
                </div>
            </section>

            {/* The problem */}
            <section className="bg-background py-20 md:py-24">
                <div className="mx-auto max-w-3xl px-6">
                    <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
                        Most organizations don&apos;t have an AI problem — they have a{" "}
                        <em className="text-foreground not-italic">where to start</em> problem. Tools are easy to buy
                        and hard to adopt. Pilots stall, licenses go unused, and nobody owns the outcome. The expensive
                        mistake isn&apos;t moving slowly; it&apos;s building on the wrong use case.
                    </p>
                </div>
            </section>

            {/* What you get */}
            <section className="bg-secondary/20 py-24 md:py-32">
                <div className="mx-auto max-w-4xl px-6">
                    <div className="rounded-2xl border border-border bg-card p-8 shadow-sm md:p-12">
                        <span className="mb-3 inline-block text-sm font-medium uppercase tracking-wider text-muted-foreground">
                            What you get
                        </span>
                        <h2 className="text-balance text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                            The AI Readiness Audit — $4,500, fixed. Two weeks, start to readout.
                        </h2>

                        <ul className="mt-8 space-y-5">
                            {deliverables.map((d) => (
                                <li key={d.lead} className="flex gap-3">
                                    <span
                                        aria-hidden
                                        className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary"
                                    />
                                    <p className="text-pretty leading-relaxed text-muted-foreground">
                                        <span className="font-semibold text-foreground">{d.lead}</span> {d.body}
                                    </p>
                                </li>
                            ))}
                        </ul>

                        <p className="mt-8 border-t border-border pt-6 text-pretty font-medium text-foreground">
                            If you move forward with implementation or training within 60 days, the full audit fee is
                            credited toward that engagement.
                        </p>
                    </div>
                </div>
            </section>

            {/* Who it's for */}
            <section className="bg-background py-20 md:py-24">
                <div className="mx-auto max-w-3xl px-6">
                    <h2 className="mb-6 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                        Who it&apos;s for
                    </h2>
                    <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
                        Operations, IT, HR, and L&amp;D leaders at organizations that are past &ldquo;curious&rdquo; and
                        want a defensible plan — typically 20–500 people, in operations-heavy industries. If you&apos;re
                        evaluating tools, fielding AI questions from the board, or watching ad-hoc AI use spread with no
                        policy behind it, this is the right size of first step.
                    </p>
                </div>
            </section>

            {/* Why us — proof strip */}
            <section className="bg-secondary/20 py-20 md:py-24">
                <div className="mx-auto max-w-4xl px-6">
                    <h2 className="mb-8 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                        Why us
                    </h2>
                    <ul className="space-y-5">
                        <li className="flex gap-3">
                            <span aria-hidden className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                            <p className="text-pretty leading-relaxed text-muted-foreground">
                                We build, not just advise: our own products — Engram (memory for AI agents, on npm) and
                                Paw (an agent framework) — run in production.
                            </p>
                        </li>
                        <li className="flex gap-3">
                            <span aria-hidden className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                            <p className="text-pretty leading-relaxed text-muted-foreground">
                                Client work in production: AI-driven quoting for Allied Yacht Transport — quote
                                turnaround cut ~95%, from days to minutes{" "}
                                <Link
                                    href="/case-studies/yacht-transport"
                                    className="font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
                                >
                                    (see the case study)
                                </Link>
                                .
                            </p>
                        </li>
                        <li className="flex gap-3">
                            <span aria-hidden className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                            <p className="text-pretty leading-relaxed text-muted-foreground">
                                We run our own self-hosted stack (CRM, automation, analytics) — the guidance comes from
                                systems we actually operate.
                            </p>
                        </li>
                    </ul>
                </div>
            </section>

            {/* How it works */}
            <section className="bg-background py-24 md:py-32">
                <div className="mx-auto max-w-5xl px-6">
                    <h2 className="mb-12 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                        How it works
                    </h2>
                    <ol className="grid gap-6 md:grid-cols-2">
                        {steps.map((step, idx) => (
                            <li
                                key={step.title}
                                className="rounded-2xl border border-border/50 bg-card p-6 transition-colors hover:border-border"
                            >
                                <span className="font-mono text-sm font-semibold text-muted-foreground">
                                    {String(idx + 1).padStart(2, "0")}
                                </span>
                                <h3 className="mt-2 text-lg font-semibold text-foreground">{step.title}</h3>
                                <p className="mt-1 leading-relaxed text-muted-foreground">{step.body}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* FAQ */}
            <section className="bg-secondary/20 py-24 md:py-32">
                <div className="mx-auto max-w-3xl px-6">
                    <h2 className="mb-12 text-center text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                        Questions
                    </h2>
                    <AuditFaq />
                </div>
            </section>

            {/* Closing CTA */}
            <section className="bg-background py-24 md:py-32">
                <div className="mx-auto max-w-3xl px-6 text-center">
                    <h2 className="text-balance text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                        Two weeks from now, you could have the plan.
                    </h2>
                    <div className="mt-10 flex flex-col items-center gap-4">
                        <AuditCtaButton>Book an intro call</AuditCtaButton>
                        <Link
                            href="/#contact"
                            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                        >
                            Not ready for the audit? Start with the free AI Readiness Assessment.
                        </Link>
                        <Link
                            href="/demos/website-audit"
                            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                        >
                            Looking for the free website performance audit? It moved here.
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
