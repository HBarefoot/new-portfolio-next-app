"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

declare global {
    interface Window {
        dataLayer: any[];
    }
}

interface AuditCtaButtonProps {
    variant?: "default" | "outline";
    children: React.ReactNode;
    className?: string;
    showArrow?: boolean;
}

/**
 * Primary CTA for the AI Readiness Audit page. Links to the /strategy booking flow
 * (with ?src=audit for click attribution) and fires an `audit_cta_click` dataLayer
 * event for GTM. GTM maps this to the relevant ad/lead tags under Consent Mode —
 * do NOT fire marketing pixels directly here.
 */
export default function AuditCtaButton({
    variant = "default",
    children,
    className = "",
    showArrow = true,
}: AuditCtaButtonProps) {
    const handleClick = () => {
        try {
            if (typeof window !== "undefined" && window.dataLayer) {
                window.dataLayer.push({ event: "audit_cta_click", cta_location: "ai_readiness_audit" });
            }
        } catch (e) {
            console.warn("GTM tracking skipped", e);
        }
    };

    return (
        <Button asChild size="lg" variant={variant} className={`group rounded-full ${className}`}>
            <Link href="/strategy?src=audit" onClick={handleClick}>
                {children}
                {showArrow && (
                    <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                )}
            </Link>
        </Button>
    );
}
