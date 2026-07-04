import type { Metadata } from "next";
import Link from "next/link";
import AboutCtaButton from "./AboutCtaButton";
import { JsonLd } from "@/components/JsonLd";
import { aboutProfilePageSchema } from "@/lib/schema";
import { seoMeta } from "@/lib/page-metadata";

const PAGE_TITLE = "About Henry Barefoot — Founder, Barefoot Digital";
const PAGE_DESCRIPTION =
    "Engineer, founder, builder. From a homemade network in Cuba to production AI systems — the story behind Barefoot Digital and who you're hiring.";

export const metadata: Metadata = {
    // `absolute` avoids the root "%s | Barefoot Digital" template doubling the brand.
    title: { absolute: PAGE_TITLE },
    description: PAGE_DESCRIPTION,
    // seoMeta pins canonical + og:url to /about (resolved against metadataBase =
    // https://www.barefootdigital.dev), so og:url can't default to a next.* host.
    ...seoMeta({ path: "/about", title: PAGE_TITLE, description: PAGE_DESCRIPTION }),
};

// Roles rendered as a clean bulleted list (not cards). Each item keeps its own
// bolded lead exactly where the approved copy places the emphasis.
const roles = [
    {
        prefix: "",
        lead: "Crystal Cruises",
        body: " gave me my first shot, as an email developer — right up until the pandemic.",
    },
    {
        prefix: "At a ",
        lead: "major pharmaceutical and energy brand",
        body: " (Vital Pharmaceutical), I came in as a junior developer and was promoted to senior, effectively doing the work of a three-person team on my own. I led the migration of their entire e-commerce operation from WooCommerce to Shopify — and the business grew several-fold on the new platform. I owned that store: built it, migrated it, kept it running.",
    },
    {
        prefix: "At ",
        lead: "Addigy",
        body: ", over three years of WordPress development, I introduced React into their stack and modernized how they built.",
    },
];

const builds = [
    {
        prefix: "",
        lead: "Engram",
        body: " — persistent memory for AI agents, published open-source on npm.",
    },
    {
        prefix: "",
        lead: "Paw",
        body: " — an AI agent platform I built and run my own company’s operations on.",
    },
    {
        prefix: "",
        lead: "Production client work",
        body: " — like the AI quoting system I put into production for a maritime-logistics company, which cut their quote turnaround from days to minutes.",
    },
];

function BulletList({
    items,
}: {
    items: { prefix: string; lead: string; body: string }[];
}) {
    return (
        <ul className="mt-8 space-y-5">
            {items.map((item) => (
                <li key={item.lead} className="flex gap-3">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                    <p className="text-pretty leading-relaxed text-muted-foreground">
                        {item.prefix}
                        <span className="font-semibold text-foreground">{item.lead}</span>
                        {item.body}
                    </p>
                </li>
            ))}
        </ul>
    );
}

export default function AboutPage() {
    return (
        <div className="bg-background text-foreground">
            <JsonLd data={aboutProfilePageSchema()} />

            {/* Hero */}
            <section className="heroA relative flex min-h-[70vh] items-center overflow-hidden bg-background pt-24 text-foreground">
                <div className="ha-grid-layer pointer-events-none absolute inset-0" />
                <div className="ha-glow pointer-events-none absolute inset-0" />

                <div className="relative mx-auto w-full max-w-5xl px-6 py-16 md:py-24">
                    <p
                        className="ha-rise text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                        style={{ margin: "0 0 22px" }}
                    >
                        THE PERSON BEHIND THE WORK
                    </p>

                    <h1 className="ha-h1 ha-rise">
                        I’ve been making systems work under constraints my whole life.
                    </h1>

                    <p className="ha-sub ha-rise-2" style={{ marginTop: 26 }}>
                        I’m Henry Barefoot — engineer, founder of Barefoot Digital. Here’s where that comes from, and
                        why it’s who you want in the room when your company adopts AI.
                    </p>
                </div>
            </section>

            {/* Pull-quote */}
            <section className="bg-secondary/20 py-20 md:py-24">
                <div className="mx-auto max-w-3xl px-6">
                    <blockquote className="border-l-2 border-primary pl-6 text-pretty text-xl font-medium leading-relaxed text-foreground md:pl-8 md:text-2xl">
                        I started building computers as a kid in Cuba, helped wire a neighborhood network in a country
                        with no internet, and spent fifteen years shipping production software for real businesses. Now
                        I help companies put AI to work — and I build the tools I recommend.
                    </blockquote>
                </div>
            </section>

            {/* Where I come from */}
            <section className="bg-background py-20 md:py-24">
                <div className="mx-auto max-w-3xl px-6">
                    <h2 className="mb-6 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                        Where I come from
                    </h2>
                    <div className="space-y-6 text-pretty text-lg leading-relaxed text-muted-foreground">
                        <p>
                            I was born in Cuba in 1987, and I’ve been taking technology apart since I was a kid. My
                            brother-in-law taught me Visual Basic when I was ten or twelve, and I was hooked — writing
                            little programs, then buying parts and building my own computers from the ground up.
                        </p>
                        <p>
                            What Cuba taught me wasn’t in any curriculum. Growing up, a group of us who loved this stuff
                            did something that shouldn’t have been possible: in a country where the internet wasn’t
                            allowed, we built our own network — ninety-plus computers, connected with antennas we built
                            ourselves and routers we modified and managed by hand. We learned how networks actually
                            work, down to the protocol, because there was no other way to make them run. That’s where I
                            really became an engineer: not in a classroom, but by making systems work with the parts I
                            had and no permission to fail.
                        </p>
                    </div>
                </div>
            </section>

            {/* The path to here */}
            <section className="bg-secondary/20 py-20 md:py-24">
                <div className="mx-auto max-w-3xl px-6">
                    <h2 className="mb-6 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                        The path to here
                    </h2>
                    <div className="space-y-6 text-pretty text-lg leading-relaxed text-muted-foreground">
                        <p>
                            I came to the United States and started over the way a lot of us do — working nightclubs and
                            restaurants while I went to school. I earned a web development certification at Miami Dade
                            College, and then got into CS50 at Miami — the selective version, the one with an aptitude
                            test to get in. I passed the test, did the work, and came out the other side a developer.
                        </p>
                        <p>Then I put in the years that turn a developer into an engineer:</p>
                    </div>

                    <BulletList items={roles} />

                    <p className="mt-8 text-pretty text-lg leading-relaxed text-muted-foreground">
                        Fifteen years of shipping software that real businesses depend on — e-commerce, email,
                        front-end, full-stack. Not demos. Production.
                    </p>
                </div>
            </section>

            {/* What I build now */}
            <section className="bg-background py-20 md:py-24">
                <div className="mx-auto max-w-3xl px-6">
                    <h2 className="mb-6 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                        What I build now
                    </h2>
                    <div className="space-y-6 text-pretty text-lg leading-relaxed text-muted-foreground">
                        <p>
                            Somewhere along the way, the work stopped being “build the thing someone specced” and became
                            “figure out where technology actually creates value, then build that.” AI made that question
                            urgent for every company at once — and I realized most of them had no one in the room who
                            could answer it honestly <em className="italic text-foreground">and</em> build the answer.
                        </p>
                        <p>So I started Barefoot Digital. And I don’t just advise — I build the tools I recommend:</p>
                    </div>

                    <BulletList items={builds} />

                    <p className="mt-8 text-pretty text-lg leading-relaxed text-muted-foreground">
                        When I tell a client “AI can do this for you,” it’s because I’ve done it — for myself, and for
                        people paying me to be right.
                    </p>
                </div>
            </section>

            {/* What I believe about AI */}
            <section className="bg-secondary/20 py-20 md:py-24">
                <div className="mx-auto max-w-3xl px-6">
                    <h2 className="mb-6 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                        What I believe about AI
                    </h2>
                    <div className="space-y-6 text-pretty text-lg leading-relaxed text-muted-foreground">
                        <p>
                            AI is a tool with a real fit and real limits — not magic, not a threat. Most of the market
                            is selling hype in both directions: it’ll transform everything, or it’ll take your job.
                            Neither helps you make a decision.
                        </p>
                        <p>
                            My job is to tell you the truth: where AI genuinely pays off in your organization, where it
                            doesn’t yet, and what it actually takes to get there. That honesty is the whole point. I’d
                            rather tell you you’re six months of data cleanup away from value than sell you a pilot that
                            stalls.
                        </p>
                    </div>
                </div>
            </section>

            {/* Where this is going */}
            <section className="bg-background py-20 md:py-24">
                <div className="mx-auto max-w-3xl px-6">
                    <h2 className="mb-6 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                        Where this is going
                    </h2>
                    <div className="space-y-6 text-pretty text-lg leading-relaxed text-muted-foreground">
                        <p>
                            Barefoot Digital is growing into the AI enablement partner I wish more companies had —
                            someone who’s an engineer first, who’s built the tools, who’s shipped under pressure, and
                            who’ll give you a straight answer. Consulting and audits now; training and a course next;
                            always building in the open.
                        </p>
                        <p>
                            If you’re trying to figure out where AI fits in your organization — and you’d rather work
                            with someone who ships than someone who slides — let’s talk.
                        </p>
                    </div>
                </div>
            </section>

            {/* Closing CTA */}
            <section className="bg-secondary/20 py-24 md:py-32">
                <div className="mx-auto max-w-3xl px-6 text-center">
                    <h2 className="text-balance text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                        Let’s figure out where AI fits in your organization.
                    </h2>
                    <div className="mt-10 flex flex-col items-center gap-4">
                        <AboutCtaButton>Book an intro call</AboutCtaButton>
                        <Link
                            href="/#work"
                            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                        >
                            Or see the work
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
