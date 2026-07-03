"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const items = [
    {
        question: "Do we need to prepare anything?",
        answer:
            "A point of contact, calendar access to 3–5 stakeholders, and a read-only look at the relevant systems. We handle the rest.",
    },
    {
        question: "Is our data safe?",
        answer:
            "We work under NDA, and client data stays in your infrastructure — we don't train AI models on it, and our agreements say so in writing.",
    },
    {
        question: "What if we're not ready for AI at all?",
        answer:
            "Then the roadmap says that — with what to fix first. Knowing you're six months of data cleanup away from value is worth more than a stalled pilot.",
    },
    {
        question: "What happens after the audit?",
        answer:
            "The roadmap is yours either way. Most clients continue into implementation or team training; the audit fee is credited if you do within 60 days.",
    },
];

export default function AuditFaq() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <div className="mx-auto max-w-3xl">
            {items.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                    <div key={item.question} className="mb-4">
                        <button
                            onClick={() => setOpenIndex(isOpen ? null : idx)}
                            aria-expanded={isOpen}
                            className="flex w-full items-center justify-between rounded-xl border border-border bg-card p-5 text-left shadow-sm transition-colors hover:bg-secondary/30"
                        >
                            <span className="pr-4 font-semibold text-foreground">{item.question}</span>
                            <ChevronDown
                                className={`h-5 w-5 flex-shrink-0 text-muted-foreground transition-transform duration-300 ${
                                    isOpen ? "rotate-180" : ""
                                }`}
                            />
                        </button>

                        <AnimatePresence initial={false}>
                            {isOpen && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="overflow-hidden"
                                >
                                    <div className="-mt-2 rounded-b-xl border border-t-0 border-border bg-secondary/20 p-5 pt-6">
                                        <p className="leading-relaxed text-muted-foreground">{item.answer}</p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
}
