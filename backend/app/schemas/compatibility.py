from __future__ import annotations

from typing import Literal

from pydantic import ConfigDict, Field, StrictStr, field_validator

from app.schemas.common import ApiModel

FindingCategory = Literal["known-interaction", "potential-finding", "insufficient-data"]
EvidenceLevel = Literal["label", "studies", "limited", "none"]
DataStatus = Literal["demonstration", "verified"]


class CompatibilityCheckRequest(ApiModel):
    model_config = ConfigDict(extra="forbid")

    medicineIds: list[StrictStr] = Field(min_length=1, max_length=10)
    foodIds: list[StrictStr] = Field(min_length=1, max_length=20)

    @field_validator("medicineIds", "foodIds")
    @classmethod
    def validate_identifiers(cls, identifiers: list[str]) -> list[str]:
        normalized: list[str] = []
        for identifier in identifiers:
            value = identifier.strip()
            if not value.isdecimal() or int(value) < 1:
                raise ValueError("identifiers must be positive integer strings")
            normalized.append(str(int(value)))
        if len(set(normalized)) != len(normalized):
            raise ValueError("identifiers must not contain duplicates")
        return normalized

    @property
    def medicine_ids(self) -> list[str]:
        return self.medicineIds

    @property
    def food_ids(self) -> list[str]:
        return self.foodIds


class CompatibilityMedicine(ApiModel):
    id: str
    generic_name: str = Field(serialization_alias="genericName")
    active_ingredients: list[str] = Field(serialization_alias="activeIngredients")
    drug_class: str | None = Field(default=None, serialization_alias="drugClass")
    brands: list[str]


class FoodImage(ApiModel):
    emoji: str
    url: str | None = None


class CompatibilityFood(ApiModel):
    id: str
    name: str
    category: str
    aliases: list[str]
    description: str
    typical_ingredients: list[str] | None = Field(default=None, serialization_alias="typicalIngredients")
    variations: list[str] | None = None
    relevant_compounds: list[str] | None = Field(default=None, serialization_alias="relevantCompounds")
    image: FoodImage


class EvidenceReference(ApiModel):
    title: str
    source: str
    verified: bool


class PairResult(ApiModel):
    id: str
    medicine: CompatibilityMedicine
    food: CompatibilityFood
    category: FindingCategory
    evidence_level: EvidenceLevel = Field(serialization_alias="evidenceLevel")
    summary: str
    explanation: str
    clinical_significance: str | None = Field(default=None, serialization_alias="clinicalSignificance")
    precautions: list[str]
    references: list[EvidenceReference]
    data_status: DataStatus = Field(serialization_alias="dataStatus")


class CompatibilitySummary(ApiModel):
    known: int = Field(ge=0)
    potential: int = Field(ge=0)
    insufficient: int = Field(ge=0)


class CompatibilityCheckResponse(ApiModel):
    medicines: list[CompatibilityMedicine]
    foods: list[CompatibilityFood]
    total_combinations: int = Field(ge=0, serialization_alias="totalCombinations")
    summary: CompatibilitySummary
    results: list[PairResult]
    data_status: DataStatus = Field(serialization_alias="dataStatus")
    generated_at: str = Field(serialization_alias="generatedAt")
