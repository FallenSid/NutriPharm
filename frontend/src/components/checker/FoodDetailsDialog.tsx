"use client";

import { useEffect } from "react";
import { Plus, X, Check } from "lucide-react";
import { FoodThumb } from "./FoodCard";
import type { Food, FoodCategory } from "@/types";

interface Props {
  food: Food;
  category?: FoodCategory;
  selected: boolean;
  onToggle: (food: Food) => void;
  onClose: () => void;
}

function Block({ title, items }: { title: string; items?: string[] }) {
  return (
    <div>
      <h3 className="text-xs font-medium uppercase tracking-wide text-muted">{title}</h3>
      {items && items.length > 0 ? (
        <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-sm text-ink/80">
          {items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-1.5 text-sm text-muted">Not specified in the available data.</p>
      )}
    </div>
  );
}

export function FoodDetailsDialog({ food, category, selected, onToggle, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-3 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${food.name} details`}
        onClick={(e) => e.stopPropagation()}
        className="scroll-thin max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6"
      >
        <div className="flex items-start gap-3 sm:gap-4">
          <FoodThumb food={food} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-xl font-semibold text-forest">{food.name}</h2>
            <p className="text-xs text-muted">
              {category?.label}
              {food.aliases.length > 0 && ` · Also: ${food.aliases.join(", ")}`}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="shrink-0 rounded-full p-1.5 text-muted hover:bg-leaf/40 hover:text-forest">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink/80">{food.description}</p>

        <div className="mt-5 space-y-4">
          <Block title="Typical ingredients" items={food.typicalIngredients} />
          <Block title="Regional / recipe variations" items={food.variations} />
          <Block title="Relevant compounds (where established)" items={food.relevantCompounds} />
        </div>

        <p className="mt-5 rounded-lg bg-cream p-3 text-xs leading-relaxed text-muted">
          Recipes differ between regions and households. Typical ingredients are descriptive and do not confirm this food&apos;s exact composition.
        </p>

        <button
          type="button"
          onClick={() => {
            onToggle(food);
            onClose();
          }}
          className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
            selected ? "border border-line text-forest hover:bg-leaf/30" : "bg-forest text-white hover:bg-forest-dark"
          }`}
        >
          {selected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {selected ? "Remove from selection" : "Add to selection"}
        </button>
      </div>
    </div>
  );
}
