"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Loader2, Pill, Search } from "lucide-react";
import { searchMedicines } from "@/services/compatibilityService";
import { SelectedItemChip } from "@/components/shared/SelectedItemChip";
import type { Medicine, MedicineSearchResult } from "@/types";

interface Props {
  selected: Medicine[];
  onAdd: (medicine: Medicine) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

const QUICK_TRIES = ["Warfarin", "Ecosprin", "Dolo 650", "Atorva"];

export function MedicineSearch({ selected, onAdd, onRemove, onClear }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MedicineSearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const selectedIds = new Set(selected.map((m) => m.id));
  const trimmed = query.trim();

  useEffect(() => {
    if (!trimmed) {
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await searchMedicines(trimmed);
        if (!cancelled) {
          setResults(data);
          setActive(0);
          setError(null);
        }
      } catch {
        if (!cancelled) setError("Could not load suggestions. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [trimmed]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const choose = (r: MedicineSearchResult) => {
    if (!selectedIds.has(r.medicine.id)) onAdd(r.medicine);
    setQuery("");
    setResults([]);
    setOpen(false);
    inputRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open && results[active]) {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showPanel = open && trimmed.length > 0;

  return (
    <div className="min-w-0">
      <div ref={boxRef} className="relative">
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search medicines
        </label>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id={`${listId}-input`}
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showPanel && results[active] ? `${listId}-option-${active}` : undefined}
          autoComplete="off"
          value={query}
          placeholder="Search generic or brand name…"
          onChange={(e) => {
            const nextQuery = e.target.value;
            setQuery(nextQuery);
            setResults([]);
            setError(null);
            setLoading(Boolean(nextQuery.trim()));
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="w-full rounded-xl border border-line bg-cream py-3 pl-10 pr-10 text-base text-ink placeholder:text-muted focus:border-sage focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf sm:text-sm"
        />
        {loading && trimmed && <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted" aria-hidden="true" />}

        {showPanel && (
          <ul
            id={listId}
            role="listbox"
            className="scroll-thin absolute z-20 mt-2 max-h-60 w-full max-w-full overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-soft sm:max-h-72"
          >
            {error && <li className="px-3 py-3 text-sm text-danger">{error}</li>}
            {!error && results.length === 0 && !loading && (
              <li className="px-3 py-3 text-sm text-muted">No medicines found for “{trimmed}”. Try a generic or brand name.</li>
            )}
            {results.map((r, i) => {
              const isSelected = selectedIds.has(r.medicine.id);
              return (
                <li id={`${listId}-option-${i}`} key={r.medicine.id} role="option" aria-selected={i === active}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(r)}
                    disabled={isSelected}
                    className={`flex w-full min-w-0 items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      i === active ? "bg-leaf/40" : ""
                    } ${isSelected ? "opacity-60" : ""}`}
                  >
                    <Pill className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-sm font-medium text-ink">{r.medicine.genericName}</span>
                        {r.matchedBrand && <span className="text-xs text-forest">Brand: {r.matchedBrand}</span>}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {r.medicine.activeIngredients.join(", ")}
                        {r.medicine.drugClass ? ` · ${r.medicine.drugClass}` : ""}
                      </span>
                      {!r.matchedBrand && r.medicine.brands.length > 0 && (
                        <span className="block truncate text-xs text-muted/90">Brands: {r.medicine.brands.join(", ")}</span>
                      )}
                    </span>
                    {isSelected && <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-label="Already selected" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {selected.length === 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted">
          Try:
          {QUICK_TRIES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setQuery(t);
                setOpen(true);
                inputRef.current?.focus();
              }}
              className="rounded-full border border-line px-2.5 py-1 text-forest transition-colors hover:bg-leaf/40 sm:py-0.5"
            >
              {t}
            </button>
          ))}
        </p>
      )}

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Selected medicines ({selected.length})</p>
          {selected.length > 0 && (
            <button type="button" onClick={onClear} className="shrink-0 text-xs font-medium text-forest underline-offset-2 hover:underline">
              Clear all
            </button>
          )}
        </div>
        {selected.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-5 text-center text-sm text-muted">
            No medicines selected yet.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selected.map((m) => (
              <SelectedItemChip
                key={m.id}
                label={m.genericName}
                sublabel={m.activeIngredients[0] !== m.genericName ? m.activeIngredients[0] : undefined}
                onRemove={() => onRemove(m.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
