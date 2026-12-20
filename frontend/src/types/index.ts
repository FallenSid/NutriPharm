/**
 * Domain + API contract types for NutriPharm.
 * These mirror what a FastAPI backend is expected to return, so replacing the
 * mock service with real HTTP calls requires no UI changes.
 */

/* ------------------------------ Foods ------------------------------ */

export type FoodCategoryId =
  | "everyday-meals"
  | "fruits"
  | "vegetables"
  | "beverages"
  | "dairy"
  | "indian-snacks"
  | "regional-dishes";

export interface FoodSearchItem {
  id: string;
  name: string;
  category: FoodCategoryId;
  aliases: string[];
}

export interface FoodCategory {
  id: FoodCategoryId;
  label: string;
  description: string;
  count?: number;
}

export interface FoodImage {
  /** Remote or local thumbnail URL. Preferred when present. */
  url?: string;
  /** Illustrative emoji fallback used by the prototype. */
  emoji: string;
}

export interface Food {
  id: string;
  name: string;
  category: FoodCategoryId;
  aliases: string[];
  description: string;
  /** Typical (not universal) ingredients. Recipes vary by household and region. */
  typicalIngredients?: string[];
  /** Notable regional / recipe variations. */
  variations?: string[];
  /** Only compounds with established relevance. Omit when unverified. */
  relevantCompounds?: string[];
  image: FoodImage;
}

/* ---------------------------- Medicines ---------------------------- */

export interface Medicine {
  id: string;
  genericName: string;
  activeIngredients: string[];
  drugClass?: string;
  /** Brand names sold in India (demonstration list). */
  brands: string[];
}

export interface Brand {
  id: string;
  name: string;
  medicineId: string;
}

export interface MedicineSearchResult {
  medicine: Medicine;
  /** Set when the query matched a brand name rather than the generic name. */
  matchedBrand?: string;
}

/* ---------------------------- Interactions ---------------------------- */

export type FindingCategory =
  | "known-interaction"
  | "potential-finding"
  | "insufficient-data";

export type EvidenceLevel = "label" | "studies" | "limited" | "none";

export type DataStatus = "demonstration" | "verified";

export interface EvidenceReference {
  title: string;
  source: string;
  /** false = placeholder reference that must be checked before real use. */
  verified: boolean;
}

/** A stored interaction record. One record may cover several medicines/foods. */
export interface InteractionRecord {
  id: string;
  medicineIds: string[];
  foodIds: string[];
  category: Exclude<FindingCategory, "insufficient-data">;
  evidenceLevel: EvidenceLevel;
  summary: string;
  mechanism: string;
  /** Only provided when supported by the evidence. */
  clinicalSignificance?: string;
  precautions: string[];
  references: EvidenceReference[];
  dataStatus: DataStatus;
}

/** The evaluated result for one medicine–food pair. */
export interface PairResult {
  id: string;
  medicine: Medicine;
  food: Food;
  category: FindingCategory;
  evidenceLevel: EvidenceLevel;
  summary: string;
  explanation: string;
  clinicalSignificance?: string;
  precautions: string[];
  references: EvidenceReference[];
  dataStatus: DataStatus;
}

/* ------------------------------ API shapes ------------------------------ */

export interface MedicineSearchResponse {
  results: MedicineSearchResult[];
}

export interface FoodCatalogueResponse {
  foods: Food[];
  categories: FoodCategory[];
}

export interface CompatibilityCheckRequest {
  medicineIds: string[];
  foodIds: string[];
}

export interface CompatibilitySummaryCounts {
  known: number;
  potential: number;
  insufficient: number;
}

export interface CompatibilityCheckResponse {
  medicines: Medicine[];
  foods: Food[];
  totalCombinations: number;
  summary: CompatibilitySummaryCounts;
  results: PairResult[];
  dataStatus: DataStatus;
  generatedAt: string;
}
