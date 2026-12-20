import type { Metadata } from "next";
import { CheckerWorkspace } from "@/components/checker/CheckerWorkspace";
import { PageHeader } from "@/components/shared/PageHeader";
import { SafetyDisclaimer } from "@/components/shared/SafetyDisclaimer";

export const metadata: Metadata = { title: "Compatibility Checker" };

export default function CheckerPage() {
  return (
    <div className="border-b border-line bg-gradient-to-b from-leaf/20 to-cream">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <PageHeader eyebrow="Checker" title="Compatibility checker" />
        <div className="mt-6">
          <CheckerWorkspace />
        </div>
        <div className="mt-8">
          <SafetyDisclaimer compact />
        </div>
      </div>
    </div>
  );
}
