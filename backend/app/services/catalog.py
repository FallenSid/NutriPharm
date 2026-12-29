from __future__ import annotations

from dataclasses import dataclass

from app.core.errors import ApiError
from app.domain import FoodCategoryId, FoodRecord, MedicineRecord
from app.repositories.base import CatalogRepository

API_TO_UI_CATEGORY: dict[str, FoodCategoryId] = {
    "everyday_meal": "everyday-meals",
    "fruit": "fruits",
    "vegetable": "vegetables",
    "beverage": "beverages",
    "dairy": "dairy",
    "snack": "indian-snacks",
    "regional_dish": "regional-dishes",
}
UI_TO_API_CATEGORY = {ui: api for api, ui in API_TO_UI_CATEGORY.items()}
CATEGORY_LABELS: dict[FoodCategoryId, str] = {
    "everyday-meals": "Everyday meals",
    "fruits": "Fruits",
    "vegetables": "Vegetables",
    "beverages": "Beverages",
    "dairy": "Dairy",
    "indian-snacks": "Indian snacks",
    "regional-dishes": "Regional dishes",
}


@dataclass(frozen=True, slots=True)
class MedicineSearchMatch:
    medicine: MedicineRecord
    matched_brand: str | None = None


class CatalogService:
    def __init__(self, repository: CatalogRepository) -> None:
        self.repository = repository

    def search_medicines(self, query: str, limit: int) -> list[MedicineSearchMatch]:
        needle = query.strip()
        if not needle:
            return []
        matches = self.repository.search_medicines(needle, limit)
        scored: list[tuple[int, str, MedicineSearchMatch]] = []
        normalized = needle.casefold()
        for medicine in matches:
            generic = medicine.generic_name.casefold()
            brand_start = next((brand for brand in medicine.brands if brand.casefold().startswith(normalized)), None)
            brand_any = next((brand for brand in medicine.brands if normalized in brand.casefold()), None)
            if generic.startswith(normalized):
                score, matched_brand = 0, None
            elif brand_start:
                score, matched_brand = 1, brand_start
            elif normalized in generic:
                score, matched_brand = 2, None
            elif normalized in (medicine.name or "").casefold():
                score, matched_brand = 2, None
            elif any(normalized in ingredient.casefold() for ingredient in medicine.active_ingredients):
                score, matched_brand = 3, None
            elif any(normalized in alias.casefold() for alias in medicine.aliases):
                score, matched_brand = 4, None
            else:
                score, matched_brand = 4, brand_any
            scored.append((score, generic, MedicineSearchMatch(medicine, matched_brand)))
        return [match for _, _, match in sorted(scored, key=lambda item: (item[0], item[1]))[:limit]]

    def get_medicine(self, medicine_id: int) -> MedicineRecord:
        medicine = self.repository.get_medicine(medicine_id)
        if medicine is None:
            raise ApiError(404, "medicine_not_found", f"Medicine {medicine_id} was not found.")
        return medicine

    def search_foods(
        self,
        query: str,
        category: str | None,
        limit: int,
    ) -> list[FoodRecord]:
        ui_category: FoodCategoryId | None = None
        if category is not None:
            ui_category = API_TO_UI_CATEGORY.get(category)
            if ui_category is None:
                raise ApiError(422, "invalid_food_category", f"Unsupported food category: {category}.")
        return self.repository.search_foods(query.strip(), ui_category, limit)

    def get_food(self, food_id: int) -> FoodRecord:
        food = self.repository.get_food(food_id)
        if food is None:
            raise ApiError(404, "food_not_found", f"Food {food_id} was not found.")
        return food

    def food_categories(self) -> list[tuple[str, str, int]]:
        counts = self.repository.count_foods_by_category()
        return [
            (UI_TO_API_CATEGORY[category], label, counts.get(category, 0))
            for category, label in CATEGORY_LABELS.items()
        ]
