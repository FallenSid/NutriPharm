import { FlaskConical, BookOpenCheck } from "lucide-react";
import { evidenceLabels } from "@/lib/findingStyles";
import type { DataStatus, EvidenceLevel } from "@/types";

export function EvidenceBadge({ level }: { level: EvidenceLevel }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-0.5 text-xs text-ink/80">
      <BookOpenCheck className="h-3 w-3 text-sage" aria-hidden="true" />
      {evidenceLabels[level]}
    </span>
  );
}

export function DataStatusBadge({ status }: { status: DataStatus }) {
  if (status === "verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-leaf bg-leaf/40 px-2.5 py-0.5 text-xs text-forest">
        Verified record
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-sage px-2.5 py-0.5 text-xs text-forest/80">
      <FlaskConical className="h-3 w-3" aria-hidden="true" />
      Research prototype
    </span>
  );
}
