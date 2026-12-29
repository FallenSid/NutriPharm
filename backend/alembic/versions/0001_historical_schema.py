"""Baseline matching the pre-Stage 1 PostgreSQL archive schema.

Revision ID: 0001
Revises: None
"""
from __future__ import annotations

from alembic import op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

EMPTY_VARCHAR_ARRAY = sa.text("'{}'::character varying[]")
NOW = sa.text("now()")


def upgrade() -> None:
    op.create_table(
        "active_ingredients",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("aliases", sa.ARRAY(sa.String()), server_default=EMPTY_VARCHAR_ARRAY, nullable=False),
        sa.Column("drug_class", sa.String(length=200), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_active_ingredients"),
        sa.UniqueConstraint("name", name="uq_active_ingredients_name"),
    )
    op.create_table(
        "food_components",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("component_type", sa.String(length=30), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_food_components"),
        sa.UniqueConstraint("name", name="uq_food_components_name"),
    )
    op.create_table(
        "foods",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("category", sa.String(length=30), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("aliases", sa.ARRAY(sa.String()), server_default=EMPTY_VARCHAR_ARRAY, nullable=False),
        sa.Column("typical_ingredients", sa.ARRAY(sa.String()), server_default=EMPTY_VARCHAR_ARRAY, nullable=False),
        sa.Column("variation_notes", sa.Text(), nullable=True),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_foods"),
    )
    op.create_index("ix_foods_category", "foods", ["category"], unique=False)
    op.create_index("ix_foods_name", "foods", ["name"], unique=False)
    op.create_table(
        "medicines",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("generic_name", sa.String(length=200), nullable=False),
        sa.Column("drug_class", sa.String(length=200), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("aliases", sa.ARRAY(sa.String()), server_default=EMPTY_VARCHAR_ARRAY, nullable=False),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_medicines"),
    )
    op.create_index("ix_medicines_generic_name", "medicines", ["generic_name"], unique=False)
    op.create_index("ix_medicines_name", "medicines", ["name"], unique=False)
    op.create_table(
        "sources",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("title", sa.String(length=500), nullable=False),
        sa.Column("source_type", sa.String(length=40), nullable=False),
        sa.Column("publisher", sa.String(length=255), nullable=True),
        sa.Column("authors", sa.Text(), nullable=True),
        sa.Column("publication_year", sa.SmallInteger(), nullable=True),
        sa.Column("url", sa.String(length=1000), nullable=True),
        sa.Column("identifier", sa.String(length=255), nullable=True),
        sa.Column("citation", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_sources"),
    )
    op.create_table(
        "food_component_links",
        sa.Column("food_id", sa.Integer(), nullable=False),
        sa.Column("component_id", sa.Integer(), nullable=False),
        sa.Column("status", sa.String(length=30), nullable=False),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("source_id", sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(["component_id"], ["food_components.id"], name="fk_food_component_links_component_id_food_components", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["food_id"], ["foods.id"], name="fk_food_component_links_food_id_foods", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["source_id"], ["sources.id"], name="fk_food_component_links_source_id_sources", ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("food_id", "component_id", name="pk_food_component_links"),
    )
    op.create_table(
        "medicine_brands",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("medicine_id", sa.Integer(), nullable=False),
        sa.Column("brand_name", sa.String(length=200), nullable=False),
        sa.Column("manufacturer", sa.String(length=200), nullable=True),
        sa.Column("country", sa.String(length=2), nullable=True),
        sa.ForeignKeyConstraint(["medicine_id"], ["medicines.id"], name="fk_medicine_brands_medicine_id_medicines", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_medicine_brands"),
        sa.UniqueConstraint("medicine_id", "brand_name", name="uq_medicine_brands_medicine_id"),
    )
    op.create_index("ix_medicine_brands_brand_name", "medicine_brands", ["brand_name"], unique=False)
    op.create_index("ix_medicine_brands_medicine_id", "medicine_brands", ["medicine_id"], unique=False)
    op.create_table(
        "medicine_ingredients",
        sa.Column("medicine_id", sa.Integer(), nullable=False),
        sa.Column("ingredient_id", sa.Integer(), nullable=False),
        sa.Column("strength", sa.String(length=100), nullable=True),
        sa.ForeignKeyConstraint(["ingredient_id"], ["active_ingredients.id"], name="fk_medicine_ingredients_ingredient_id_active_ingredients", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["medicine_id"], ["medicines.id"], name="fk_medicine_ingredients_medicine_id_medicines", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("medicine_id", "ingredient_id", name="pk_medicine_ingredients"),
    )
    op.create_table(
        "interactions",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("medicine_id", sa.Integer(), nullable=True),
        sa.Column("ingredient_id", sa.Integer(), nullable=True),
        sa.Column("food_id", sa.Integer(), nullable=True),
        sa.Column("component_id", sa.Integer(), nullable=True),
        sa.Column("classification", sa.String(length=30), nullable=False),
        sa.Column("summary", sa.Text(), nullable=False),
        sa.Column("mechanism", sa.Text(), nullable=True),
        sa.Column("clinical_significance", sa.Text(), nullable=True),
        sa.Column("precautions", sa.Text(), nullable=True),
        sa.Column("evidence_level", sa.String(length=30), nullable=False),
        sa.Column("verification_status", sa.String(length=30), server_default="unverified", nullable=False),
        sa.Column("reviewer_notes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.CheckConstraint("medicine_id IS NOT NULL OR ingredient_id IS NOT NULL", name="ck_interactions_drug_side_present"),
        sa.CheckConstraint("food_id IS NOT NULL OR component_id IS NOT NULL", name="ck_interactions_food_side_present"),
        sa.CheckConstraint("classification IN ('known_interaction', 'potential_finding', 'insufficient_data')", name="ck_interactions_interaction_classification"),
        sa.CheckConstraint("classification IN ('known_interaction', 'potential_finding')", name="ck_interactions_storable_classification"),
        sa.CheckConstraint("evidence_level IN ('strong', 'moderate', 'limited', 'preliminary')", name="ck_interactions_evidence_level"),
        sa.CheckConstraint("verification_status IN ('unverified', 'under_review', 'verified')", name="ck_interactions_verification_status"),
        sa.ForeignKeyConstraint(["component_id"], ["food_components.id"], name="fk_interactions_component_id_food_components", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["food_id"], ["foods.id"], name="fk_interactions_food_id_foods", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["ingredient_id"], ["active_ingredients.id"], name="fk_interactions_ingredient_id_active_ingredients", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["medicine_id"], ["medicines.id"], name="fk_interactions_medicine_id_medicines", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_interactions"),
    )
    op.create_index("ix_interactions_component_id", "interactions", ["component_id"], unique=False)
    op.create_index("ix_interactions_food_id", "interactions", ["food_id"], unique=False)
    op.create_index("ix_interactions_ingredient_id", "interactions", ["ingredient_id"], unique=False)
    op.create_index("ix_interactions_medicine_id", "interactions", ["medicine_id"], unique=False)
    op.create_table(
        "interaction_sources",
        sa.Column("interaction_id", sa.Integer(), nullable=False),
        sa.Column("source_id", sa.Integer(), nullable=False),
        sa.Column("note", sa.String(length=500), nullable=True),
        sa.ForeignKeyConstraint(["interaction_id"], ["interactions.id"], name="fk_interaction_sources_interaction_id_interactions", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["source_id"], ["sources.id"], name="fk_interaction_sources_source_id_sources", ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("interaction_id", "source_id", name="pk_interaction_sources"),
    )


def downgrade() -> None:
    op.drop_table("interaction_sources")
    op.drop_index("ix_interactions_medicine_id", table_name="interactions")
    op.drop_index("ix_interactions_ingredient_id", table_name="interactions")
    op.drop_index("ix_interactions_food_id", table_name="interactions")
    op.drop_index("ix_interactions_component_id", table_name="interactions")
    op.drop_table("interactions")
    op.drop_table("medicine_ingredients")
    op.drop_index("ix_medicine_brands_medicine_id", table_name="medicine_brands")
    op.drop_index("ix_medicine_brands_brand_name", table_name="medicine_brands")
    op.drop_table("medicine_brands")
    op.drop_table("food_component_links")
    op.drop_table("sources")
    op.drop_index("ix_medicines_name", table_name="medicines")
    op.drop_index("ix_medicines_generic_name", table_name="medicines")
    op.drop_table("medicines")
    op.drop_index("ix_foods_name", table_name="foods")
    op.drop_index("ix_foods_category", table_name="foods")
    op.drop_table("foods")
    op.drop_table("food_components")
    op.drop_table("active_ingredients")
