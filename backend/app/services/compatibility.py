from __future__ import annotations

from datetime import UTC, datetime

from app.core.errors import ApiError
from app.domain import FoodRecord, InteractionRule, MedicineRecord
from app.repositories.base import CatalogRepository
from app.schemas.compatibility import (
    CompatibilityCheckRequest,
    CompatibilityCheckResponse,
    CompatibilityFood,
    CompatibilityMedicine,
    CompatibilitySummary,
    EvidenceReference,
    FoodImage,
    PairResult,
)

UNKNOWN_SUMMARY = "No reviewed evidence is available for this combination. This is not evidence that it is safe."
UNKNOWN_EXPLANATION = (
    "No applicable, adequately verified interaction record was found for this medicine and food. "
    "This does not establish that the combination is safe."
)
UNKNOWN_PRECAUTIONS = [
    "Ask a pharmacist or doctor if you are unsure about this combination.",
    "Read the patient information leaflet for your medicine for any food advice.",
]


def rule_has_verified_evidence(rule: InteractionRule) -> bool:
    return (
        rule.verification_status == "verified"
        and rule.evidence_level != "none"
        and bool(rule.summary.strip())
        and bool(rule.mechanism.strip())
        and bool(rule.references)
        and all(reference.verified and reference.title.strip() and reference.source.strip() for reference in rule.references)
    )


class CompatibilityService:
    def __init__(self, repository: CatalogRepository) -> None:
        self.repository = repository

    def check(self, request: CompatibilityCheckRequest) -> CompatibilityCheckResponse:
        medicine_ids = [int(identifier) for identifier in request.medicine_ids]
        food_ids = [int(identifier) for identifier in request.food_ids]
        medicines = [self.repository.get_medicine(medicine_id) for medicine_id in medicine_ids]
        foods = [self.repository.get_food(food_id) for food_id in food_ids]
        missing_medicines = [medicine_id for medicine_id, item in zip(medicine_ids, medicines) if item is None]
        missing_foods = [food_id for food_id, item in zip(food_ids, foods) if item is None]
        if missing_medicines or missing_foods:
            missing = [f"medicine:{value}" for value in missing_medicines] + [f"food:{value}" for value in missing_foods]
            raise ApiError(404, "catalog_item_not_found", f"Unknown catalog identifiers: {', '.join(missing)}.")

        results: list[PairResult] = []
        known_count = 0
        potential_count = 0
        insufficient = 0
        for medicine in medicines:
            assert medicine is not None
            for food in foods:
                assert food is not None
                applicable = self.repository.get_rules(medicine.id, food.id)
                verified_rules = [rule for rule in applicable if rule_has_verified_evidence(rule)]
                if not verified_rules:
                    insufficient += 1
                    results.append(self._unknown_result(medicine, food))
                    continue
                for rule in verified_rules:
                    result = self._rule_result(medicine, food, rule)
                    if rule.category == "known-interaction":
                        known_count += 1
                    else:
                        potential_count += 1
                    results.append(result)
        return CompatibilityCheckResponse(
            medicines=[self._medicine_response(medicine) for medicine in medicines if medicine is not None],
            foods=[self._food_response(food) for food in foods if food is not None],
            total_combinations=len(medicines) * len(foods),
            summary=CompatibilitySummary(known=known_count, potential=potential_count, insufficient=insufficient),
            results=results,
            data_status=self.repository.data_status,  # type: ignore[arg-type]
            generated_at=datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        )

    @staticmethod
    def _medicine_response(medicine: MedicineRecord) -> CompatibilityMedicine:
        return CompatibilityMedicine(
            id=str(medicine.id),
            generic_name=medicine.generic_name,
            active_ingredients=list(medicine.active_ingredients),
            drug_class=medicine.drug_class,
            brands=list(medicine.brands),
        )

    @staticmethod
    def _food_response(food: FoodRecord) -> CompatibilityFood:
        return CompatibilityFood(
            id=str(food.id),
            name=food.name,
            category=food.category,
            aliases=list(food.aliases),
            description=food.description,
            typical_ingredients=list(food.typical_ingredients) or None,
            variations=[food.variation_notes] if food.variation_notes else None,
            relevant_compounds=list(food.relevant_compounds) or None,
            image=FoodImage(emoji="🍽️"),
        )

    def _rule_result(self, medicine: MedicineRecord, food: FoodRecord, rule: InteractionRule) -> PairResult:
        return PairResult(
            id=f"{medicine.id}__{food.id}__{rule.id}",
            medicine=self._medicine_response(medicine),
            food=self._food_response(food),
            category=rule.category,
            evidence_level=rule.evidence_level,
            summary=rule.summary,
            explanation=rule.mechanism,
            clinical_significance=rule.clinical_significance,
            precautions=list(rule.precautions),
            references=[EvidenceReference(title=source.title, source=source.source, verified=True) for source in rule.references],
            data_status="verified",
        )

    def _unknown_result(self, medicine: MedicineRecord, food: FoodRecord) -> PairResult:
        return PairResult(
            id=f"{medicine.id}__{food.id}__insufficient",
            medicine=self._medicine_response(medicine),
            food=self._food_response(food),
            category="insufficient-data",
            evidence_level="none",
            summary=UNKNOWN_SUMMARY,
            explanation=UNKNOWN_EXPLANATION,
            precautions=list(UNKNOWN_PRECAUTIONS),
            references=[],
            data_status="demonstration",
        )
