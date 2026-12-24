from __future__ import annotations

from fastapi.testclient import TestClient

from app.domain import EvidenceReferenceRecord
from app.repositories.memory import InMemoryCatalogRepository
from app.main import create_app
from tests.conftest import TEST_FOOD, TEST_MEDICINE, VERIFIED_TEST_SOURCE, make_rule


def test_health(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"ok": True, "service": "nutripharm-api"}


def test_default_repository_is_empty_and_cors_allows_frontend_origin() -> None:
    client = TestClient(create_app())
    response = client.get("/api/v1/medicines/search", params={"q": "anything"})
    assert response.status_code == 200
    assert response.json()["data"] == []

    preflight = client.options(
        "/api/v1/foods/categories",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert preflight.status_code == 200
    assert preflight.headers["access-control-allow-origin"] == "http://localhost:3000"


def test_medicine_search_matches_generic_and_brand(client: TestClient) -> None:
    response = client.get("/api/v1/medicines/search", params={"q": "SyntheticBrandA", "limit": 8})
    assert response.status_code == 200
    body = response.json()
    assert body["data"][0]["id"] == TEST_MEDICINE.id
    assert body["data"][0]["matched_on"] == {"field": "brand_name", "value": "SyntheticBrandA"}
    assert body["meta"] == {"count": 1, "limit": 8, "query": "SyntheticBrandA"}


def test_medicine_detail_uses_frontend_contract(client: TestClient) -> None:
    body = client.get(f"/api/v1/medicines/{TEST_MEDICINE.id}").json()["data"]
    assert body == {
        "id": TEST_MEDICINE.id,
        "name": TEST_MEDICINE.generic_name,
        "generic_name": TEST_MEDICINE.generic_name,
        "drug_class": TEST_MEDICINE.drug_class,
        "brands": [{"brand_name": "SyntheticBrandA"}],
        "active_ingredients": [{"name": "Synthetic ingredient A"}],
    }


def test_food_search_and_category_contract(client: TestClient) -> None:
    response = client.get("/api/v1/foods/search", params={"q": "synthetic beta", "limit": 100, "category": "fruit"})
    assert response.status_code == 200
    assert response.json()["data"] == [
        {"id": TEST_FOOD.id, "name": TEST_FOOD.name, "category": "fruit", "aliases": ["synthetic beta"]}
    ]
    categories = client.get("/api/v1/foods/categories").json()["data"]
    assert {"value": "fruit", "label": "Fruits", "food_count": 1} in categories


def test_food_detail_uses_frontend_mapping(client: TestClient) -> None:
    body = client.get(f"/api/v1/foods/{TEST_FOOD.id}").json()["data"]
    assert body["category"] == "fruit"
    assert body["typical_ingredients"] == ["Synthetic ingredient B"]


def test_invalid_identifiers_and_payloads_are_structured(client: TestClient) -> None:
    invalid_path = client.get("/api/v1/medicines/not-an-id")
    assert invalid_path.status_code == 422
    assert invalid_path.json()["error"]["code"] == "request_validation_error"

    invalid_payload = client.post(
        "/api/v1/compatibility/check",
        json={"medicineIds": ["not-numeric"], "foodIds": [str(TEST_FOOD.id)]},
    )
    assert invalid_payload.status_code == 422
    assert invalid_payload.json()["error"]["code"] == "request_validation_error"

    empty_payload = client.post(
        "/api/v1/compatibility/check",
        json={"medicineIds": [], "foodIds": [str(TEST_FOOD.id)]},
    )
    assert empty_payload.status_code == 422

    unknown_id = client.post(
        "/api/v1/compatibility/check",
        json={"medicineIds": ["999"], "foodIds": [str(TEST_FOOD.id)]},
    )
    assert unknown_id.status_code == 404
    assert unknown_id.json()["error"]["code"] == "catalog_item_not_found"


def test_invalid_food_category_is_structured(client: TestClient) -> None:
    response = client.get("/api/v1/foods/search", params={"category": "unknown"})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_food_category"


def make_client_with_rules(*rules) -> TestClient:
    repository = InMemoryCatalogRepository(
        medicines=(TEST_MEDICINE,), foods=(TEST_FOOD,), rules=tuple(rules)
    )
    return TestClient(create_app(repository))


def test_verified_known_interaction_is_returned() -> None:
    client = make_client_with_rules(make_rule("known-1"))
    body = client.post(
        "/api/v1/compatibility/check",
        json={"medicineIds": [str(TEST_MEDICINE.id)], "foodIds": [str(TEST_FOOD.id)]},
    ).json()
    result = body["results"][0]
    assert set(body) == {"medicines", "foods", "totalCombinations", "summary", "results", "dataStatus", "generatedAt"}
    assert "genericName" in result["medicine"] and "activeIngredients" in result["medicine"]
    assert "generic_name" not in result["medicine"]
    assert "typicalIngredients" in result["food"] and "image" in result["food"]
    assert result["category"] == "known-interaction"
    assert result["dataStatus"] == "verified"
    assert result["references"] == [
        {"title": VERIFIED_TEST_SOURCE.title, "source": VERIFIED_TEST_SOURCE.source, "verified": True}
    ]
    assert body["summary"] == {"known": 1, "potential": 0, "insufficient": 0}


def test_verified_potential_finding_is_returned() -> None:
    client = make_client_with_rules(make_rule("potential-1", category="potential-finding"))
    response = client.post(
        "/api/v1/compatibility/check",
        json={"medicineIds": [str(TEST_MEDICINE.id)], "foodIds": [str(TEST_FOOD.id)]},
    )
    assert response.json()["results"][0]["category"] == "potential-finding"
    assert response.json()["summary"] == {"known": 0, "potential": 1, "insufficient": 0}


def test_all_applicable_verified_rules_are_returned() -> None:
    client = make_client_with_rules(
        make_rule("known-1"), make_rule("potential-2", category="potential-finding")
    )
    response = client.post(
        "/api/v1/compatibility/check",
        json={"medicineIds": [str(TEST_MEDICINE.id)], "foodIds": [str(TEST_FOOD.id)]},
    )
    body = response.json()
    assert len(body["results"]) == 2
    assert {result["id"] for result in body["results"]} == {
        f"{TEST_MEDICINE.id}__{TEST_FOOD.id}__known-1",
        f"{TEST_MEDICINE.id}__{TEST_FOOD.id}__potential-2",
    }
    assert body["summary"] == {"known": 1, "potential": 1, "insufficient": 0}
    assert body["totalCombinations"] == 1


def test_unverified_source_cannot_produce_a_positive_finding() -> None:
    unverified_source = EvidenceReferenceRecord("Synthetic source", "Test only", False)
    client = make_client_with_rules(make_rule("unverified", references=(unverified_source,)))
    result = client.post(
        "/api/v1/compatibility/check",
        json={"medicineIds": [str(TEST_MEDICINE.id)], "foodIds": [str(TEST_FOOD.id)]},
    ).json()["results"][0]
    assert result["category"] == "insufficient-data"
    assert result["evidenceLevel"] == "none"
    assert result["references"] == []
    assert result["dataStatus"] == "demonstration"


def test_missing_evidence_cannot_produce_a_positive_finding() -> None:
    client = make_client_with_rules(make_rule("missing-source", references=()))
    result = client.post(
        "/api/v1/compatibility/check",
        json={"medicineIds": [str(TEST_MEDICINE.id)], "foodIds": [str(TEST_FOOD.id)]},
    ).json()["results"][0]
    assert result["category"] == "insufficient-data"
    assert result["references"] == []


def test_unknown_pair_returns_insufficient_data_not_safe() -> None:
    client = make_client_with_rules()
    body = client.post(
        "/api/v1/compatibility/check",
        json={"medicineIds": [str(TEST_MEDICINE.id)], "foodIds": [str(TEST_FOOD.id)]},
    ).json()
    assert body["totalCombinations"] == 1
    assert body["summary"] == {"known": 0, "potential": 0, "insufficient": 1}
    assert body["results"][0]["category"] == "insufficient-data"
    assert "not evidence that it is safe" in body["results"][0]["summary"]
    assert body["results"][0]["references"] == []
