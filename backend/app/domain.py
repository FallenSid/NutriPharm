from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from typing import Literal

FoodCategoryId = Literal[
    "everyday-meals",
    "fruits",
    "vegetables",
    "beverages",
    "dairy",
    "indian-snacks",
    "regional-dishes",
]
FindingCategory = Literal["known-interaction", "potential-finding"]
EvidenceLevel = Literal["label", "studies", "limited", "none"]


@dataclass(frozen=True, slots=True)
class ActiveIngredientRecord:
    id: int
    name: str
    aliases: tuple[str, ...] = ()
    drug_class: str | None = None
    strength: str | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None


@dataclass(frozen=True, slots=True)
class MedicineBrandRecord:
    id: int
    brand_name: str
    manufacturer: str | None = None
    country: str | None = None


@dataclass(frozen=True, slots=True)
class MedicineRecord:
    id: int
    generic_name: str
    active_ingredients: tuple[str, ...] = ()
    drug_class: str | None = None
    brands: tuple[str, ...] = ()
    name: str | None = None
    description: str | None = None
    aliases: tuple[str, ...] = ()
    ingredient_details: tuple[ActiveIngredientRecord, ...] = ()
    brand_details: tuple[MedicineBrandRecord, ...] = ()
    is_active: bool = True
    created_at: datetime | None = None
    updated_at: datetime | None = None


@dataclass(frozen=True, slots=True)
class FoodComponentRecord:
    id: int
    name: str
    component_type: str
    description: str | None = None
    status: str | None = None
    notes: str | None = None
    source_id: int | None = None
    source: EvidenceReferenceRecord | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None


@dataclass(frozen=True, slots=True)
class FoodRecord:
    id: int
    name: str
    category: FoodCategoryId
    aliases: tuple[str, ...] = ()
    description: str = ""
    typical_ingredients: tuple[str, ...] = ()
    variation_notes: str | None = None
    relevant_compounds: tuple[str, ...] = ()
    is_active: bool = True
    components: tuple[FoodComponentRecord, ...] = ()
    created_at: datetime | None = None
    updated_at: datetime | None = None


@dataclass(frozen=True, slots=True)
class EvidenceReferenceRecord:
    """A human-reviewed, displayable citation or stable source locator."""

    title: str
    source: str
    verified: bool
    publisher: str | None = None
    authors: str | None = None
    publication_year: int | None = None
    url: str | None = None
    identifier: str | None = None
    citation: str | None = None
    note: str | None = None
    source_type: str | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None


@dataclass(frozen=True, slots=True)
class InteractionRule:
    """A rule applies to each exact medicine-ID × food-ID target pair."""

    id: str
    medicine_ids: frozenset[int]
    food_ids: frozenset[int]
    category: FindingCategory
    evidence_level: EvidenceLevel
    summary: str
    mechanism: str
    references: tuple[EvidenceReferenceRecord, ...] = ()
    clinical_significance: str | None = None
    precautions: tuple[str, ...] = field(default_factory=tuple)
    verification_status: Literal["unverified", "under_review", "verified"] = "unverified"
    reviewer_notes: str | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None
