from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.domain import EvidenceReferenceRecord, FoodRecord, InteractionRule, MedicineRecord
from app.main import create_app
from app.repositories.memory import InMemoryCatalogRepository

TEST_MEDICINE = MedicineRecord(
    id=101,
    generic_name="Synthetic medicine alpha",
    active_ingredients=("Synthetic ingredient A",),
    drug_class="Synthetic class",
    brands=("SyntheticBrandA",),
)
TEST_FOOD = FoodRecord(
    id=201,
    name="Synthetic food beta",
    category="fruits",
    aliases=("synthetic beta",),
    description="Synthetic test fixture; not a real food record.",
    typical_ingredients=("Synthetic ingredient B",),
)
VERIFIED_TEST_SOURCE = EvidenceReferenceRecord(
    title="Synthetic test source only",
    source="Test fixture; not scientific evidence",
    verified=True,
)


def make_rule(
    rule_id: str,
    *,
    category: str = "known-interaction",
    status: str = "verified",
    references: tuple[EvidenceReferenceRecord, ...] = (VERIFIED_TEST_SOURCE,),
) -> InteractionRule:
    return InteractionRule(
        id=rule_id,
        medicine_ids=frozenset({TEST_MEDICINE.id}),
        food_ids=frozenset({TEST_FOOD.id}),
        category=category,  # type: ignore[arg-type]
        evidence_level="studies",
        summary="Synthetic test finding; not clinical content.",
        mechanism="Synthetic test mechanism; not clinical content.",
        references=references,
        precautions=("Synthetic test precaution.",),
        verification_status=status,  # type: ignore[arg-type]
    )


@pytest.fixture
def repository() -> InMemoryCatalogRepository:
    return InMemoryCatalogRepository(medicines=(TEST_MEDICINE,), foods=(TEST_FOOD,))


@pytest.fixture
def client(repository: InMemoryCatalogRepository) -> TestClient:
    return TestClient(create_app(repository))
