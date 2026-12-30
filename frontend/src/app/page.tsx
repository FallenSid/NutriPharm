import { Pill, Salad, ShieldCheck } from "lucide-react";
import { HeroSection } from "@/components/landing/HeroSection";
import { FeatureCard } from "@/components/landing/FeatureCard";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { EvidenceSafetySection } from "@/components/landing/EvidenceSafetySection";

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-8 sm:pb-20">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <FeatureCard
            icon={Salad}
            title="Built around Indian food"
            description="Choose foods the way you eat them: dal, roti, chai, idli. No need to think in nutrients."
          />
          <FeatureCard
            icon={Pill}
            title="Generic and brand names"
            description="Search by generic name or familiar Indian brands and see the active ingredients."
          />
          <FeatureCard
            icon={ShieldCheck}
            title="Honest about evidence"
            description="Each finding is labelled, and a missing record is never presented as proof of safety."
          />
        </div>
      </section>

      <HowItWorks />
      <EvidenceSafetySection />
    </>
  );
}
