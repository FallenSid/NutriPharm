import Link from "next/link";
import { findingStyles } from "@/lib/findingStyles";
import type { FindingCategory } from "@/types";
import { SafetyDisclaimer } from "@/components/shared/SafetyDisclaimer";

const categories: { key: FindingCategory; text: string }[] = [
  { key: "known-interaction", text: "Documented in sources such as drug labelling or published studies." },
  { key: "potential-finding", text: "Suggested by limited or mixed evidence. Treat as preliminary." },
  { key: "insufficient-data", text: "No record found. This never means the combination is safe." },
];

export function EvidenceSafetySection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-16 md:py-20">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-[0.9fr_1.1fr]">
        <div className="min-w-0">
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-forest">Evidence and safety first</h2>
          <p className="mt-4 text-base leading-relaxed text-ink/75">
            Every result is labelled by its evidence status. Demo mode uses catalog data only and reports insufficient
            data for every combination; it does not generate interaction findings.
          </p>
          <Link href="/methodology" className="mt-5 inline-block text-sm font-medium text-forest underline-offset-4 hover:underline">
            Read the methodology
          </Link>
        </div>

        <ul className="min-w-0 space-y-3">
          {categories.map(({ key, text }) => {
            const s = findingStyles[key];
            const Icon = s.icon;
            return (
              <li key={key} className="flex items-start gap-3 rounded-xl border border-line bg-white p-4">
                <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${s.iconWrap}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{s.label}</p>
                  <p className="text-sm text-ink/70">{text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-10">
        <SafetyDisclaimer />
      </div>
    </section>
  );
}
