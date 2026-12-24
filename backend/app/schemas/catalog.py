from __future__ import annotations

from pydantic import Field

from app.schemas.common import ApiModel


class MedicineSearchItem(ApiModel):
    id: int
    name: str
    generic_name: str
    brand_names: list[str]
    active_ingredients: list[str]
    matched_on: dict[str, str] | None = None


class BrandItem(ApiModel):
    brand_name: str


class IngredientItem(ApiModel):
    name: str


class MedicineDetail(ApiModel):
    id: int
    name: str
    generic_name: str
    drug_class: str | None
    brands: list[BrandItem]
    active_ingredients: list[IngredientItem]


class FoodCategoryItem(ApiModel):
    value: str
    label: str
    food_count: int = Field(ge=0)


class FoodSearchItem(ApiModel):
    id: int
    name: str
    category: str
    aliases: list[str]


class FoodDetail(FoodSearchItem):
    description: str
    typical_ingredients: list[str]
    variation_notes: str | None
