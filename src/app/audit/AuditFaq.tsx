"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { auditFaqItems as items } from "./faq-data";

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
