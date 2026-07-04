export interface AuditFaqItem {
  question: string;
  answer: string;
}

// Single source of truth for the /audit FAQ — consumed by both the visible
// accordion (AuditFaq) and the FAQPage JSON-LD, so page text and schema can
// never drift.
export const auditFaqItems: AuditFaqItem[] = [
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
