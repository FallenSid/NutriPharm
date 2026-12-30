"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Pill, Salad, Sparkles } from "lucide-react";
import { MedicineSearch } from "./MedicineSearch";
import { FoodSearch } from "./FoodSearch";
import { CompatibilityButton } from "./CompatibilityButton";
import { findFoodByName, getFoodById, getFoodCatalogue, getMedicinesByIds, isApiMode, searchMedicines } from "@/services/compatibilityService";
import type { Food, FoodCategory, Medicine } from "@/types";

const EXAMPLE = { medicines: ["warfarin", "aspirin"], foods: ["spinach", "grapefruit"] };

function Panel({ icon: Icon, step, title, hint, children }: { icon: typeof Pill; step: number; title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-2xl border border-line bg-white p-4 shadow-soft sm:p-6">
      <header className="mb-4 flex items-start gap-3 sm:mb-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-leaf/50 text-forest">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-lg font-semibold text-forest">
            {step}. {title}
          </h2>
          <p className="text-sm text-muted">{hint}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

export function CheckerWorkspace() {
  const router = useRouter();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [selectedFoods, setSelectedFoods] = useState<Food[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [categories, setCategories] = useState<FoodCategory[]>([]);
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [foodsError, setFoodsError] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [restoreWarning, setRestoreWarning] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const applyIds = useCallback(async (medicineIds: string[], foodIds: string[], catalogue: Food[]) => {
    const [restoredMedicines, restoredFoods] = await Promise.all([
      getMedicinesByIds(medicineIds),
      Promise.all(foodIds.map(async (id) => {
        const local = catalogue.find((f) => f.id === id);
        if (local?.description) return local;
        try { return await getFoodById(id); } catch { return local ?? null; }
      })),
    ]);
    setMedicines(restoredMedicines);
    setSelectedFoods(restoredFoods.filter((food): food is Food => food !== null));
    const missingCount = medicineIds.length - restoredMedicines.length + restoredFoods.filter((food) => food === null).length;
    setRestoreWarning(missingCount > 0 ? `${missingCount} saved item${missingCount === 1 ? " was" : "s were"} not found and could not be restored.` : null);
  }, []);

  // Load the food catalogue and restore a previous selection from the URL (?m=...&f=...).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const catalogue = await getFoodCatalogue();
        if (cancelled) return;
        setFoods(catalogue.foods);
        setCategories(catalogue.categories);

        const params = new URLSearchParams(window.location.search);
        const m = [...new Set(params.get("m")?.split(",").map((id) => id.trim()).filter(Boolean) ?? [])];
        const f = [...new Set(params.get("f")?.split(",").map((id) => id.trim()).filter(Boolean) ?? [])];
        if (m.length || f.length) {
          try {
            await applyIds(m, f, catalogue.foods);
          } catch {
            setRestoreWarning("Some saved items could not be restored. Check the API connection and try again.");
          }
        }
      } catch {
        if (!cancelled) setFoodsError("Could not load the food catalogue. Please refresh the page.");
      } finally {
        if (!cancelled) setLoadingFoods(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applyIds]);

  const clearErrors = () => setErrors([]);

  const addMedicine = (m: Medicine) => {
    clearErrors();
    setMedicines((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
  };
  const toggleFood = (food: Food) => {
    clearErrors();
    setSelectedFoods((prev) => (prev.some((x) => x.id === food.id) ? prev.filter((x) => x.id !== food.id) : [...prev, food]));
  };

  const pairCount = medicines.length * selectedFoods.length;

  const submit = () => {
    if (submitting) return;
    const problems: string[] = [];
    if (medicines.length === 0) problems.push("Select at least one medicine.");
    if (selectedFoods.length === 0) problems.push("Select at least one food or beverage.");
    if (problems.length) {
      setErrors(problems);
      return;
    }
    setSubmitting(true);
    const params = new URLSearchParams({
      m: medicines.map((m) => m.id).join(","),
      f: selectedFoods.map((f) => f.id).join(","),
    });
    router.push(`/results?${params.toString()}`);
  };

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Select what you take and what you eat, then check each combination.</p>
        <button
          type="button"
          onClick={async () => {
            clearErrors();
            if (!isApiMode) {
              void applyIds(EXAMPLE.medicines, EXAMPLE.foods, foods);
              return;
            }
            try {
              const [medicinesFound, spinach, grapefruit] = await Promise.all([
                Promise.all([searchMedicines("warfarin"), searchMedicines("aspirin")]),
                findFoodByName("spinach"), findFoodByName("grapefruit"),
              ]);
              const examples = medicinesFound.map((items) => items[0]?.medicine).filter((m): m is Medicine => Boolean(m));
              setMedicines(examples);
              setSelectedFoods([spinach, grapefruit].filter((f): f is Food => Boolean(f)));
              if (examples.length === 0 || !spinach || !grapefruit) setErrors(["The example items could not all be found in the current backend catalogue."]);
            } catch {
              setErrors(["Could not load the example from the backend. Please try again."]);
            }
          }}
          disabled={loadingFoods || foods.length === 0}
          className="inline-flex max-w-full items-start gap-1.5 rounded-2xl border border-line bg-white px-3.5 py-2 text-left text-xs text-forest transition-colors hover:bg-leaf/40 disabled:opacity-50 sm:items-center sm:rounded-full sm:py-1.5 sm:text-sm"
        >
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" aria-hidden="true" />
          <span className="min-w-0">Load example: Warfarin, Aspirin × Spinach, Grapefruit</span>
        </button>
      </div>

      {restoreWarning && <p role="status" className="mb-4 rounded-xl border border-warn-border bg-warn-bg px-3.5 py-2.5 text-sm text-warn">{restoreWarning}</p>}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Panel icon={Pill} step={1} title="Medicines" hint="Search by generic or brand name. Add as many as you need.">
          <MedicineSearch
            selected={medicines}
            onAdd={addMedicine}
            onRemove={(id) => setMedicines((prev) => prev.filter((m) => m.id !== id))}
            onClear={() => setMedicines([])}
          />
        </Panel>

        <Panel icon={Salad} step={2} title="Indian foods & drinks" hint="Search by name or browse by category.">
          <FoodSearch
            foods={foods}
            categories={categories}
            loading={loadingFoods}
            error={foodsError}
            selected={selectedFoods}
            onToggle={toggleFood}
            onRemove={(id) => setSelectedFoods((prev) => prev.filter((f) => f.id !== id))}
            onClear={() => setSelectedFoods([])}
          />
        </Panel>
      </div>

      <div className="sticky bottom-2 z-30 mt-5 sm:bottom-3 sm:mt-6">
        <div className="rounded-2xl border border-line bg-white/95 px-3.5 py-2.5 shadow-soft backdrop-blur sm:p-4">
          {errors.length > 0 && (
            <div role="alert" className="mb-2.5 flex items-start gap-2 rounded-xl border border-warn-border bg-warn-bg px-3 py-2 text-xs text-warn sm:mb-3 sm:px-3.5 sm:py-2.5 sm:text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <ul>
                {errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <p className="text-xs text-ink/80 sm:text-sm">
              <span className="font-medium text-forest">{medicines.length}</span> medicine{medicines.length === 1 ? "" : "s"} ·{" "}
              <span className="font-medium text-forest">{selectedFoods.length}</span> food{selectedFoods.length === 1 ? "" : "s"} ·{" "}
              <span className="font-medium text-forest">{pairCount}</span> combination{pairCount === 1 ? "" : "s"} to check
            </p>
            <CompatibilityButton onClick={submit} loading={submitting} />
          </div>
        </div>
      </div>
    </div>
  );
}
