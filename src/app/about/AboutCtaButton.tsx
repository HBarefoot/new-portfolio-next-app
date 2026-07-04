"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AboutCtaButtonProps {
    variant?: "default" | "outline";
    children: React.ReactNode;
    className?: string;
    showArrow?: boolean;
}

/**
 * Primary CTA for the About page. Links to the /strategy booking flow
 * (with ?src=about for click attribution) and fires an `about_cta_click`
 * dataLayer event for GTM. GTM maps this to the relevant ad/lead tags under
 * Consent Mode — do NOT fire marketing pixels directly here.
 */
export default function AboutCtaButton({
    variant = "default",
    children,
    className = "",
    showArrow = true,
}: AboutCtaButtonProps) {
    const handleClick = () => {
        try {
            if (typeof window !== "undefined" && window.dataLayer) {
                window.dataLayer.push({ event: "about_cta_click", cta_location: "about_page" });
            }
        } catch (e) {
            console.warn("GTM tracking skipped", e);
        }
    };

    return (
        <Button asChild size="lg" variant={variant} className={`group rounded-full ${className}`}>
            <Link href="/strategy?src=about" onClick={handleClick}>
                {children}
                {showArrow && (
                    <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                )}
            </Link>
        </Button>
    );
}
