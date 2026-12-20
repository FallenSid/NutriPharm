"use client";

import type { FoodCategory, FoodCategoryId } from "@/types";

export type CategoryFilter = FoodCategoryId | "all";

interface Props {
  categories: FoodCategory[];
  counts: Record<string, number>;
  active: CategoryFilter;
  onChange: (value: CategoryFilter) => void;
}

export function FoodCategoryTabs({ categories, counts, active, onChange }: Props) {
  const tabs: { id: CategoryFilter; label: string }[] = [{ id: "all", label: "All" }, ...categories.map((c) => ({ id: c.id, label: c.label }))];

  return (
    <div role="tablist" aria-label="Food categories" className="scroll-thin -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {tabs.map((t) => {
        const isActive = active === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(t.id)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
              isActive
                ? "border-forest bg-forest text-white"
                : "border-line bg-white text-ink/80 hover:border-sage hover:bg-leaf/30"
            }`}
          >
            {t.label}
            <span className={`ml-1.5 text-xs ${isActive ? "text-white/70" : "text-muted"}`}>{counts[t.id] ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}
