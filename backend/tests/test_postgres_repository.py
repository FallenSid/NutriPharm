from __future__ import annotations

import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.engine import make_url

from app.core.config import Settings
from app.db.session import make_engine, make_session_factory
from app.main import create_app
from app.models import (
    ActiveIngredient,
    Food,
    FoodComponent,
    FoodComponentLink,
    Medicine,
    MedicineBrand,
    MedicineIngredient,
)
from app.repositories.postgres import PostgresCatalogRepository

TEST_DATABASE_URL = os.getenv("NUTRIPHARM_TEST_DATABASE_URL")


def test_postgres_connection_failure_has_contract_error_response() -> None:
    client = TestClient(
        create_app(
            settings=Settings(
                catalog_backend="postgres",
                database_url="postgresql+psycopg://invalid:invalid@127.0.0.1:1/nutripharm_test_unreachable?connect_timeout=1",
            )
        ),
        raise_server_exceptions=False,
    )
    response = client.get("/api/v1/foods/categories")
    assert response.status_code == 503
    assert response.json() == {
        "error": {
            "code": "database_unavailable",
            "message": "The catalogue database is temporarily unavailable.",
            "details": [],
        }
    }


@pytest.mark.skipif(not TEST_DATABASE_URL, reason="disposable PostgreSQL URL not configured")
def test_postgres_repository_and_api_contracts() -> None:
    assert TEST_DATABASE_URL is not None
    database_name = make_url(TEST_DATABASE_URL).database or ""
    assert database_name.startswith("nutripharm_test_"), "Integration tests require a disposable test database."
    engine = make_engine(TEST_DATABASE_URL)
    sessions = make_session_factory(engine)
    client: TestClient | None = None
    run_id = uuid4().hex
    brand_name = f"RepositoryFixtureBrand{run_id}"
    medicine_alias = f"medicine-alias-{run_id}"
    ingredient_alias = f"ingredient-alias-{run_id}"
    food_alias = f"meal-alias-{run_id}"
    meal_name = f"Fixture meal {run_id}"

    try:
        client = TestClient(
            create_app(
                settings=Settings(catalog_backend="postgres", database_url=TEST_DATABASE_URL)
            )
        )
        client.__enter__()
        repository = PostgresCatalogRepository(sessions)
        initial_categories = repository.count_foods_by_category()
        assert client.get(
            "/api/v1/medicines/search", params={"q": f"No fixture match {run_id}", "limit": 10}
        ).json()["data"] == []

        with sessions.begin() as session:
            ingredient = ActiveIngredient(
                name=f"Repository fixture ingredient {run_id}",
                aliases=[ingredient_alias],
                drug_class="Fixture class",
            )
            medicine = Medicine(
                name=f"Repository fixture product {run_id}",
                generic_name=f"Repository fixture medicine {run_id}",
                aliases=[medicine_alias],
                description="Non-clinical repository test fixture.",
                drug_class="Fixture medicine class",
            )
            second_medicine = Medicine(
                name=f"Second repository fixture product {run_id}",
                generic_name=f"Second repository fixture medicine {run_id}",
                description="Non-clinical repository test fixture.",
            )
            session.add_all([ingredient, medicine, second_medicine])
            session.flush()
            session.add_all(
                [
                    MedicineIngredient(
                        medicine_id=medicine.id,
                        ingredient_id=ingredient.id,
                        strength="fixture strength",
                    ),
                    MedicineBrand(medicine_id=medicine.id, brand_name=brand_name),
                ]
            )

            foods = [
                Food(name=meal_name, category="everyday_meal", aliases=[food_alias]),
                Food(name=f"Fixture fruit A {run_id}", category="fruit", aliases=[f"fruit-alias-{run_id}"]),
                Food(name=f"Fixture fruit B {run_id}", category="fruit"),
                Food(name=f"Fixture vegetable {run_id}", category="vegetable"),
                Food(name=f"Fixture beverage {run_id}", category="beverage"),
                Food(name=f"Fixture dairy {run_id}", category="dairy"),
                Food(name=f"Fixture snack {run_id}", category="snack"),
                Food(name=f"Fixture regional {run_id}", category="regional_dish"),
            ]
            session.add_all(foods)
            session.flush()
            component = FoodComponent(
                name=f"Repository fixture component {run_id}",
                component_type="test-only",
                description="Non-clinical component fixture.",
            )
            session.add(component)
            session.flush()
            session.add(
                FoodComponentLink(
                    food_id=foods[0].id,
                    component_id=component.id,
                    status="test-only",
                    notes="Repository mapping fixture.",
                )
            )
            medicine_id = medicine.id
            second_medicine_id = second_medicine.id
            food_ids = [foods[0].id, foods[1].id]

        medicine_matches = repository.search_medicines(brand_name.casefold(), 10)
        assert [item.id for item in medicine_matches] == [medicine_id]
        assert repository.search_medicines(medicine_alias.upper(), 10)[0].id == medicine_id
        assert repository.search_medicines(ingredient_alias.upper(), 10)[0].id == medicine_id
        medicine_detail = repository.get_medicine(medicine_id)
        assert medicine_detail is not None
        assert medicine_detail.name == f"Repository fixture product {run_id}"
        assert medicine_detail.aliases == (medicine_alias,)
        assert medicine_detail.ingredient_details[0].strength == "fixture strength"
        assert medicine_detail.brand_details[0].brand_name == brand_name

        food_matches = repository.search_foods(food_alias.upper(), None, 100)
        assert [item.name for item in food_matches] == [meal_name]
        food_detail = repository.get_food(food_ids[0])
        assert food_detail is not None
        assert food_detail.components[0].name == f"Repository fixture component {run_id}"
        assert food_detail.components[0].status == "test-only"
        expected_additions = {
            "everyday-meals": 1,
            "fruits": 2,
            "vegetables": 1,
            "beverages": 1,
            "dairy": 1,
            "indian-snacks": 1,
            "regional-dishes": 1,
        }
        expected_categories = {
            category: initial_categories.get(category, 0) + expected_additions.get(category, 0)
            for category in set(initial_categories) | set(expected_additions)
        }
        assert repository.count_foods_by_category() == expected_categories

        medicine_search = client.get(
            "/api/v1/medicines/search", params={"q": brand_name, "limit": 10}
        )
        food_search = client.get("/api/v1/foods/search", params={"q": food_alias, "limit": 100})
        categories = client.get("/api/v1/foods/categories")
        medicine_response = client.get(f"/api/v1/medicines/{medicine_id}")
        food_response = client.get(f"/api/v1/foods/{food_ids[0]}")
        assert medicine_search.status_code == food_search.status_code == 200
        assert categories.status_code == medicine_response.status_code == food_response.status_code == 200
        assert medicine_search.json()["data"][0]["generic_name"] == f"Repository fixture medicine {run_id}"
        assert food_search.json()["data"][0]["name"] == meal_name
        assert medicine_response.json()["data"]["brands"][0]["brand_name"] == brand_name
        assert food_response.json()["data"]["aliases"] == [food_alias]

        compatibility = client.post(
            "/api/v1/compatibility/check",
            json={
                "medicineIds": [str(medicine_id), str(second_medicine_id)],
                "foodIds": [str(food_ids[0]), str(food_ids[1])],
            },
        )
        assert compatibility.status_code == 200
        result = compatibility.json()
        assert result["totalCombinations"] == 4
        assert result["summary"] == {"known": 0, "potential": 0, "insufficient": 4}
        assert all(pair["category"] == "insufficient-data" for pair in result["results"])
        missing = client.post(
            "/api/v1/compatibility/check",
            json={"medicineIds": [str(medicine_id)], "foodIds": ["999999"]},
        )
        assert missing.status_code == 404
    finally:
        if client is not None:
            client.__exit__(None, None, None)
        engine.dispose()
