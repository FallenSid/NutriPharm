from __future__ import annotations

from collections.abc import Callable

from sqlalchemy import case, func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.domain import (
    ActiveIngredientRecord,
    EvidenceReferenceRecord,
    FoodCategoryId,
    FoodComponentRecord,
    FoodRecord,
    InteractionRule,
    MedicineBrandRecord,
    MedicineRecord,
)
from app.models import (
    ActiveIngredient,
    Food,
    FoodComponentLink,
    Interaction,
    Medicine,
    MedicineBrand,
    MedicineIngredient,
    InteractionSource,
    Source,
)
from app.repositories.base import CatalogRepository

API_TO_UI_CATEGORY: dict[str, FoodCategoryId] = {
    "everyday_meal": "everyday-meals",
    "fruit": "fruits",
    "vegetable": "vegetables",
    "beverage": "beverages",
    "dairy": "dairy",
    "snack": "indian-snacks",
    "regional_dish": "regional-dishes",
}
UI_TO_API_CATEGORY = {ui: api for api, ui in API_TO_UI_CATEGORY.items()}


class PostgresCatalogRepository(CatalogRepository):
    """SQLAlchemy adapter for the historical PostgreSQL catalog schema."""

    data_status = "prototype"

    def __init__(self, session_factory: Callable[[], Session]) -> None:
        self._session_factory = session_factory

    @staticmethod
    def _medicine_options():
        return (
            selectinload(Medicine.brands),
            selectinload(Medicine.ingredient_links).selectinload(MedicineIngredient.ingredient),
        )

    @staticmethod
    def _food_options():
        return selectinload(Food.component_links)

    @staticmethod
    def _medicine_record(medicine: Medicine) -> MedicineRecord:
        ingredients = tuple(
            ActiveIngredientRecord(
                id=link.ingredient.id,
                name=link.ingredient.name,
                aliases=tuple(link.ingredient.aliases or ()),
                drug_class=link.ingredient.drug_class,
                strength=link.strength,
                created_at=link.ingredient.created_at,
                updated_at=link.ingredient.updated_at,
            )
            for link in sorted(medicine.ingredient_links, key=lambda item: item.ingredient.name.casefold())
        )
        brands = tuple(
            MedicineBrandRecord(
                id=brand.id,
                brand_name=brand.brand_name,
                manufacturer=brand.manufacturer,
                country=brand.country,
            )
            for brand in sorted(medicine.brands, key=lambda item: item.brand_name.casefold())
        )
        return MedicineRecord(
            id=medicine.id,
            generic_name=medicine.generic_name,
            active_ingredients=tuple(item.name for item in ingredients),
            drug_class=medicine.drug_class,
            brands=tuple(item.brand_name for item in brands),
            name=medicine.name,
            description=medicine.description,
            aliases=tuple(medicine.aliases or ()),
            ingredient_details=ingredients,
            brand_details=brands,
            is_active=medicine.is_active,
            created_at=medicine.created_at,
            updated_at=medicine.updated_at,
        )

    @staticmethod
    def _food_record(food: Food) -> FoodRecord:
        components = tuple(
            FoodComponentRecord(
                id=link.component.id,
                name=link.component.name,
                component_type=link.component.component_type,
                description=link.component.description,
                status=link.status,
                notes=link.notes,
                source_id=link.source_id,
                source=(
                    PostgresCatalogRepository._evidence_source(
                        link.source, verified=False, note=link.notes
                    )
                    if link.source is not None
                    else None
                ),
                created_at=link.component.created_at,
                updated_at=link.component.updated_at,
            )
            for link in sorted(food.component_links, key=lambda item: item.component.name.casefold())
        )
        category = API_TO_UI_CATEGORY.get(food.category)
        if category is None:
            raise ValueError(f"Unsupported food category in database: {food.category}")
        return FoodRecord(
            id=food.id,
            name=food.name,
            category=category,
            aliases=tuple(food.aliases or ()),
            description=food.description or "",
            typical_ingredients=tuple(food.typical_ingredients or ()),
            variation_notes=food.variation_notes,
            is_active=food.is_active,
            components=components,
            created_at=food.created_at,
            updated_at=food.updated_at,
        )

    @staticmethod
    def _evidence_source(
        source: Source, *, verified: bool, note: str | None = None
    ) -> EvidenceReferenceRecord:
        source_label = source.citation or source.url or source.publisher or source.identifier or ""
        return EvidenceReferenceRecord(
            title=source.title,
            source=source_label,
            verified=(verified and bool(source.title.strip()) and bool(source_label.strip())),
            publisher=source.publisher,
            authors=source.authors,
            publication_year=source.publication_year,
            url=source.url,
            identifier=source.identifier,
            citation=source.citation,
            note=note,
            source_type=source.source_type,
            created_at=source.created_at,
            updated_at=source.updated_at,
        )

    def search_medicines(self, query: str, limit: int) -> list[MedicineRecord]:
        needle = query.strip()
        if not needle:
            return []
        term = needle.casefold()
        contains = f"%{term}%"
        prefix = f"{term}%"
        brand_match = select(MedicineBrand.id).where(
            MedicineBrand.medicine_id == Medicine.id,
            func.lower(MedicineBrand.brand_name).ilike(contains, escape="\\"),
        ).exists()
        brand_prefix = select(MedicineBrand.id).where(
            MedicineBrand.medicine_id == Medicine.id,
            func.lower(MedicineBrand.brand_name).ilike(prefix, escape="\\"),
        ).exists()
        ingredient_match = (
            select(MedicineIngredient.medicine_id)
            .join(ActiveIngredient, ActiveIngredient.id == MedicineIngredient.ingredient_id)
            .where(
                MedicineIngredient.medicine_id == Medicine.id,
                or_(
                    func.lower(ActiveIngredient.name).ilike(contains, escape="\\"),
                    func.lower(func.array_to_string(ActiveIngredient.aliases, " ")).ilike(
                        contains, escape="\\"
                    ),
                ),
            )
            .exists()
        )
        name_match = or_(
            func.lower(Medicine.generic_name).ilike(contains, escape="\\"),
            func.lower(Medicine.name).ilike(contains, escape="\\"),
            func.lower(func.array_to_string(Medicine.aliases, " ")).ilike(
                contains, escape="\\"
            ),
        )
        rank = case(
            (func.lower(Medicine.generic_name).ilike(prefix, escape="\\"), 0),
            (brand_prefix, 1),
            (func.lower(Medicine.name).ilike(prefix, escape="\\"), 2),
            (func.lower(Medicine.generic_name).ilike(contains, escape="\\"), 3),
            (ingredient_match, 4),
            (brand_match, 5),
            else_=6,
        )
        statement = (
            select(Medicine)
            .where(Medicine.is_active.is_(True), or_(name_match, brand_match, ingredient_match))
            .options(*self._medicine_options())
            .order_by(rank, func.lower(Medicine.generic_name), Medicine.id)
            .limit(limit)
        )
        with self._session_factory() as session:
            return [self._medicine_record(item) for item in session.scalars(statement).unique()]

    def get_medicine(self, medicine_id: int) -> MedicineRecord | None:
        statement = (
            select(Medicine)
            .where(Medicine.id == medicine_id, Medicine.is_active.is_(True))
            .options(*self._medicine_options())
        )
        with self._session_factory() as session:
            medicine = session.scalars(statement).unique().one_or_none()
            return self._medicine_record(medicine) if medicine else None

    def search_foods(
        self,
        query: str,
        category: FoodCategoryId | None,
        limit: int,
    ) -> list[FoodRecord]:
        needle = query.strip().casefold()
        conditions = [Food.is_active.is_(True)]
        if needle:
            pattern = f"%{needle}%"
            conditions.append(
                or_(
                    func.lower(Food.name).ilike(pattern, escape="\\"),
                    func.lower(func.array_to_string(Food.aliases, " ")).ilike(
                        pattern, escape="\\"
                    ),
                )
            )
        if category is not None:
            api_category = UI_TO_API_CATEGORY.get(category)
            if api_category is None:
                return []
            conditions.append(Food.category == api_category)
        statement = (
            select(Food)
            .where(*conditions)
            .options(self._food_options())
            .order_by(func.lower(Food.name), Food.id)
            .limit(limit)
        )
        with self._session_factory() as session:
            return [self._food_record(item) for item in session.scalars(statement).unique()]

    def get_food(self, food_id: int) -> FoodRecord | None:
        statement = (
            select(Food)
            .where(Food.id == food_id, Food.is_active.is_(True))
            .options(self._food_options())
        )
        with self._session_factory() as session:
            food = session.scalars(statement).unique().one_or_none()
            return self._food_record(food) if food else None

    def count_foods_by_category(self) -> dict[FoodCategoryId, int]:
        statement = (
            select(Food.category, func.count(Food.id))
            .where(Food.is_active.is_(True))
            .group_by(Food.category)
        )
        counts: dict[FoodCategoryId, int] = {}
        with self._session_factory() as session:
            for api_category, count in session.execute(statement):
                category = API_TO_UI_CATEGORY.get(api_category)
                if category is not None:
                    counts[category] = count
        return counts

    def get_rules(self, medicine_id: int, food_id: int) -> list[InteractionRule]:
        medicine_ingredient_ids = select(MedicineIngredient.ingredient_id).where(
            MedicineIngredient.medicine_id == medicine_id
        )
        food_component_ids = select(FoodComponentLink.component_id).where(
            FoodComponentLink.food_id == food_id
        )
        statement = (
            select(Interaction)
            .where(
                or_(
                    Interaction.medicine_id == medicine_id,
                    Interaction.ingredient_id.in_(medicine_ingredient_ids),
                ),
                or_(Interaction.food_id == food_id, Interaction.component_id.in_(food_component_ids)),
            )
            .options(selectinload(Interaction.sources).selectinload(InteractionSource.source))
            .order_by(Interaction.id)
        )
        with self._session_factory() as session:
            return [self._interaction_rule(item, medicine_id, food_id) for item in session.scalars(statement).unique()]

    @staticmethod
    def _interaction_rule(
        interaction: Interaction, medicine_id: int, food_id: int
    ) -> InteractionRule:
        category_map = {
            "known_interaction": "known-interaction",
            "potential_finding": "potential-finding",
        }
        category = category_map.get(interaction.classification)
        if category is None:
            category = "potential-finding"
            status = "unverified"
        else:
            status = interaction.verification_status

        
        # Map database evidence levels to supported API levels.
        evidence_level_map = {
            "strong": "studies",
            "moderate": "limited",
            "preliminary": "limited",
            "limited": "limited",
        }
        evidence_level = evidence_level_map.get(
            interaction.evidence_level, "none"
        )

        references: list[EvidenceReferenceRecord] = []



        for link in sorted(interaction.sources, key=lambda item: item.source.id):
            references.append(
                PostgresCatalogRepository._evidence_source(
                    link.source,
                    verified=status == "verified",
                    note=link.note,
                )
            )
        precautions = (interaction.precautions,) if interaction.precautions and interaction.precautions.strip() else ()
        return InteractionRule(
            id=str(interaction.id),
            medicine_ids=frozenset({medicine_id}),
            food_ids=frozenset({food_id}),
            category=category,  # type: ignore[arg-type]
            evidence_level=evidence_level,  # type: ignore[arg-type]
            summary=interaction.summary,
            mechanism=interaction.mechanism or "",
            references=tuple(references),
            clinical_significance=interaction.clinical_significance,
            precautions=precautions,
            verification_status=status,  # type: ignore[arg-type]
            reviewer_notes=interaction.reviewer_notes,
            created_at=interaction.created_at,
            updated_at=interaction.updated_at,
        )
