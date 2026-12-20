import { findingStyles } from "@/lib/findingStyles";
import type { CompatibilitySummaryCounts, FindingCategory } from "@/types";

interface Props {
  total: number;
  summary: CompatibilitySummaryCounts;
}

export function CompatibilitySummary({ total, summary }: Props) {
  const tiles: { key: FindingCategory; count: number }[] = [
    { key: "known-interaction", count: summary.known },
    { key: "potential-finding", count: summary.potential },
    { key: "insufficient-data", count: summary.insufficient },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Results summary">
      <div className="rounded-xl border border-line bg-white p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">Combinations evaluated</p>
        <p className="mt-2 font-serif text-3xl font-semibold text-forest">{total}</p>
      </div>
      {tiles.map(({ key, count }) => {
        const s = findingStyles[key];
        const Icon = s.icon;
        return (
          <div key={key} className={`rounded-xl border p-4 ${s.tile}`}>
            <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {s.plural}
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold">{count}</p>
          </div>
        );
      })}
    </div>
  );
}
