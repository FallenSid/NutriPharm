import type { Metadata } from "next";
import { BrainCircuit, Database, Layers, Pill, Salad, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { SafetyDisclaimer } from "@/components/shared/SafetyDisclaimer";
import { findingStyles } from "@/lib/findingStyles";
import type { FindingCategory } from "@/types";

export const metadata: Metadata = { title: "Methodology" };

const steps: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Pill,
    title: "Medicine identification",
    text: "You can search by generic or brand name. Each brand maps to its generic medicine and active ingredients, so the same underlying drug is always evaluated.",
  },
  {
    icon: Salad,
    title: "Food identification",
    text: "Foods are chosen from a catalogue of common Indian foods and drinks. Each entry has typical ingredients and known variations. Because recipes differ, ingredients are never assumed to be identical in every home.",
  },
  {
    icon: Database,
    title: "Database-based detection",
    text: "Every selected medicine is paired with every selected food, and each pair is looked up separately in an interaction database. Detection comes from stored records only, not from AI.",
  },
  {
    icon: Layers,
    title: "Evidence classification",
    text: "Each pair is placed into one of three categories (see below) along with an evidence level, such as drug-label documented, published studies or limited evidence.",
  },
  {
    icon: BrainCircuit,
    title: "AI-assisted explanation",
    text: "In a later version, AI will turn the database finding into a plain-language explanation. It explains the finding. It does not independently decide compatibility, and it cannot change a result's category.",
  },
];

const categories: { key: FindingCategory; text: string }[] = [
  { key: "known-interaction", text: "A record supported by sources such as drug labelling or published studies." },
  { key: "potential-finding", text: "A record based on limited, mixed or indirect evidence. It is preliminary." },
  { key: "insufficient-data", text: "No record was found. This is not proof of safety, so check with a pharmacist or doctor." },
];

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
      <PageHeader
        eyebrow="Methodology"
        title="How NutriPharm detects and explains findings"
        description="A transparent, database-first approach. Findings are looked up, classified by evidence, and only then explained."
      />

      <ol className="mt-12 space-y-4">
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <li key={s.title} className="flex gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-leaf/50 text-forest">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-serif text-lg font-semibold text-forest">
                  <span className="mr-2 text-sage">{i + 1}.</span>
                  {s.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/75">{s.text}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 rounded-2xl border border-forest/20 bg-leaf/30 p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-forest">
          <strong className="font-semibold">AI explains findings. It does not determine compatibility.</strong> Whether a
          combination is a known interaction, a potential finding or has insufficient data is decided only by the
          database and its evidence classification.
        </p>
      </div>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-semibold text-forest">Result categories</h2>
        <ul className="mt-5 space-y-3">
          {categories.map(({ key, text }) => {
            const s = findingStyles[key];
            const Icon = s.icon;
            return (
              <li key={key} className={`flex items-start gap-3 rounded-xl border p-4 ${s.tile}`}>
                <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">{s.label}</p>
                  <p className="text-sm text-ink/75">{text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-12 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-serif text-xl font-semibold text-forest">Limitations of this prototype</h2>
        <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-ink/75">
          <li>The datasets are small, demonstration samples, not verified clinical databases.</li>
          <li>Evidence references are placeholders and are labelled as such in results.</li>
          <li>Doses, timing, health conditions and other medicines are not considered.</li>
          <li>Results are educational and are not a substitute for professional advice.</li>
        </ul>
      </section>

      <div className="mt-10">
        <SafetyDisclaimer />
      </div>
    </div>
  );
}
