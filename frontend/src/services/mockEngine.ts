/**
 * Mock implementation of the NutriPharm API, backed by the demonstration datasets.
 * Only `compatibilityService.ts` imports this file — UI components never do.
 * When the FastAPI backend is ready, this module can simply be deleted.
 */
import { brands } from "@/data/mock/brands";
import { foods } from "@/data/mock/foods";
import { interactionRecords } from "@/data/mock/interactions";
import { medicineSeeds } from "@/data/mock/medicines";
import { foodCategories } from "@/data/foodCategories";
import type {
  CompatibilityCheckRequest,
  CompatibilityCheckResponse,
  FoodCatalogueResponse,
  Medicine,
  MedicineSearchResult,
  PairResult,
} from "@/types";

const medicines: Medicine[] = medicineSeeds.map((m) => ({
  ...m,
  brands: brands.filter((b) => b.medicineId === m.id).map((b) => b.name),
}));

const norm = (s: string) => s.toLowerCase().trim();

export function mockSearchMedicines(query: string, limit = 8): MedicineSearchResult[] {
  const q = norm(query);
  if (!q) return [];

  const scored: { score: number; result: MedicineSearchResult }[] = [];

  for (const medicine of medicines) {
    const generic = norm(medicine.genericName);
    const matchedBrandStart = medicine.brands.find((b) => norm(b).startsWith(q));
    const matchedBrandAny = medicine.brands.find((b) => norm(b).includes(q));
    const ingredientHit = medicine.activeIngredients.some((i) => norm(i).includes(q));

    if (generic.startsWith(q)) scored.push({ score: 0, result: { medicine } });
    else if (matchedBrandStart) scored.push({ score: 1, result: { medicine, matchedBrand: matchedBrandStart } });
    else if (generic.includes(q)) scored.push({ score: 2, result: { medicine } });
    else if (ingredientHit) scored.push({ score: 3, result: { medicine } });
    else if (matchedBrandAny) scored.push({ score: 4, result: { medicine, matchedBrand: matchedBrandAny } });
  }

  return scored
    .sort((a, b) => a.score - b.score || a.result.medicine.genericName.localeCompare(b.result.medicine.genericName))
    .slice(0, limit)
    .map((s) => s.result);
}

export function mockGetMedicinesByIds(ids: string[]): Medicine[] {
  return ids.map((id) => medicines.find((m) => m.id === id)).filter((m): m is Medicine => Boolean(m));
}

export function mockGetFoodCatalogue(): FoodCatalogueResponse {
  return { foods, categories: foodCategories };
}

export function mockCheckCompatibility(request: CompatibilityCheckRequest): CompatibilityCheckResponse {
  const selectedMedicines = mockGetMedicinesByIds(request.medicineIds);
  const selectedFoods = request.foodIds
    .map((id) => foods.find((f) => f.id === id))
    .filter((f): f is (typeof foods)[number] => Boolean(f));

  const results: PairResult[] = [];

  // Evaluate every medicine × food pair separately.
  for (const medicine of selectedMedicines) {
    for (const food of selectedFoods) {
      const record = interactionRecords.find(
        (r) => r.medicineIds.includes(medicine.id) && r.foodIds.includes(food.id),
      );

      if (record) {
        results.push({
          id: `${medicine.id}__${food.id}`,
          medicine,
          food,
          category: record.category,
          evidenceLevel: record.evidenceLevel,
          summary: record.summary,
          explanation: record.mechanism,
          clinicalSignificance: record.clinicalSignificance,
          precautions: record.precautions,
          references: record.references,
          dataStatus: record.dataStatus,
        });
      } else {
        results.push({
          id: `${medicine.id}__${food.id}`,
          medicine,
          food,
          category: "insufficient-data",
          evidenceLevel: "none",
          summary: "No record for this combination in the current dataset. This is not evidence that it is safe.",
          explanation:
            "NutriPharm found no interaction record for this medicine and food. That only means nothing is recorded here — it does not show the combination is safe or that no interaction exists.",
          precautions: [
            "Ask a pharmacist or doctor if you are unsure about this combination.",
            "Read the patient information leaflet for your medicine for any food advice.",
          ],
          references: [],
          dataStatus: "demonstration",
        });
      }
    }
  }

  return {
    medicines: selectedMedicines,
    foods: selectedFoods,
    totalCombinations: results.length,
    summary: {
      known: results.filter((r) => r.category === "known-interaction").length,
      potential: results.filter((r) => r.category === "potential-finding").length,
      insufficient: results.filter((r) => r.category === "insufficient-data").length,
    },
    results,
    dataStatus: "demonstration",
    generatedAt: new Date().toISOString(),
  };
}
