from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.dataset_importer import (
    ImportValidationError,
    load_and_validate,
    validation_summary,
)


DATASET_FILES = (
    "medicines.json",
    "active_ingredients.json",
    "foods.json",
    "food_components.json",
    "sources.json",
    "medicine_ingredients.json",
    "medicine_brands.json",
    "food_component_links.json",
    "interactions.json",
    "interaction_sources.json",
)


def write_empty_datasets(directory: Path) -> None:
    directory.mkdir(parents=True, exist_ok=True)
    for filename in DATASET_FILES:
        (directory / filename).write_text("[]\n", encoding="utf-8")


def test_reviewed_datasets_validate_and_keep_interactions_unverified() -> None:
    summary = validation_summary()

    assert summary.errors == []
    assert summary.datasets["food_component_links.json"].pending == 400
    assert summary.datasets["interactions.json"].pending == 93
    assert summary.datasets["interaction_sources.json"].pending == 38
    assert summary.datasets["medicine_ingredients.json"].excluded == 1
    datasets, _ = load_and_validate()
    assert {row["verification_status"] for row in datasets["interactions.json"]} == {"unverified"}


def test_empty_arrays_are_valid_and_report_zero_pending(tmp_path: Path) -> None:
    write_empty_datasets(tmp_path)

    summary = validation_summary(tmp_path)

    assert summary.errors == []
    assert all(count.pending == 0 for count in summary.datasets.values())


def test_duplicate_external_key_is_rejected(tmp_path: Path) -> None:
    write_empty_datasets(tmp_path)
    (tmp_path / "medicines.json").write_text(
        json.dumps([
            {"external_key": "M1", "name": "Medicine A", "generic_name": "Medicine A"},
            {"external_key": "M1", "name": "Medicine B", "generic_name": "Medicine B"},
        ]),
        encoding="utf-8",
    )

    with pytest.raises(ImportValidationError, match="duplicate key/pair"):
        load_and_validate(tmp_path)


def test_missing_reference_is_rejected(tmp_path: Path) -> None:
    write_empty_datasets(tmp_path)
    (tmp_path / "medicine_ingredients.json").write_text(
        json.dumps([{"medicine_key": "MISSING_MED", "ingredient_key": "MISSING_ING"}]),
        encoding="utf-8",
    )

    with pytest.raises(ImportValidationError, match="references missing key"):
        load_and_validate(tmp_path)


def test_unresolved_dabigatran_link_is_counted_without_changing_dataset() -> None:
    datasets, counts = load_and_validate()

    assert counts["medicine_ingredients.json"].excluded == 1
    assert any(
        row["medicine_key"] == "MED_DABIGATRAN"
        and row["ingredient_key"] == "ING_DABIGATRAN_ETEXILATE"
        for row in datasets["medicine_ingredients.json"]
    )


def test_malformed_json_is_rejected(tmp_path: Path) -> None:
    write_empty_datasets(tmp_path)
    (tmp_path / "foods.json").write_text("[{oops]", encoding="utf-8")

    with pytest.raises(ImportValidationError, match="could not read valid UTF-8 JSON"):
        load_and_validate(tmp_path)
