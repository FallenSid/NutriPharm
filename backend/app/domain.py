from __future__ import annotations

from dataclasses import dataclass, field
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
class MedicineRecord:
    id: int
    generic_name: str
    active_ingredients: tuple[str, ...] = ()
    drug_class: str | None = None
    brands: tuple[str, ...] = ()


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


@dataclass(frozen=True, slots=True)
class EvidenceReferenceRecord:
    """A human-reviewed, displayable citation or stable source locator."""

    title: str
    source: str
    verified: bool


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
