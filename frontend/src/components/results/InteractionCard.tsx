"use client";

import { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import { findingStyles } from "@/lib/findingStyles";
import { DataStatusBadge, EvidenceBadge } from "@/components/shared/EvidenceBadge";
import { PrecautionPanel } from "./PrecautionPanel";
import type { PairResult } from "@/types";

interface Props {
  result: PairResult;
  defaultOpen?: boolean;
}

export function InteractionCard({ result, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const style = findingStyles[result.category];
  const Icon = style.icon;
  const bodyId = `body-${result.id}`;

  return (
    <article className={`overflow-hidden rounded-2xl border border-l-4 bg-white ${style.card}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={bodyId}
        className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-cream/60 sm:gap-4 sm:p-5"
      >
        <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.iconWrap}`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="break-words font-serif text-lg font-semibold text-forest">
              {result.medicine.genericName} <span className="text-muted">+</span> {result.food.name}
            </span>
          </span>
          <span className="mt-2 flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.badge}`}>
              {style.label}
            </span>
            <EvidenceBadge level={result.evidenceLevel} />
            <DataStatusBadge status={result.dataStatus} />
          </span>
          <span className="mt-2.5 block text-sm leading-relaxed text-ink/75">{result.summary}</span>
        </span>
        <ChevronDown className={`mt-1 h-5 w-5 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div id={bodyId} className="space-y-4 border-t border-line px-4 pb-4 pt-3.5 sm:px-5 sm:pb-5 sm:pt-4">
          <section>
            <h4 className="text-sm font-semibold text-forest">Mechanism and explanation</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{result.explanation}</p>
          </section>

          {result.clinicalSignificance && (
            <section>
              <h4 className="text-sm font-semibold text-forest">Clinical significance</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{result.clinicalSignificance}</p>
            </section>
          )}

          <PrecautionPanel precautions={result.precautions} />

          <section>
            <h4 className="flex items-center gap-2 text-sm font-semibold text-forest">
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              Evidence references
            </h4>
            {result.references.length === 0 ? (
              <p className="mt-1.5 text-sm text-muted">No references. There is no record for this combination.</p>
            ) : (
              <ul className="mt-1.5 space-y-1.5 break-words text-sm">
                {result.references.map((ref) => (
                  <li key={ref.title} className="text-ink/80">
                    {ref.title} <span className="text-muted">— {ref.source}</span>
                    {!ref.verified && (
                      <span className="mt-1 inline-block rounded-full border border-warn-border bg-warn-bg px-2 py-0.5 text-[11px] text-warn sm:ml-2 sm:mt-0">
                        Placeholder: verify before use
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </article>
  );
}
