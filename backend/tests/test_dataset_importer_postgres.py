from __future__ import annotations

import json
import os
from pathlib import Path
from uuid import uuid4

import pytest
from sqlalchemy import func, select
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

from app.dataset_importer import import_datasets
from app.db.session import make_engine
from app.models import ActiveIngredient, Medicine


TEST_DATABASE_URL = os.getenv("NUTRIPHARM_TEST_DATABASE_URL")
pytestmark = pytest.mark.skipif(
    not TEST_DATABASE_URL,
    reason="disposable PostgreSQL URL not configured",
)


def _write_fixture(directory: Path, suffix: str, *, conflict: bool = False) -> tuple[str, str]:
    directory.mkdir(parents=True, exist_ok=True)
    medicine_key = f"TEST_MED_{suffix}"
    ingredient_key = f"TEST_ING_{suffix}"
    food_key = f"TEST_FOOD_{suffix}"
    component_key = f"TEST_COMPONENT_{suffix}"
    source_key = f"TEST_SOURCE_{suffix}"
    interaction_key = f"TEST_INTERACTION_{suffix}"
    ingredient_name = f"Importer test ingredient {suffix}"
    if conflict:
        ingredient_name = "Importer rollback conflict ingredient"
    data = {
        "medicines.json": [{"external_key": medicine_key, "name": f"Importer test medicine {suffix}",
                            "generic_name": f"Importer test generic {suffix}", "aliases": [], "is_active": True}],
        "active_ingredients.json": [{"external_key": ingredient_key, "name": ingredient_name,
                                      "aliases": ["staging alias"] if conflict else [], "drug_class": None}],
        "foods.json": [{"external_key": food_key, "name": f"Importer test food {suffix}", "category": "fruit",
                        "aliases": [], "typical_ingredients": [], "is_active": True}],
        "food_components.json": [{"external_key": component_key, "name": f"Importer test component {suffix}",
                                   "component_type": "test", "description": None}],
        "sources.json": [{"external_key": source_key, "title": f"Importer test source {suffix}",
                          "source_type": "test", "identifier": f"TEST-{suffix}"}],
        "medicine_ingredients.json": [{"medicine_key": medicine_key, "ingredient_key": ingredient_key, "strength": None}],
        "medicine_brands.json": [{"medicine_key": medicine_key, "brand_name": f"ImporterBrand{suffix}"}],
        "food_component_links.json": [{"food_key": food_key, "component_key": component_key,
                                        "status": "contains", "notes": None, "source_id": None}],
        "interactions.json": [{"external_key": interaction_key, "medicine_key": medicine_key,
                               "ingredient_key": ingredient_key, "food_key": food_key, "component_key": component_key,
                               "classification": "potential_finding", "summary": "Synthetic test row.",
                               "evidence_level": "preliminary", "verification_status": "unverified"}],
        "interaction_sources.json": [{"interaction_key": interaction_key, "source_key": source_key}],
    }
    for filename, rows in data.items():
        (directory / filename).write_text(json.dumps(rows), encoding="utf-8")
    return medicine_key, ingredient_name


def _safe_connection():
    assert TEST_DATABASE_URL is not None
    parsed = make_url(TEST_DATABASE_URL)
    assert (parsed.database or "").startswith("nutripharm_test_"), (
        "Integration tests require a disposable database named nutripharm_test_*"
    )
    engine = make_engine(TEST_DATABASE_URL)
    connection = engine.connect()
    transaction = connection.begin()
    return engine, connection, transaction


def test_parent_and_relationship_imports_are_idempotent(tmp_path: Path) -> None:
    engine, connection, transaction = _safe_connection()
    try:
        factory = sessionmaker(bind=connection, expire_on_commit=False)
        folder = tmp_path / "datasets"
        _write_fixture(folder, uuid4().hex[:10])

        first = import_datasets(factory, folder)
        second = import_datasets(factory, folder)

        assert first.errors == []
        assert sum(c.imported for c in first.datasets.values()) == 10
        assert second.errors == []
        assert sum(c.imported for c in second.datasets.values()) == 0
        assert sum(c.skipped for c in second.datasets.values()) == 10
    finally:
        transaction.rollback()
        connection.close()
        engine.dispose()


def test_conflict_rolls_back_parent_inserts(tmp_path: Path) -> None:
    engine, connection, transaction = _safe_connection()
    try:
        factory = sessionmaker(bind=connection, expire_on_commit=False)
        suffix = uuid4().hex[:10]
        folder = tmp_path / "conflicting"
        medicine_key, ingredient_name = _write_fixture(folder, suffix, conflict=True)
        with factory.begin() as session:
            session.add(ActiveIngredient(name=ingredient_name, aliases=[], drug_class=None))

        result = import_datasets(factory, folder)

        assert result.errors
        assert sum(c.imported for c in result.datasets.values()) == 0
        with factory() as session:
            medicine_name = f"Importer test medicine {suffix}"
            assert session.scalar(select(func.count()).select_from(Medicine).where(Medicine.name == medicine_name)) == 0
    finally:
        transaction.rollback()
        connection.close()
        engine.dispose()
