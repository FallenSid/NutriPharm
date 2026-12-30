import type { CompatibilityCheckRequest, CompatibilityCheckResponse, Food, FoodCategory, FoodCategoryId, FoodSearchItem, Medicine, MedicineSearchResult } from "@/types";
import { mockCheckCompatibility, mockGetFoodCatalogue, mockGetMedicinesByIds, mockSearchMedicines } from "./mockEngine";

type Mode = "demo" | "api";
const modeValue = process.env.NEXT_PUBLIC_DATA_MODE ?? "demo";
if (modeValue !== "demo" && modeValue !== "api") throw new Error("NEXT_PUBLIC_DATA_MODE must be 'demo' or 'api'.");
const mode: Mode = modeValue;
const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");
if (mode === "api" && !baseUrl) throw new Error("NEXT_PUBLIC_API_BASE_URL is required when NEXT_PUBLIC_DATA_MODE=api.");
export const isApiMode = mode === "api";

interface Envelope<T> { data: T }
interface ListEnvelope<T> { data: T[]; meta: { count: number; limit: number; query: string | null } }
interface ApiErrorEnvelope { error?: { code?: string; message?: string } }
class ApiRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "ApiRequestError";
  }
}
interface ApiMedicine { id: number; name: string; generic_name: string; brand_names: string[]; active_ingredients: string[]; matched_on: {field: string; value: string} | null; }
interface ApiMedicineDetail { id: number; name: string; generic_name: string; drug_class: string | null; brands: {brand_name: string}[]; active_ingredients: {name: string}[]; }
interface ApiFoodSearch { id: number; name: string; category: string; aliases: string[]; }
interface ApiFoodCategory { value: string; label: string; food_count: number; }
interface ApiFoodDetail extends ApiFoodSearch { description: string | null; typical_ingredients: string[]; variation_notes: string | null; }

const categoryFromApi: Record<string, FoodCategoryId> = {
  everyday_meal: "everyday-meals", fruit: "fruits", vegetable: "vegetables", beverage: "beverages",
  dairy: "dairy", snack: "indian-snacks", regional_dish: "regional-dishes",
};
const categoryToApi = Object.fromEntries(Object.entries(categoryFromApi).map(([api, ui]) => [ui, api])) as Record<FoodCategoryId, string>;
const mockDelay = <T,>(value: T, ms = 60) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
    signal: init?.signal ?? AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as ApiErrorEnvelope | null;
    const message = body?.error?.message?.trim();
    throw new ApiRequestError(message || `NutriPharm API request failed (${response.status}).`, response.status);
  }
  return response.json() as Promise<T>;
}
const mapMedicine = (m: ApiMedicine): MedicineSearchResult => ({
  medicine: { id: String(m.id), genericName: m.generic_name, activeIngredients: m.active_ingredients, brands: m.brand_names },
  ...(m.matched_on?.field === "brand_name" ? { matchedBrand: m.matched_on.value } : {}),
});
function requireFoodCategory(value: string): FoodCategoryId {
  const category = categoryFromApi[value];
  if (!category) throw new Error(`Unsupported food category returned by API: ${value}`);
  return category;
}
const mapFoodSearch = (f: ApiFoodSearch): FoodSearchItem => ({
  id: String(f.id), name: f.name, category: requireFoodCategory(f.category), aliases: f.aliases ?? [],
});
const mapFoodDetail = (f: ApiFoodDetail): Food => ({
  ...mapFoodSearch(f), description: f.description ?? "", typicalIngredients: f.typical_ingredients,
  variations: f.variation_notes ? [f.variation_notes] : [], image: { emoji: "🍽️" },
});

export async function searchMedicines(query: string): Promise<MedicineSearchResult[]> {
  if (!isApiMode) return mockDelay(mockSearchMedicines(query));
  const result = await request<ListEnvelope<ApiMedicine>>(`/medicines/search?q=${encodeURIComponent(query)}&limit=8`);
  return result.data.map(mapMedicine);
}
export async function findFoodByName(query: string): Promise<Food | null> {
  const foods = await searchFoods(query, "all");
  return foods.find((food) => food.name.toLowerCase().includes(query.toLowerCase())) ?? foods[0] ?? null;
}
export async function getMedicinesByIds(ids: string[]): Promise<Medicine[]> {
  const normalizedIds = [...new Set(ids.flatMap((id) => {
    const value = id.trim();
    if (!/^\d+$/.test(value)) return [];
    const canonical = value.replace(/^0+/, "");
    return canonical ? [canonical] : [];
  }))];
  if (!normalizedIds.length) return [];
  if (!isApiMode) return mockDelay(mockGetMedicinesByIds(normalizedIds), 20);
  const found = await Promise.all(normalizedIds.map(async (id) => {
    try {
      const m = (await request<Envelope<ApiMedicineDetail>>(`/medicines/${encodeURIComponent(id)}`)).data;
      return { id: String(m.id), genericName: m.generic_name, activeIngredients: m.active_ingredients.map((i) => i.name), drugClass: m.drug_class ?? undefined, brands: m.brands.map((b) => b.brand_name) };
    } catch (error) {
      if (error instanceof ApiRequestError && (error.status === 404 || error.status === 422)) return null;
      throw error;
    }
  }));
  return found.filter((medicine): medicine is NonNullable<typeof medicine> => medicine !== null);
}
export async function getFoodCategories(): Promise<FoodCategory[]> {
  if (!isApiMode) return mockDelay(mockGetFoodCatalogue().categories);
  const result = await request<Envelope<ApiFoodCategory[]>>("/foods/categories");
  return result.data.map((c) => ({ id: requireFoodCategory(c.value), label: c.label, description: `${c.food_count} foods`, count: c.food_count }));
}
export async function searchFoods(query: string, category: FoodCategoryId | "all"): Promise<Food[]> {
  if (!isApiMode) {
    const catalogue = await mockDelay(mockGetFoodCatalogue());
    const q = query.trim().toLowerCase();
    return catalogue.foods.filter((f) => (category === "all" || f.category === category) && (!q || f.name.toLowerCase().includes(q) || f.aliases.some((a) => a.toLowerCase().includes(q))));
  }
  const params = new URLSearchParams({ limit: "100" });
  if (query.trim()) params.set("q", query.trim());
  if (category !== "all") params.set("category", categoryToApi[category]);
  const result = await request<ListEnvelope<ApiFoodSearch>>(`/foods/search?${params}`);
  return result.data.map((f) => ({ ...mapFoodSearch(f), description: "", image: { emoji: "🍽️" } }));
}
export async function getFoodById(id: string): Promise<Food> {
  if (!isApiMode) {
    const food = mockGetFoodCatalogue().foods.find((f) => f.id === id);
    if (!food) throw new Error("Food not found.");
    return food;
  }
  return mapFoodDetail((await request<Envelope<ApiFoodDetail>>(`/foods/${encodeURIComponent(id)}`)).data);
}
export async function getFoodCatalogue(): Promise<{ foods: Food[]; categories: FoodCategory[] }> {
  const [foods, categories] = await Promise.all([searchFoods("", "all"), getFoodCategories()]);
  return { foods, categories };
}
export async function checkCompatibility(requestBody: CompatibilityCheckRequest): Promise<CompatibilityCheckResponse> {
  const medicineIds = normalizeIdentifiers(requestBody.medicineIds, "medicineIds");
  const foodIds = normalizeIdentifiers(requestBody.foodIds, "foodIds");
  const normalizedRequest = { medicineIds, foodIds };
  if (!isApiMode) return mockDelay(mockCheckCompatibility(normalizedRequest), 250);
  const response = await request<CompatibilityCheckResponse>("/compatibility/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(normalizedRequest),
  });
  return enforceEvidenceRequirements(response);
}

function normalizeIdentifiers(identifiers: string[], field: "medicineIds" | "foodIds"): string[] {
  const normalized = new Set<string>();
  for (const identifier of identifiers) {
    const value = identifier.trim();
    if (!/^\d+$/.test(value)) {
      throw new Error(`${field} must contain positive integer IDs.`);
    }
    const canonical = value.replace(/^0+/, "");
    if (!canonical) throw new Error(`${field} must contain positive integer IDs.`);
    normalized.add(canonical);
  }
  if (normalized.size === 0) throw new Error(`${field} must contain at least one ID.`);
  return [...normalized];
}

function enforceEvidenceRequirements(response: CompatibilityCheckResponse): CompatibilityCheckResponse {
  const results = response.results.map((result) => {
    const hasVerifiedEvidence =
      result.references.length > 0 &&
      result.references.every((reference) => reference.verified && reference.title.trim() && reference.source.trim());
    if (result.category === "insufficient-data") {
      return {
        ...result,
        evidenceLevel: "none" as const,
        summary: result.summary.trim() || "No reviewed evidence is available for this combination. This is not evidence that it is safe.",
        explanation: result.explanation.trim() || "No reviewed evidence is available for this combination. This does not establish that the combination is safe.",
        clinicalSignificance: undefined,
        precautions: result.precautions.length ? result.precautions : ["Ask a pharmacist or doctor if you are unsure about this combination."],
        references: [],
      };
    }
    // Preserve unverified findings from the research prototype dataset.
    if (
      result.category === "potential-finding" &&
      result.dataStatus === "prototype"
    ) {
      return result;
    }

    return {


      ...result,
      category: "insufficient-data" as const,
      evidenceLevel: "none" as const,
      summary: "No reviewed evidence is available for this combination. This is not evidence that it is safe.",
      explanation: "The connected API did not provide a verified evidence record for this combination.",
      clinicalSignificance: undefined,
      precautions: ["Ask a pharmacist or doctor if you are unsure about this combination."],
      references: [],
    };
  });
  return {
    ...response,
    results,
    totalCombinations: response.totalCombinations,
    summary: {
      known: results.filter((result) => result.category === "known-interaction").length,
      potential: results.filter((result) => result.category === "potential-finding").length,
      insufficient: results.filter((result) => result.category === "insufficient-data").length,
    },
  };
}
