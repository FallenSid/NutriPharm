from __future__ import annotations

from typing import Protocol

from app.domain import FoodCategoryId, FoodRecord, InteractionRule, MedicineRecord


class CatalogRepository(Protocol):
    """Persistence boundary used by catalog and compatibility services."""

    data_status: str

    def search_medicines(self, query: str, limit: int) -> list[MedicineRecord]:
        """Return the best matches first, applying the requested maximum."""
        ...

    def get_medicine(self, medicine_id: int) -> MedicineRecord | None: ...

    def search_foods(
        self,
        query: str,
        category: FoodCategoryId | None,
        limit: int,
    ) -> list[FoodRecord]: ...

    def get_food(self, food_id: int) -> FoodRecord | None: ...

    def get_rules(self, medicine_id: int, food_id: int) -> list[InteractionRule]: ...

    def count_foods_by_category(self) -> dict[FoodCategoryId, int]: ...
