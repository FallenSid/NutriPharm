/**
 * Catalog-only demo implementation. The frontend mock dataset contains no
 * reviewed clinical findings, so every compatibility pair is insufficient data.
 */
import { brands } from "@/data/mock/brands";
import { foods } from "@/data/mock/foods";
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

const medicines: Medicine[] = medicineSeeds.map((medicine) => ({
  ...medicine,
  brands: brands.filter((brand) => brand.medicineId === medicine.id).map((brand) => brand.name),
}));

const normalize = (value: string) => value.toLowerCase().trim();

export function mockSearchMedicines(query: string, limit = 8): MedicineSearchResult[] {
  const q = normalize(query);
  if (!q) return [];

  const scored: { score: number; result: MedicineSearchResult }[] = [];
  for (const medicine of medicines) {
    const generic = normalize(medicine.genericName);
    const matchedBrandStart = medicine.brands.find((brand) => normalize(brand).startsWith(q));
    const matchedBrandAny = medicine.brands.find((brand) => normalize(brand).includes(q));
    const ingredientHit = medicine.activeIngredients.some((ingredient) => normalize(ingredient).includes(q));

    if (generic.startsWith(q)) scored.push({ score: 0, result: { medicine } });
    else if (matchedBrandStart) scored.push({ score: 1, result: { medicine, matchedBrand: matchedBrandStart } });
    else if (generic.includes(q)) scored.push({ score: 2, result: { medicine } });
    else if (ingredientHit) scored.push({ score: 3, result: { medicine } });
    else if (matchedBrandAny) scored.push({ score: 4, result: { medicine, matchedBrand: matchedBrandAny } });
  }

  return scored
    .sort((a, b) => a.score - b.score || a.result.medicine.genericName.localeCompare(b.result.medicine.genericName))
    .slice(0, limit)
    .map(({ result }) => result);
}

export function mockGetMedicinesByIds(ids: string[]): Medicine[] {
  return ids.map((id) => medicines.find((medicine) => medicine.id === id)).filter((medicine): medicine is Medicine => Boolean(medicine));
}

export function mockGetFoodCatalogue(): FoodCatalogueResponse {
  return { foods, categories: foodCategories };
}

export function mockCheckCompatibility(request: CompatibilityCheckRequest): CompatibilityCheckResponse {
  const selectedMedicines = mockGetMedicinesByIds([...new Set(request.medicineIds)]);
  const selectedFoods = [...new Set(request.foodIds)]
    .map((id) => foods.find((food) => food.id === id))
    .filter((food): food is (typeof foods)[number] => Boolean(food));

  const results: PairResult[] = selectedMedicines.flatMap((medicine) =>
    selectedFoods.map((food) => ({
      id: `${medicine.id}__${food.id}`,
      medicine,
      food,
      category: "insufficient-data",
      evidenceLevel: "none",
      summary: "No reviewed evidence is available for this combination. This is not evidence that it is safe.",
      explanation:
        "The demonstration catalog does not contain reviewed evidence for this medicine and food. Ask a pharmacist or doctor for advice about this combination.",
      precautions: [
        "Ask a pharmacist or doctor if you are unsure about this combination.",
        "Read the patient information leaflet for your medicine for any food advice.",
      ],
      references: [],
      dataStatus: "demonstration",
    })),
  );

  return {
    medicines: selectedMedicines,
    foods: selectedFoods,
    totalCombinations: results.length,
    summary: { known: 0, potential: 0, insufficient: results.length },
    results,
    dataStatus: "demonstration",
    generatedAt: new Date().toISOString(),
  };
}
