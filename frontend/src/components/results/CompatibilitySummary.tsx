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
    <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 lg:grid-cols-4" aria-label="Results summary">
      <div className="min-w-0 rounded-xl border border-line bg-white p-3.5 sm:p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">Combinations evaluated</p>
        <p className="mt-2 font-serif text-3xl font-semibold text-forest">{total}</p>
      </div>
      {tiles.map(({ key, count }) => {
        const s = findingStyles[key];
        const Icon = s.icon;
        return (
          <div key={key} className={`min-w-0 rounded-xl border p-3.5 sm:p-4 ${s.tile}`}>
            <p className="flex items-center gap-1.5 break-words text-xs font-medium uppercase tracking-wide">
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="min-w-0">{s.plural}</span>
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold">{count}</p>
          </div>
        );
      })}
    </div>
  );
}
