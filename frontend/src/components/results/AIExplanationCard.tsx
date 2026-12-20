import { Sparkles } from "lucide-react";

export function AIExplanationCard() {
  return (
    <div className="rounded-xl border border-dashed border-sage bg-white p-4">
      <h4 className="flex items-center gap-2 text-sm font-semibold text-forest">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        AI explanation
        <span className="rounded-full bg-leaf/50 px-2 py-0.5 text-[11px] font-medium text-forest">Coming soon</span>
      </h4>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        A plain-language explanation will appear here once the AI service is connected. It will only explain the database
        finding above. It will not decide whether a combination is compatible.
      </p>
    </div>
  );
}
