from __future__ import annotations

from app.domain import FoodCategoryId, FoodRecord, InteractionRule, MedicineRecord


class InMemoryCatalogRepository:
    """Empty by default; tests may pass isolated synthetic fixtures."""

    data_status = "demonstration"

    def __init__(
        self,
        medicines: tuple[MedicineRecord, ...] = (),
        foods: tuple[FoodRecord, ...] = (),
        rules: tuple[InteractionRule, ...] = (),
    ) -> None:
        self._medicines = {medicine.id: medicine for medicine in medicines}
        self._foods = {food.id: food for food in foods}
        self._rules = rules

    def search_medicines(self, query: str, limit: int) -> list[MedicineRecord]:
        needle = query.casefold().strip()
        if not needle:
            return []
        scored: list[tuple[int, str, MedicineRecord]] = []
        for medicine in self._medicines.values():
            generic = medicine.generic_name.casefold()
            medicine_name = (medicine.name or "").casefold()
            alias_match = any(needle in alias.casefold() for alias in medicine.aliases)
            brand_start = any(brand.casefold().startswith(needle) for brand in medicine.brands)
            brand_match = any(needle in brand.casefold() for brand in medicine.brands)
            ingredient_match = any(needle in ingredient.casefold() for ingredient in medicine.active_ingredients)
            if generic.startswith(needle):
                score = 0
            elif brand_start:
                score = 1
            elif needle in generic:
                score = 2
            elif needle in medicine_name:
                score = 2
            elif ingredient_match:
                score = 3
            elif brand_match:
                score = 4
            elif alias_match:
                score = 5
            else:
                continue
            scored.append((score, generic, medicine))
        return [medicine for _, _, medicine in sorted(scored, key=lambda item: (item[0], item[1]))[:limit]]

    def get_medicine(self, medicine_id: int) -> MedicineRecord | None:
        return self._medicines.get(medicine_id)

    def search_foods(
        self,
        query: str,
        category: FoodCategoryId | None,
        limit: int,
    ) -> list[FoodRecord]:
        needle = query.casefold().strip()
        matches = [
            food
            for food in self._foods.values()
            if (category is None or food.category == category)
            and (
                not needle
                or needle in food.name.casefold()
                or any(needle in alias.casefold() for alias in food.aliases)
            )
        ]
        return sorted(matches, key=lambda food: food.name.casefold())[:limit]

    def get_food(self, food_id: int) -> FoodRecord | None:
        return self._foods.get(food_id)

    def get_rules(self, medicine_id: int, food_id: int) -> list[InteractionRule]:
        return [
            rule
            for rule in self._rules
            if medicine_id in rule.medicine_ids and food_id in rule.food_ids
        ]

    def count_foods_by_category(self) -> dict[FoodCategoryId, int]:
        counts: dict[FoodCategoryId, int] = {}
        for food in self._foods.values():
            counts[food.category] = counts.get(food.category, 0) + 1
        return counts
