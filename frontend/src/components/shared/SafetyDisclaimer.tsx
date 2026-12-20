import { Info } from "lucide-react";

export function SafetyDisclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      role="note"
      className={`flex gap-3 rounded-xl border border-line bg-white ${compact ? "p-3 text-xs" : "p-4 text-sm"} text-ink/80`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
      <p className="leading-relaxed">
        <strong className="font-semibold text-forest">Educational use only.</strong> NutriPharm is a prototype that uses
        demonstration data. It is not medical advice and cannot replace a doctor or pharmacist. Findings are preliminary,
        and a missing record never means a combination is safe. Do not start, stop or change medicines based on this
        tool.
      </p>
    </aside>
  );
}
