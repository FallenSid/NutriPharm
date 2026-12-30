"use client";

import { Check, Info } from "lucide-react";
import type { Food } from "@/types";

interface Props {
  food: Food;
  selected: boolean;
  onToggle: (food: Food) => void;
  onInfo: (food: Food) => void;
}

export function FoodThumb({ food, size = "md" }: { food: Food; size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-14 w-14 text-3xl" : "h-10 w-10 text-xl";
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-leaf/40 ${box}`} aria-hidden="true">
      {food.image.url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={food.image.url} alt="" className="h-full w-full object-cover" />
      ) : (
        food.image.emoji
      )}
    </span>
  );
}

export function FoodCard({ food, selected, onToggle, onInfo }: Props) {
  return (
    <div
      className={`relative min-w-0 rounded-xl border transition-colors ${
        selected ? "border-forest bg-leaf/30" : "border-line bg-white hover:border-sage"
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(food)}
        aria-pressed={selected}
        aria-label={`${selected ? "Remove" : "Add"} ${food.name}`}
        className="flex w-full min-w-0 items-center gap-3 rounded-xl p-2.5 pr-10 text-left sm:pr-9"
      >
        <FoodThumb food={food} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">{food.name}</span>
          <span className="block truncate text-xs text-muted">{food.aliases[0] ?? "\u00A0"}</span>
        </span>
      </button>

      {selected && (
        <span className="pointer-events-none absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-forest text-white">
          <Check className="h-3 w-3" aria-hidden="true" />
        </span>
      )}
      <button
        type="button"
        onClick={() => onInfo(food)}
        aria-label={`About ${food.name}`}
        className="absolute bottom-1 right-1 rounded-full p-1.5 text-muted transition-colors hover:bg-leaf/50 hover:text-forest sm:bottom-1.5 sm:right-1.5 sm:p-1"
      >
        <Info className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
