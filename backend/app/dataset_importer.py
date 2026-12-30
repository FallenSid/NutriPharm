"""Safe, additive importer for the reviewed NutriPharm JSON datasets.

The command line defaults to validation only. Database writes require both
``--apply`` and an exact database-name confirmation. The importer never creates
tables, deletes rows, truncates tables, or updates existing rows.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from collections import Counter
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

from sqlalchemy import and_, select
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session

from app.db.session import make_engine, make_session_factory
from app.models import (
    ActiveIngredient,
    Food,
    FoodComponent,
    FoodComponentLink,
    Interaction,
    InteractionSource,
    Medicine,
    MedicineBrand,
    MedicineIngredient,
    Source,
)

DEFAULT_DATASET_DIR = Path(__file__).resolve().parents[1] / "dataset_reviewed"
DABIGATRAN_PAIR = ("MED_DABIGATRAN", "ING_DABIGATRAN_ETEXILATE")


@dataclass(frozen=True)
class DatasetSpec:
    fields: dict[str, type | tuple[type, ...]]
    required: frozenset[str]
    string_limits: dict[str, int] = field(default_factory=dict)
    enums: dict[str, frozenset[str]] = field(default_factory=dict)


SPECS: dict[str, DatasetSpec] = {
    "medicines.json": DatasetSpec(
        fields={"external_key": str, "name": str, "generic_name": str, "drug_class": str,
                "description": str, "aliases": list, "is_active": bool},
        required=frozenset({"external_key", "name", "generic_name"}),
        string_limits={"name": 200, "generic_name": 200, "drug_class": 200},
    ),
    "active_ingredients.json": DatasetSpec(
        fields={"external_key": str, "name": str, "aliases": list, "drug_class": str},
        required=frozenset({"external_key", "name"}),
        string_limits={"name": 200, "drug_class": 200},
    ),
    "foods.json": DatasetSpec(
        fields={"external_key": str, "name": str, "category": str, "description": str,
                "aliases": list, "typical_ingredients": list, "variation_notes": str, "is_active": bool},
        required=frozenset({"external_key", "name", "category"}),
        string_limits={"name": 200, "category": 30},
        enums={"category": frozenset({"everyday_meal", "fruit", "vegetable", "beverage", "dairy", "snack", "regional_dish"})},
    ),
    "food_components.json": DatasetSpec(
        fields={"external_key": str, "name": str, "component_type": str, "description": str},
        required=frozenset({"external_key", "name", "component_type"}),
        string_limits={"name": 200, "component_type": 30},
    ),
    "sources.json": DatasetSpec(
        fields={"external_key": str, "title": str, "source_type": str, "publisher": str,
                "authors": str, "publication_year": int, "url": str, "identifier": str, "citation": str},
        required=frozenset({"external_key", "title", "source_type"}),
        string_limits={"title": 500, "source_type": 40, "publisher": 255, "url": 1000, "identifier": 255},
    ),
    "medicine_ingredients.json": DatasetSpec(
        fields={"medicine_key": str, "ingredient_key": str, "strength": str},
        required=frozenset({"medicine_key", "ingredient_key"}), string_limits={"strength": 100},
    ),
    "medicine_brands.json": DatasetSpec(
        fields={"medicine_key": str, "brand_name": str, "manufacturer": str, "country": str},
        required=frozenset({"medicine_key", "brand_name"}),
        string_limits={"brand_name": 200, "manufacturer": 200, "country": 2},
    ),
    "food_component_links.json": DatasetSpec(
        fields={"food_key": str, "component_key": str, "status": str, "notes": str, "source_id": int},
        required=frozenset({"food_key", "component_key", "status"}), string_limits={"status": 30},
    ),
    "interactions.json": DatasetSpec(
        fields={"external_key": str, "medicine_key": str, "ingredient_key": str, "food_key": str,
                "component_key": str, "classification": str, "summary": str, "mechanism": str,
                "clinical_significance": str, "precautions": str, "evidence_level": str,
                "verification_status": str, "reviewer_notes": str},
        required=frozenset({"external_key", "classification", "summary", "evidence_level"}),
        string_limits={"classification": 30, "evidence_level": 30, "verification_status": 30},
        enums={
            "classification": frozenset({"known_interaction", "potential_finding"}),
            "evidence_level": frozenset({"strong", "moderate", "limited", "preliminary"}),
            "verification_status": frozenset({"unverified", "under_review", "verified"}),
        },
    ),
    "interaction_sources.json": DatasetSpec(
        fields={"interaction_key": str, "source_key": str, "note": str},
        required=frozenset({"interaction_key", "source_key"}), string_limits={"note": 500},
    ),
}

NULLABLE_FIELDS: dict[str, frozenset[str]] = {
    "medicines.json": frozenset({"drug_class", "description"}),
    "active_ingredients.json": frozenset({"drug_class"}),
    "foods.json": frozenset({"description", "variation_notes"}),
    "food_components.json": frozenset({"description"}),
    "sources.json": frozenset({"publisher", "authors", "publication_year", "url", "identifier", "citation"}),
    "medicine_ingredients.json": frozenset({"strength"}),
    "medicine_brands.json": frozenset({"manufacturer", "country"}),
    "food_component_links.json": frozenset({"notes", "source_id"}),
    "interactions.json": frozenset({"medicine_key", "ingredient_key", "food_key", "component_key",
                                     "mechanism", "clinical_significance", "precautions", "reviewer_notes"}),
    "interaction_sources.json": frozenset({"note"}),
}


class ImportValidationError(ValueError):
    """One or more staging records are invalid or have unresolved references."""


class ImportConflictError(RuntimeError):
    """An existing database row conflicts with a staging row; nothing is updated."""


@dataclass
class DatasetCounts:
    imported: int = 0
    skipped: int = 0
    failed: int = 0
    excluded: int = 0
    pending: int = 0


@dataclass
class ImportSummary:
    mode: str
    datasets: dict[str, DatasetCounts] = field(default_factory=dict)
    errors: list[str] = field(default_factory=list)

    def as_dict(self) -> dict[str, Any]:
        return {"mode": self.mode, "datasets": {k: asdict(v) for k, v in self.datasets.items()}, "errors": self.errors}


def _strict_object(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON object key {key!r}")
        result[key] = value
    return result


def _read_json_array(path: Path, filename: str) -> list[dict[str, Any]]:
    try:
        value = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=_strict_object)
    except (OSError, UnicodeError, json.JSONDecodeError, ValueError) as exc:
        raise ImportValidationError(f"{filename}: could not read valid UTF-8 JSON: {exc}") from exc
    if not isinstance(value, list):
        raise ImportValidationError(f"{filename}: top-level JSON value must be an array")
    if any(not isinstance(row, dict) for row in value):
        raise ImportValidationError(f"{filename}: every array item must be an object")
    return value


def load_and_validate(dataset_dir: Path = DEFAULT_DATASET_DIR) -> tuple[dict[str, list[dict[str, Any]]], dict[str, DatasetCounts]]:
    """Read all ten staging files and validate schema, uniqueness, and references."""
    data = {name: _read_json_array(dataset_dir / name, name) for name in SPECS}
    counts = {name: DatasetCounts() for name in SPECS}
    errors: list[str] = []

    unique_fields = {
        "medicines.json": ("external_key",), "active_ingredients.json": ("external_key",),
        "foods.json": ("external_key",), "food_components.json": ("external_key",),
        "sources.json": ("external_key",), "interactions.json": ("external_key",),
        "medicine_ingredients.json": ("medicine_key", "ingredient_key"),
        "medicine_brands.json": ("medicine_key", "brand_name"),
        "food_component_links.json": ("food_key", "component_key"),
        "interaction_sources.json": ("interaction_key", "source_key"),
    }
    for filename, rows in data.items():
        spec = SPECS[filename]
        seen: set[tuple[Any, ...]] = set()
        for index, row in enumerate(rows, start=1):
            label = row.get("external_key") or row.get("medicine_key") or row.get("interaction_key") or f"row {index}"
            extra = sorted(set(row) - set(spec.fields))
            if extra:
                errors.append(f"{filename} [{label}]: unsupported fields: {', '.join(extra)}")
            for key in spec.required:
                if key not in row or row[key] is None:
                    errors.append(f"{filename} [{label}]: missing required field {key!r}")
            for key, value in row.items():
                if key not in spec.fields:
                    continue
                if value is None:
                    if key not in NULLABLE_FIELDS[filename]:
                        errors.append(f"{filename} [{label}]: {key!r} may not be null")
                    continue
                expected = spec.fields[key]
                valid_type = isinstance(value, expected)
                if expected is int and isinstance(value, bool):
                    valid_type = False
                if not valid_type:
                    errors.append(f"{filename} [{label}]: {key!r} has type {type(value).__name__}; expected {expected}")
                    continue
                if isinstance(value, str):
                    if not value.strip():
                        errors.append(f"{filename} [{label}]: {key!r} must not be blank")
                    limit = spec.string_limits.get(key)
                    if limit is not None and len(value) > limit:
                        errors.append(f"{filename} [{label}]: {key!r} exceeds {limit} characters")
                if isinstance(value, list) and any(not isinstance(item, str) or not item.strip() for item in value):
                    errors.append(f"{filename} [{label}]: {key!r} must contain only nonblank strings")
                allowed = spec.enums.get(key)
                if allowed is not None and value not in allowed:
                    errors.append(f"{filename} [{label}]: invalid {key} value {value!r}")
                if key == "publication_year" and not 1 <= value <= 32767:
                    errors.append(f"{filename} [{label}]: publication_year must be between 1 and 32767")
            unique = tuple(row.get(key) for key in unique_fields[filename])
            if any(value is None for value in unique):
                continue
            if unique in seen:
                errors.append(f"{filename} [{label}]: duplicate key/pair {unique!r}")
            seen.add(unique)

    external = {
        "medicines.json": {r.get("external_key") for r in data["medicines.json"]},
        "active_ingredients.json": {r.get("external_key") for r in data["active_ingredients.json"]},
        "foods.json": {r.get("external_key") for r in data["foods.json"]},
        "food_components.json": {r.get("external_key") for r in data["food_components.json"]},
        "sources.json": {r.get("external_key") for r in data["sources.json"]},
        "interactions.json": {r.get("external_key") for r in data["interactions.json"]},
    }
    references = {
        "medicine_ingredients.json": (("medicine_key", "medicines.json"), ("ingredient_key", "active_ingredients.json")),
        "medicine_brands.json": (("medicine_key", "medicines.json"),),
        "food_component_links.json": (("food_key", "foods.json"), ("component_key", "food_components.json")),
        "interactions.json": (("medicine_key", "medicines.json"), ("ingredient_key", "active_ingredients.json"),
                              ("food_key", "foods.json"), ("component_key", "food_components.json")),
        "interaction_sources.json": (("interaction_key", "interactions.json"), ("source_key", "sources.json")),
    }
    for filename, row_refs in references.items():
        for index, row in enumerate(data[filename], start=1):
            label = row.get("external_key") or row.get("medicine_key") or row.get("interaction_key") or f"row {index}"
            for field_name, target_file in row_refs:
                key = row.get(field_name)
                if key is not None and key not in external[target_file]:
                    errors.append(f"{filename} [{label}]: {field_name} references missing key {key!r}")
            if filename == "interactions.json":
                if not (row.get("medicine_key") or row.get("ingredient_key")):
                    errors.append(f"{filename} [{label}]: medicine_key or ingredient_key is required")
                if not (row.get("food_key") or row.get("component_key")):
                    errors.append(f"{filename} [{label}]: food_key or component_key is required")

    # Explicitly exclude this unresolved relationship without changing the JSON file.
    for row in data["medicine_ingredients.json"]:
        if (row.get("medicine_key"), row.get("ingredient_key")) == DABIGATRAN_PAIR:
            counts["medicine_ingredients.json"].excluded += 1

    if errors:
        raise ImportValidationError("Dataset validation failed:\n- " + "\n- ".join(errors))
    return data, counts


def _model_values(filename: str, row: dict[str, Any], resolved: dict[str, int] | None = None) -> dict[str, Any]:
    resolved = resolved or {}
    mappings: dict[str, dict[str, str]] = {
        "medicines.json": {k: k for k in ("name", "generic_name", "drug_class", "description", "aliases", "is_active")},
        "active_ingredients.json": {k: k for k in ("name", "aliases", "drug_class")},
        "foods.json": {k: k for k in ("name", "category", "description", "aliases", "typical_ingredients", "variation_notes", "is_active")},
        "food_components.json": {k: k for k in ("name", "component_type", "description")},
        "sources.json": {k: k for k in ("title", "source_type", "publisher", "authors", "publication_year", "url", "identifier", "citation")},
        "medicine_ingredients.json": {"medicine_id": "medicine_id", "ingredient_id": "ingredient_id", "strength": "strength"},
        "medicine_brands.json": {"medicine_id": "medicine_id", "brand_name": "brand_name", "manufacturer": "manufacturer", "country": "country"},
        "food_component_links.json": {"food_id": "food_id", "component_id": "component_id", "status": "status", "notes": "notes", "source_id": "source_id"},
        "interactions.json": {k: k for k in ("medicine_id", "ingredient_id", "food_id", "component_id", "classification", "summary", "mechanism", "clinical_significance", "precautions", "evidence_level", "verification_status", "reviewer_notes")},
        "interaction_sources.json": {"interaction_id": "interaction_id", "source_id": "source_id", "note": "note"},
    }
    key_maps = {
        "medicine_ingredients.json": {"medicine_id": "medicine_key", "ingredient_id": "ingredient_key"},
        "medicine_brands.json": {"medicine_id": "medicine_key"},
        "food_component_links.json": {"food_id": "food_key", "component_id": "component_key"},
        "interactions.json": {"medicine_id": "medicine_key", "ingredient_id": "ingredient_key", "food_id": "food_key", "component_id": "component_key"},
        "interaction_sources.json": {"interaction_id": "interaction_key", "source_id": "source_key"},
    }
    values: dict[str, Any] = {}
    for model_key in mappings[filename]:
        if model_key in key_maps.get(filename, {}):
            staging_key = key_maps[filename][model_key]
            values[model_key] = resolved.get(staging_key) if row.get(staging_key) is not None else None
        else:
            values[model_key] = row.get(model_key)
    defaults = {
        "medicines.json": {"aliases": [], "is_active": True},
        "active_ingredients.json": {"aliases": []},
        "foods.json": {"aliases": [], "typical_ingredients": [], "is_active": True},
        "interactions.json": {"verification_status": "unverified"},
    }
    for key, default in defaults.get(filename, {}).items():
        if values[key] is None:
            values[key] = default
    return values


def _same_values(obj: Any, values: dict[str, Any]) -> bool:
    return all((list(getattr(obj, key) or []) if isinstance(values[key], list) else getattr(obj, key)) == values[key]
               for key in values)


def _find_or_add(session: Session, model: type, identity: dict[str, Any], values: dict[str, Any],
                 filename: str, label: str) -> tuple[Any, bool]:
    statement = select(model).where(*(getattr(model, key) == value for key, value in identity.items()))
    existing = list(session.scalars(statement))
    if len(existing) > 1:
        raise ImportConflictError(f"{filename} [{label}]: multiple database rows match identity {identity!r}")
    if existing:
        if not _same_values(existing[0], values):
            raise ImportConflictError(f"{filename} [{label}]: matching database row has different values; refusing to overwrite it")
        return existing[0], False
    obj = model(**values)
    session.add(obj)
    session.flush()
    return obj, True


def _insert_pair(session: Session, model: type, identity: dict[str, Any], values: dict[str, Any],
                 filename: str, label: str) -> tuple[Any, bool]:
    statement = select(model).where(*(getattr(model, key) == value if value is not None else getattr(model, key).is_(None)
                                      for key, value in identity.items()))
    existing = list(session.scalars(statement))
    if len(existing) > 1:
        raise ImportConflictError(f"{filename} [{label}]: multiple database rows match relationship key")
    if existing:
        if not _same_values(existing[0], values):
            raise ImportConflictError(f"{filename} [{label}]: relationship exists with different values; refusing to overwrite it")
        return existing[0], False
    obj = model(**values)
    session.add(obj)
    session.flush()
    return obj, True


def import_datasets(session_factory: Any, dataset_dir: Path = DEFAULT_DATASET_DIR) -> ImportSummary:
    """Import all validated data in one transaction; an error rolls back the whole run."""
    summary = ImportSummary(mode="apply")
    try:
        data, summary.datasets = load_and_validate(dataset_dir)
    except ImportValidationError as exc:
        summary.datasets = {name: DatasetCounts() for name in SPECS}
        failed_file = next((name for name in SPECS if name in str(exc)), "medicines.json")
        summary.datasets[failed_file].failed = 1
        summary.errors.append(str(exc))
        return summary

    for counts in summary.datasets.values():
        counts.skipped = counts.excluded

    model_by_file = {
        "medicines.json": (Medicine, {"name": "name", "generic_name": "generic_name"}),
        "active_ingredients.json": (ActiveIngredient, {"name": "name"}),
        "foods.json": (Food, {"name": "name", "category": "category"}),
        "food_components.json": (FoodComponent, {"name": "name"}),
        "sources.json": (Source, {"title": "title", "source_type": "source_type", "identifier": "identifier"}),
    }
    current_dataset = "_transaction"
    try:
        with session_factory() as session:
            with session.begin():
                ids: dict[str, dict[str, int]] = {key: {} for key in (
                    "medicine_key", "ingredient_key", "food_key", "component_key", "source_key", "interaction_key")}
                for filename, (model, identity_fields) in model_by_file.items():
                    current_dataset = filename
                    for row in data[filename]:
                        values = _model_values(filename, row)
                        identity = {key: values[value_key] for key, value_key in identity_fields.items()}
                        obj, created = _find_or_add(session, model, identity, values, filename, row["external_key"])
                        ids[{
                            "medicines.json": "medicine_key", "active_ingredients.json": "ingredient_key",
                            "foods.json": "food_key", "food_components.json": "component_key", "sources.json": "source_key",
                        }[filename]][row["external_key"]] = obj.id
                        counts = summary.datasets[filename]
                        counts.imported += int(created)
                        counts.skipped += int(not created)

                relation_specs = (
                    ("medicine_ingredients.json", MedicineIngredient, ("medicine_key", "ingredient_key"),
                     {"medicine_id": "medicine_key", "ingredient_id": "ingredient_key"}),
                    ("medicine_brands.json", MedicineBrand, ("medicine_key", "brand_name"),
                     {"medicine_id": "medicine_key", "brand_name": "brand_name"}),
                    ("food_component_links.json", FoodComponentLink, ("food_key", "component_key"),
                     {"food_id": "food_key", "component_id": "component_key"}),
                )
                for filename, model, key_fields, id_fields in relation_specs:
                    current_dataset = filename
                    for row in data[filename]:
                        if filename == "medicine_ingredients.json" and (row["medicine_key"], row["ingredient_key"]) == DABIGATRAN_PAIR:
                            continue
                        # Natural-key fields such as brand_name participate in
                        # duplicate detection but are not external-key lookups.
                        resolved = {key: ids[key][row[key]] for key in key_fields if key in ids}
                        values = _model_values(filename, row, resolved)
                        if filename == "food_component_links.json" and values["source_id"] is not None:
                            if session.get(Source, values["source_id"]) is None:
                                raise ImportValidationError(f"{filename} [{row['food_key']}]: source_id {values['source_id']} does not exist in the target database")
                        identity = {model_key: values[model_key] for model_key in id_fields}
                        obj, created = _insert_pair(session, model, identity, values, filename, str(row[key_fields[0]]))
                        counts = summary.datasets[filename]
                        counts.imported += int(created)
                        counts.skipped += int(not created)

                current_dataset = "interactions.json"
                for row in data["interactions.json"]:
                    resolved = {key: ids[key][row[key]] for key in ("medicine_key", "ingredient_key", "food_key", "component_key") if row.get(key) is not None}
                    values = _model_values("interactions.json", row, resolved)
                    identity = {key: values[key] for key in ("medicine_id", "ingredient_id", "food_id", "component_id")}
                    statement = select(Interaction).where(*(
                        getattr(Interaction, key) == value if value is not None else getattr(Interaction, key).is_(None)
                        for key, value in identity.items()
                    ))
                    candidates = list(session.scalars(statement))
                    exact = [candidate for candidate in candidates if _same_values(candidate, values)]
                    if len(exact) > 1:
                        raise ImportConflictError(
                            f"interactions.json [{row['external_key']}]: multiple exact database rows; refusing ambiguous import"
                        )
                    if exact:
                        obj, created = exact[0], False
                    else:
                        obj = Interaction(**values)
                        session.add(obj)
                        session.flush()
                    ids["interaction_key"][row["external_key"]] = obj.id
                    counts = summary.datasets["interactions.json"]
                    counts.imported += int(created)
                    counts.skipped += int(not created)

                current_dataset = "interaction_sources.json"
                for row in data["interaction_sources.json"]:
                    resolved = {"interaction_key": ids["interaction_key"][row["interaction_key"]],
                                "source_key": ids["source_key"][row["source_key"]]}
                    values = _model_values("interaction_sources.json", row, resolved)
                    identity = {"interaction_id": values["interaction_id"], "source_id": values["source_id"]}
                    obj, created = _insert_pair(session, InteractionSource, identity, values,
                                                "interaction_sources.json", row["interaction_key"])
                    counts = summary.datasets["interaction_sources.json"]
                    counts.imported += int(created)
                    counts.skipped += int(not created)
    except Exception as exc:
        # A single transaction covers every dataset, so no inserted row survives.
        for counts in summary.datasets.values():
            counts.imported = 0
        dataset_name = getattr(exc, "dataset_name", current_dataset)
        summary.datasets[dataset_name if dataset_name in summary.datasets else "interactions.json"].failed += 1
        summary.errors.append(str(exc))
    return summary


def validation_summary(dataset_dir: Path = DEFAULT_DATASET_DIR) -> ImportSummary:
    summary = ImportSummary(mode="validation_only")
    try:
        data, summary.datasets = load_and_validate(dataset_dir)
        for filename, rows in data.items():
            if filename == "medicine_ingredients.json":
                summary.datasets[filename].skipped = summary.datasets[filename].excluded
            summary.datasets[filename].pending = len(rows) - summary.datasets[filename].excluded
    except ImportValidationError as exc:
        summary.datasets = {name: DatasetCounts() for name in SPECS}
        failed_file = next((name for name in SPECS if name in str(exc)), "medicines.json")
        summary.datasets[failed_file].failed = 1
        summary.errors.append(str(exc))
    return summary


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Validate or additively import NutriPharm reviewed JSON datasets.")
    parser.add_argument("--dataset-dir", type=Path, default=DEFAULT_DATASET_DIR)
    parser.add_argument("--apply", action="store_true", help="perform database writes; omitted means validation only")
    parser.add_argument("--confirm-database", help="required exact database-name confirmation when --apply is used")
    args = parser.parse_args(argv)

    if not args.apply:
        summary = validation_summary(args.dataset_dir)
        print(json.dumps(summary.as_dict(), indent=2))
        return 1 if summary.errors else 0

    database_url = os.getenv("DATABASE_URL", "").strip()
    if not database_url:
        parser.error("--apply requires DATABASE_URL; no connection was attempted")
    try:
        parsed = make_url(database_url)
    except Exception as exc:
        parser.error(f"DATABASE_URL is invalid: {exc}")
    database_name = parsed.database or ""
    if not database_name or args.confirm_database != database_name:
        parser.error("--apply requires --confirm-database to exactly match the database name in DATABASE_URL")

    summary = import_datasets(make_session_factory(make_engine(database_url)), args.dataset_dir)
    print(json.dumps(summary.as_dict(), indent=2))
    return 1 if summary.errors else 0


if __name__ == "__main__":
    sys.exit(main())
