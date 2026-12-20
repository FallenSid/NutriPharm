import { HeartPulse } from "lucide-react";

export function PrecautionPanel({ precautions }: { precautions: string[] }) {
  if (precautions.length === 0) return null;
  return (
    <div className="rounded-xl bg-cream p-4">
      <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-forest">
        <HeartPulse className="h-4 w-4" aria-hidden="true" />
        Precautions
      </h4>
      <ul className="space-y-1.5 text-sm text-ink/80">
        {precautions.map((p) => (
          <li key={p} className="flex gap-2">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-sage" aria-hidden="true" />
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
