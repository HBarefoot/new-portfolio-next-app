"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { BarChart3, CloudLightning, Lock } from "lucide-react";

import AuditForm from "@/components/audit/AuditForm";
import ScoreGauge from "@/components/audit/ScoreGauge";
import ImpactCard from "@/components/audit/ImpactCard";
import LeadMagnetModal from "@/components/audit/LeadMagnetModal";

declare global {
    interface Window {
        dataLayer: any[];
    }
}

/**
 * Validate a raw `?url=` deep-link value. Accepts only http(s) URLs, prepends
 * https:// when the scheme is missing, caps length, and requires a dotted
 * hostname. Returns a normalized URL string, or null for anything unusable
 * (which falls back to the empty-form behavior — no error banner).
 */
function validateAuditUrl(raw: string | null): string | null {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 200) return null;

    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
        const parsed = new URL(candidate);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
        if (!parsed.hostname.includes(".")) return null;
        return parsed.toString();
    } catch {
        return null;
    }
}

function WebsiteAuditDemo({ autoRunUrl }: { autoRunUrl?: string }) {
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [modalOpen, setModalOpen] = useState(false);

    const handleAudit = useCallback(async (url: string) => {
        setLoading(true);
        setError(null);
        setData(null);

        try {
            // Use backend API
            const apiUrl = process.env.NEXT_PUBLIC_PERFORMANCE_API_URL || "http://localhost:8000";
            const response = await fetch(`${apiUrl}/api/audit`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url }),
            });

            if (!response.ok) {
                throw new Error("Failed to fetch audit data");
            }

            const result = await response.json();
            setData(result);
        } catch (err: any) {
            console.error(err);
            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    // Auto-run the audit once per page load when arriving via a ?url= deep link
    // (cold-email prospects land straight into their own audit). Ref-guarded so
    // it never re-fires on re-renders.
    const autoRanRef = useRef(false);
    useEffect(() => {
        if (!autoRunUrl || autoRanRef.current) return;
        autoRanRef.current = true;

        // GTM dataLayer event — this repo has no PostHog; dataLayer is the
        // site-wide custom-event pattern. GTM can forward downstream.
        try {
            if (typeof window !== "undefined" && window.dataLayer) {
                window.dataLayer.push({
                    event: "audit_deeplink_run",
                    domain: new URL(autoRunUrl).hostname,
                });
            }
        } catch (err) {
            console.warn("dataLayer push skipped", err);
        }

        handleAudit(autoRunUrl);
    }, [autoRunUrl, handleAudit]);

    return (
        <div className="bg-background text-foreground pb-16">
            {/* Hero Section */}
            <section className="relative px-4 pb-16 text-center overflow-hidden">
                <div className="max-w-4xl mx-auto relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="mb-4 inline-block text-sm font-semibold uppercase tracking-wider text-primary/80">
                            Live Demo
                        </span>
                        <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-foreground">
                            Website Performance Audit
                        </h1>
                        <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
                            Run an instant, Lighthouse-powered performance audit. See how your site speed,
                            accessibility, and SEO scores translate into real business impact.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    >
                        <AuditForm onAudit={handleAudit} isLoading={loading} initialUrl={autoRunUrl} />
                    </motion.div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mt-6 p-4 bg-destructive/10 text-destructive rounded-lg max-w-md mx-auto"
                        >
                            {error}
                        </motion.div>
                    )}
                </div>

                {/* Decorative background elements */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-6xl -z-10 opacity-30 pointer-events-none">
                    <div className="absolute top-20 left-10 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
                    <div className="absolute top-40 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />
                </div>
            </section>

            {/* Results Section */}
            {data && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    className="max-w-5xl mx-auto px-4"
                >
                    {data.is_mock && (
                        <div className="mb-6 p-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 text-center text-sm rounded">
                            Note: Running in simulation mode (API Quota Exceeded)
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">

                        {/* Business Impact (Left Column) */}
                        <motion.div
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="space-y-6"
                        >
                            <div className="bg-card rounded-2xl p-6 shadow-sm border border-border">
                                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5 text-primary" />
                                    Business Impact
                                </h2>
                                <ImpactCard score={data.scores.performance} />

                                <div className="mt-6 pt-6 border-t border-border">
                                    <h3 className="font-medium text-foreground mb-2">Core Web Vitals</h3>
                                    <div className="flex items-center justify-between py-2">
                                        <span className="text-muted-foreground">First Contentful Paint</span>
                                        <span className="font-mono font-bold text-foreground">{data.metrics.fcp}</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Time until the first text or image is painted.
                                    </p>
                                </div>
                            </div>

                        </motion.div>

                        {/* Technical Scores (Right Column) */}
                        <motion.div
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="bg-card rounded-2xl p-8 shadow-sm border border-border"
                        >
                            <h2 className="text-xl font-semibold mb-8 flex items-center gap-2">
                                <CloudLightning className="w-5 h-5 text-primary" />
                                Lighthouse Scores
                            </h2>
                            <div className="grid grid-cols-2 gap-y-10 gap-x-4">
                                <ScoreGauge score={data.scores.performance} label="Performance" />
                                <ScoreGauge score={data.scores.accessibility} label="Accessibility" />
                                <ScoreGauge score={data.scores.best_practices} label="Best Practices" />
                                <ScoreGauge score={data.scores.seo} label="SEO" />
                            </div>
                        </motion.div>

                    </div>

                    {/* CTA Section */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="text-center bg-primary rounded-2xl p-8 md:p-12 shadow-xl text-primary-foreground relative overflow-hidden"
                    >
                        <div className="relative z-10">
                            <h2 className="text-3xl font-bold mb-4">Want to Fix These Issues?</h2>
                            <p className="text-primary-foreground/90 text-lg mb-8 max-w-2xl mx-auto">
                                Get a detailed, step-by-step developer guide on how to improve your scores and increase your conversion rate.
                            </p>
                            <button
                                onClick={() => setModalOpen(true)}
                                className="inline-flex items-center gap-2 px-8 py-4 bg-secondary text-secondary-foreground font-bold rounded-full hover:bg-secondary/90 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-transparent"
                            >
                                <Lock className="w-4 h-4" /> Get Detailed Fixes
                            </button>
                        </div>
                        {/* Bg Pattern */}
                        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-repeat" />
                    </motion.div>

                </motion.div>
            )}

            {/* Modal */}
            <LeadMagnetModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                auditUrl={data?.url}
                auditData={data}
            />
        </div>
    );
}

// Reads the ?url= deep link and hands a validated URL to the audit view.
// Must live under a <Suspense> boundary because it uses useSearchParams().
function WebsiteAuditWithParams() {
    const searchParams = useSearchParams();
    const autoRunUrl = validateAuditUrl(searchParams.get("url")) ?? undefined;
    return <WebsiteAuditDemo autoRunUrl={autoRunUrl} />;
}

export default function WebsiteAuditDemoPage() {
    // The fallback renders the same view without a deep link (empty form), so
    // there's no layout shift while the client resolves search params.
    return (
        <Suspense fallback={<WebsiteAuditDemo />}>
            <WebsiteAuditWithParams />
        </Suspense>
    );
}
