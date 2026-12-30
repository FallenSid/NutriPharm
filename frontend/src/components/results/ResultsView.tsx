"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, FlaskConical, Loader2, Pencil } from "lucide-react";
import { checkCompatibility, isApiMode } from "@/services/compatibilityService";
import { findingStyles } from "@/lib/findingStyles";
import { CompatibilitySummary } from "./CompatibilitySummary";
import { InteractionCard } from "./InteractionCard";
import { SelectedItemChip } from "@/components/shared/SelectedItemChip";
import { SafetyDisclaimer } from "@/components/shared/SafetyDisclaimer";
import type { CompatibilityCheckResponse, FindingCategory } from "@/types";

const ORDER: FindingCategory[] = ["known-interaction", "potential-finding", "insufficient-data"];

const split = (v: string | null) => [...new Set(v?.split(",").map((id) => id.trim()).filter(Boolean) ?? [])];

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
      <p className="text-sm text-ink/75">{message}</p>
      <Link href="/checker" className="mt-4 inline-block rounded-xl bg-forest px-5 py-2.5 text-sm font-medium text-white hover:bg-forest-dark">
        Go to the checker
      </Link>
    </div>
  );
}

export function ResultsView() {
  const params = useSearchParams();
  const medicineIds = useMemo(() => split(params.get("m")), [params]);
  const foodIds = useMemo(() => split(params.get("f")), [params]);
  const hasSelection = medicineIds.length > 0 && foodIds.length > 0;

  const [dataState, setDataState] = useState<{ key: string; value: CompatibilityCheckResponse } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; value: string } | null>(null);
  const requestKey = `${medicineIds.join(",")}|${foodIds.join(",")}`;

  useEffect(() => {
    if (!hasSelection) return;
    let cancelled = false;
    checkCompatibility({ medicineIds, foodIds })
      .then((value) => !cancelled && setDataState({ key: requestKey, value }))
      .catch(() => !cancelled && setErrorState({ key: requestKey, value: isApiMode
        ? "The connected API could not evaluate these combinations. Your selections are saved; try again later."
        : "We couldn't evaluate these combinations. Please go back and try again." }));
    return () => {
      cancelled = true;
    };
  }, [hasSelection, medicineIds, foodIds, requestKey]);

  const data = dataState?.key === requestKey ? dataState.value : null;
  const error = errorState?.key === requestKey ? errorState.value : null;

  if (!hasSelection) return <EmptyState message="No medicines or foods were selected, so there is nothing to show yet." />;
  if (error) return <EmptyState message={error} />;
  if (!data) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-sm text-muted" role="status">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Evaluating combinations…
      </div>
    );
  }
  if (data.totalCombinations === 0) return <EmptyState message="None of the selected items could be found. Please select them again." />;

  const editParams = new URLSearchParams({ m: medicineIds.join(","), f: foodIds.join(",") });
  const editHref = `/checker?${editParams}`;

  return (
    <div className="space-y-8">
      {data.dataStatus === "prototype" && (
        <div className="flex items-start gap-3 rounded-xl border border-dashed border-sage bg-white px-4 py-3 text-sm text-ink/80">
          <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
          <p>
            <strong className="font-semibold text-forest">Research prototype.</strong> These findings come from a small
            sample dataset built for this prototype. They are preliminary and have not been clinically verified.
          </p>
        </div>
      )}

      <section aria-label="Your selection" className="grid grid-cols-1 gap-5 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2 sm:p-6">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">Medicines</p>
          <div className="flex flex-wrap gap-2">
            {data.medicines.map((m) => (
              <SelectedItemChip key={m.id} label={m.genericName} />
            ))}
          </div>
        </div>
        <div className="min-w-0">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">Foods &amp; drinks</p>
          <div className="flex flex-wrap gap-2">
            {data.foods.map((f) => (
              <SelectedItemChip key={f.id} label={f.name} emoji={f.image.emoji} />
            ))}
          </div>
        </div>
      </section>

      <CompatibilitySummary total={data.totalCombinations} summary={data.summary} />

      {ORDER.map((cat) => {
        const items = data.results.filter((r) => r.category === cat);
        if (items.length === 0) return null;
        const s = findingStyles[cat];
        return (
          <section key={cat} aria-labelledby={`h-${cat}`}>
            <h2 id={`h-${cat}`} className="mb-1 font-serif text-xl font-semibold text-forest">
              {s.plural} <span className="text-base font-normal text-muted">({items.length})</span>
            </h2>
            {cat === "insufficient-data" && (
              <p className="mb-3 text-sm text-muted">
                Insufficient data means no record was found, not that the combination is safe.
              </p>
            )}
            <div className="mt-3 space-y-3">
              {items.map((r) => (
                <InteractionCard key={r.id} result={r} defaultOpen={cat === "known-interaction"} />
              ))}
            </div>
          </section>
        );
      })}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link href={editHref} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-medium text-forest hover:bg-leaf/30 sm:w-auto">
          <Pencil className="h-4 w-4" aria-hidden="true" /> Edit selection
        </Link>
        <Link href="/checker" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-white hover:bg-forest-dark sm:w-auto">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> New check
        </Link>
      </div>

      <SafetyDisclaimer />
    </div>
  );
}
