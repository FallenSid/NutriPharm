import type { Metadata } from "next";
import Link from "next/link";
import { Eye, Languages, Scale } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { FeatureCard } from "@/components/landing/FeatureCard";
import { SafetyDisclaimer } from "@/components/shared/SafetyDisclaimer";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-16">
      <PageHeader
        eyebrow="About"
        title="Smarter Choices. Safer Health."
        description="NutriPharm is a science-exhibition prototype that helps people understand how common medicines may interact with the foods and drinks of everyday Indian life."
      />

      <section className="mt-12 space-y-4 text-base leading-relaxed text-ink/80">
        <h2 className="font-serif text-2xl font-semibold text-forest">Why NutriPharm</h2>
        <p>
          Most medicine–food information is written around nutrients or Western diets. People in India eat dal, roti, chai,
          idli and curd, and rarely think in terms of vitamin K or calcium. NutriPharm starts from the food on the plate and
          connects it to what is known about the medicine.
        </p>
        <p>
          Indian dishes also vary a lot between regions and households, so NutriPharm treats ingredient lists as typical
          rather than exact, and is open about what it does and does not know.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-semibold text-forest">Objectives</h2>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          <FeatureCard icon={Languages} title="Speak the user's language" description="Use familiar Indian foods and both generic and brand medicine names." />
          <FeatureCard icon={Scale} title="Stay evidence-led" description="Classify every finding by evidence, and never treat missing data as safety." />
          <FeatureCard icon={Eye} title="Be transparent" description="Show mechanisms, precautions and sources, and label demonstration data clearly." />
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-serif text-xl font-semibold text-forest">Current status</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink/75">
          This is a frontend prototype. It uses a small, clearly labelled demonstration dataset and has no backend, user
          accounts or stored history yet. The food catalogue is designed to grow to 100–150 foods, and a verified medicine
          and interaction database is planned.
        </p>
        <Link href="/checker" className="mt-5 inline-block rounded-xl bg-forest px-5 py-2.5 text-sm font-medium text-white hover:bg-forest-dark">
          Try the checker
        </Link>
      </section>

      <div className="mt-10">
        <SafetyDisclaimer />
      </div>
    </div>
  );
}
