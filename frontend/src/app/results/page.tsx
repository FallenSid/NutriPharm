import { Suspense } from "react";
import type { Metadata } from "next";
import { ResultsView } from "@/components/results/ResultsView";
import { PageHeader } from "@/components/shared/PageHeader";

export const metadata: Metadata = { title: "Results" };

export default function ResultsPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-12">
      <PageHeader
        eyebrow="Results"
        title="Compatibility results"
        description="Each medicine and food is evaluated as a separate pair. Open a card for the mechanism, precautions and evidence."
      />
      <div className="mt-8">
        <Suspense fallback={<p className="py-24 text-center text-sm text-muted">Loading…</p>}>
          <ResultsView />
        </Suspense>
      </div>
    </div>
  );
}
