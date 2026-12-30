"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, UtensilsCrossed, X } from "lucide-react";
import { FoodCard } from "./FoodCard";
import { FoodCategoryTabs, type CategoryFilter } from "./FoodCategoryTabs";
import { FoodDetailsDialog } from "./FoodDetailsDialog";
import { SelectedItemChip } from "@/components/shared/SelectedItemChip";
import { getFoodById, searchFoods } from "@/services/compatibilityService";
import type { Food, FoodCategory } from "@/types";

interface Props {
  foods: Food[];
  categories: FoodCategory[];
  loading: boolean;
  error: string | null;
  selected: Food[];
  onToggle: (food: Food) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

const matches = (food: Food, q: string) =>
  food.name.toLowerCase().includes(q) || food.aliases.some((a) => a.toLowerCase().includes(q));

export function FoodSearch({ foods, categories, loading, error, selected, onToggle, onRemove, onClear }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [detailFood, setDetailFood] = useState<Food | null>(null);
  const [matchesFromService, setMatchesFromService] = useState<Food[]>(foods);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const selectedIds = useMemo(() => new Set(selected.map((f) => f.id)), [selected]);

  // Counts reflect the current search text so tabs stay informative.
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      setSearchLoading(true);
      searchFoods(query.trim(), category).then((items) => {
        if (!cancelled) { setMatchesFromService(items); setSearchError(null); }
      }).catch(() => {
        if (!cancelled) setSearchError("Could not load foods. Please try again.");
      }).finally(() => { if (!cancelled) setSearchLoading(false); });
    }, 120);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [query, category]);

  const counts = useMemo(() => {
    const base = q ? foods.filter((f) => matches(f, q)) : foods;
    const knownTotal = categories.reduce((sum, category) => sum + (category.count ?? 0), 0);
    const c: Record<string, number> = { all: q ? base.length : (knownTotal || foods.length) };
    for (const f of base) c[f.category] = (c[f.category] ?? 0) + 1;
    if (!q) for (const category of categories) c[category.id] = category.count ?? c[category.id] ?? 0;
    return c;
  }, [foods, categories, q]);

  const visible = matchesFromService;

  const openFoodDetails = async (food: Food) => {
    try {
      setDetailFood(await getFoodById(food.id));
    } catch {
      setSearchError("Could not load food details. Please try again.");
    }
  };

  return (
    <div className="min-w-0">
      <div className="relative">
        <label htmlFor="food-search" className="sr-only">
          Search Indian foods
        </label>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id="food-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search foods, e.g. dal, chai, idli…"
          autoComplete="off"
          className="w-full rounded-xl border border-line bg-cream py-3 pl-10 pr-10 text-base text-ink placeholder:text-muted focus:border-sage focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf sm:text-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-leaf/40 hover:text-forest"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-3 min-w-0">
        <FoodCategoryTabs categories={categories} counts={counts} active={category} onChange={setCategory} />
      </div>

      <div className="scroll-thin mt-3 max-h-[22rem] overflow-y-auto rounded-xl border border-line bg-cream/60 p-2 sm:max-h-[26rem] sm:p-2.5">
        {loading || searchLoading ? (
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-leaf/30" />
            ))}
          </div>
        ) : error || searchError ? (
          <p className="px-3 py-10 text-center text-sm text-danger">{error ?? searchError}</p>
        ) : visible.length === 0 ? (
          <div className="px-3 py-10 text-center text-sm text-muted">
            <UtensilsCrossed className="mx-auto mb-2 h-5 w-5 text-sage" aria-hidden="true" />
            No foods match{q ? ` “${query.trim()}”` : ""}
            {category !== "all" ? " in this category" : ""}.
            {category !== "all" && (
              <button type="button" onClick={() => setCategory("all")} className="ml-1 font-medium text-forest underline-offset-2 hover:underline">
                Search all categories
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 xl:grid-cols-3">
            {visible.map((f) => (
              <FoodCard key={f.id} food={f} selected={selectedIds.has(f.id)} onToggle={onToggle} onInfo={openFoodDetails} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Selected foods ({selected.length})</p>
          {selected.length > 0 && (
            <button type="button" onClick={onClear} className="shrink-0 text-xs font-medium text-forest underline-offset-2 hover:underline">
              Clear all
            </button>
          )}
        </div>
        {selected.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-5 text-center text-sm text-muted">
            No foods selected yet. Tap a food to add it.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selected.map((f) => (
              <SelectedItemChip key={f.id} label={f.name} emoji={f.image.emoji} onRemove={() => onRemove(f.id)} />
            ))}
          </div>
        )}
      </div>

      {detailFood && (
        <FoodDetailsDialog
          food={detailFood}
          category={categories.find((c) => c.id === detailFood.category)}
          selected={selectedIds.has(detailFood.id)}
          onToggle={onToggle}
          onClose={() => setDetailFood(null)}
        />
      )}
    </div>
  );
}
