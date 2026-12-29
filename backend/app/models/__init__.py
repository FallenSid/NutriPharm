from __future__ import annotations

from datetime import datetime
from sqlalchemy import (
    ARRAY,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    PrimaryKeyConstraint,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class Medicine(TimestampMixin, Base):
    __tablename__ = "medicines"
    __table_args__ = (PrimaryKeyConstraint("id", name="pk_medicines"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, name="id")
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    generic_name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    drug_class: Mapped[str | None] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text)
    aliases: Mapped[list[str]] = mapped_column(
        ARRAY(String()), nullable=False, server_default="{}"
    )
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="true")

    brands: Mapped[list[MedicineBrand]] = relationship(back_populates="medicine")
    ingredient_links: Mapped[list[MedicineIngredient]] = relationship(back_populates="medicine")


class ActiveIngredient(TimestampMixin, Base):
    __tablename__ = "active_ingredients"
    __table_args__ = (
        PrimaryKeyConstraint("id", name="pk_active_ingredients"),
        UniqueConstraint("name", name="uq_active_ingredients_name"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    aliases: Mapped[list[str]] = mapped_column(
        ARRAY(String()), nullable=False, server_default="{}"
    )
    drug_class: Mapped[str | None] = mapped_column(String(200))

    medicine_links: Mapped[list[MedicineIngredient]] = relationship(back_populates="ingredient")


class MedicineIngredient(Base):
    __tablename__ = "medicine_ingredients"
    __table_args__ = (PrimaryKeyConstraint("medicine_id", "ingredient_id", name="pk_medicine_ingredients"),)

    medicine_id: Mapped[int] = mapped_column(
        ForeignKey("medicines.id", name="fk_medicine_ingredients_medicine_id_medicines", ondelete="CASCADE"), primary_key=True
    )
    ingredient_id: Mapped[int] = mapped_column(
        ForeignKey("active_ingredients.id", name="fk_medicine_ingredients_ingredient_id_active_ingredients", ondelete="CASCADE"), primary_key=True
    )
    strength: Mapped[str | None] = mapped_column(String(100))

    medicine: Mapped[Medicine] = relationship(back_populates="ingredient_links")
    ingredient: Mapped[ActiveIngredient] = relationship(back_populates="medicine_links")


class MedicineBrand(Base):
    __tablename__ = "medicine_brands"
    __table_args__ = (
        PrimaryKeyConstraint("id", name="pk_medicine_brands"),
        UniqueConstraint("medicine_id", "brand_name", name="uq_medicine_brands_medicine_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    medicine_id: Mapped[int] = mapped_column(
        ForeignKey("medicines.id", name="fk_medicine_brands_medicine_id_medicines", ondelete="CASCADE"), nullable=False, index=True
    )
    brand_name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    manufacturer: Mapped[str | None] = mapped_column(String(200))
    country: Mapped[str | None] = mapped_column(String(2))

    medicine: Mapped[Medicine] = relationship(back_populates="brands")


class Food(TimestampMixin, Base):
    __tablename__ = "foods"
    __table_args__ = (PrimaryKeyConstraint("id", name="pk_foods"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(30), nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    aliases: Mapped[list[str]] = mapped_column(
        ARRAY(String()), nullable=False, server_default="{}"
    )
    typical_ingredients: Mapped[list[str]] = mapped_column(
        ARRAY(String()), nullable=False, server_default="{}"
    )
    variation_notes: Mapped[str | None] = mapped_column(Text)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="true")

    component_links: Mapped[list[FoodComponentLink]] = relationship(back_populates="food")


class FoodComponent(TimestampMixin, Base):
    __tablename__ = "food_components"
    __table_args__ = (
        PrimaryKeyConstraint("id", name="pk_food_components"),
        UniqueConstraint("name", name="uq_food_components_name"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    component_type: Mapped[str] = mapped_column(String(30), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)

    food_links: Mapped[list[FoodComponentLink]] = relationship(back_populates="component")


class Source(TimestampMixin, Base):
    __tablename__ = "sources"
    __table_args__ = (PrimaryKeyConstraint("id", name="pk_sources"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    source_type: Mapped[str] = mapped_column(String(40), nullable=False)
    publisher: Mapped[str | None] = mapped_column(String(255))
    authors: Mapped[str | None] = mapped_column(Text)
    publication_year: Mapped[int | None] = mapped_column(SmallInteger)
    url: Mapped[str | None] = mapped_column(String(1000))
    identifier: Mapped[str | None] = mapped_column(String(255))
    citation: Mapped[str | None] = mapped_column(Text)

    food_component_links: Mapped[list[FoodComponentLink]] = relationship(back_populates="source")
    interaction_links: Mapped[list[InteractionSource]] = relationship(back_populates="source")


class FoodComponentLink(Base):
    __tablename__ = "food_component_links"
    __table_args__ = (PrimaryKeyConstraint("food_id", "component_id", name="pk_food_component_links"),)

    food_id: Mapped[int] = mapped_column(
        ForeignKey("foods.id", name="fk_food_component_links_food_id_foods", ondelete="CASCADE"), primary_key=True
    )
    component_id: Mapped[int] = mapped_column(
        ForeignKey("food_components.id", name="fk_food_component_links_component_id_food_components", ondelete="CASCADE"), primary_key=True
    )
    status: Mapped[str] = mapped_column(String(30), nullable=False)
    notes: Mapped[str | None] = mapped_column(Text)
    source_id: Mapped[int | None] = mapped_column(
        ForeignKey("sources.id", name="fk_food_component_links_source_id_sources", ondelete="SET NULL")
    )

    food: Mapped[Food] = relationship(back_populates="component_links")
    component: Mapped[FoodComponent] = relationship(back_populates="food_links")
    source: Mapped[Source | None] = relationship(back_populates="food_component_links")


class Interaction(TimestampMixin, Base):
    __tablename__ = "interactions"
    __table_args__ = (
        CheckConstraint(
            "medicine_id IS NOT NULL OR ingredient_id IS NOT NULL",
            name="ck_interactions_drug_side_present",
        ),
        CheckConstraint(
            "food_id IS NOT NULL OR component_id IS NOT NULL",
            name="ck_interactions_food_side_present",
        ),
        CheckConstraint(
            "classification IN ('known_interaction', 'potential_finding', 'insufficient_data')",
            name="ck_interactions_interaction_classification",
        ),
        CheckConstraint(
            "classification IN ('known_interaction', 'potential_finding')",
            name="ck_interactions_storable_classification",
        ),
        CheckConstraint(
            "evidence_level IN ('strong', 'moderate', 'limited', 'preliminary')",
            name="ck_interactions_evidence_level",
        ),
        CheckConstraint(
            "verification_status IN ('unverified', 'under_review', 'verified')",
            name="ck_interactions_verification_status",
        ),
        PrimaryKeyConstraint("id", name="pk_interactions"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    medicine_id: Mapped[int | None] = mapped_column(
        ForeignKey("medicines.id", name="fk_interactions_medicine_id_medicines", ondelete="CASCADE"), index=True
    )
    ingredient_id: Mapped[int | None] = mapped_column(
        ForeignKey("active_ingredients.id", name="fk_interactions_ingredient_id_active_ingredients", ondelete="CASCADE"), index=True
    )
    food_id: Mapped[int | None] = mapped_column(
        ForeignKey("foods.id", name="fk_interactions_food_id_foods", ondelete="CASCADE"), index=True
    )
    component_id: Mapped[int | None] = mapped_column(
        ForeignKey("food_components.id", name="fk_interactions_component_id_food_components", ondelete="CASCADE"), index=True
    )
    classification: Mapped[str] = mapped_column(String(30), nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    mechanism: Mapped[str | None] = mapped_column(Text)
    clinical_significance: Mapped[str | None] = mapped_column(Text)
    precautions: Mapped[str | None] = mapped_column(Text)
    evidence_level: Mapped[str] = mapped_column(String(30), nullable=False)
    verification_status: Mapped[str] = mapped_column(
        String(30), nullable=False, server_default="unverified"
    )
    reviewer_notes: Mapped[str | None] = mapped_column(Text)

    sources: Mapped[list[InteractionSource]] = relationship(back_populates="interaction")


class InteractionSource(Base):
    __tablename__ = "interaction_sources"
    __table_args__ = (PrimaryKeyConstraint("interaction_id", "source_id", name="pk_interaction_sources"),)

    interaction_id: Mapped[int] = mapped_column(
        ForeignKey("interactions.id", name="fk_interaction_sources_interaction_id_interactions", ondelete="CASCADE"), primary_key=True
    )
    source_id: Mapped[int] = mapped_column(
        ForeignKey("sources.id", name="fk_interaction_sources_source_id_sources", ondelete="RESTRICT"), primary_key=True
    )
    note: Mapped[str | None] = mapped_column(String(500))

    interaction: Mapped[Interaction] = relationship(back_populates="sources")
    source: Mapped[Source] = relationship(back_populates="interaction_links")


__all__ = [
    "ActiveIngredient",
    "Base",
    "Food",
    "FoodComponent",
    "FoodComponentLink",
    "Interaction",
    "InteractionSource",
    "Medicine",
    "MedicineBrand",
    "MedicineIngredient",
    "Source",
]
