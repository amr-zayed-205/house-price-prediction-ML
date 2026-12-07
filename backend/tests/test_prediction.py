import pytest
from fastapi.testclient import TestClient
from app.main import app

# Field names must match the trained pipeline's column names exactly.
VALID_PAYLOAD = {
    "carpet_area_sqft": 1200.0,
    "floor_num": 4,
    "bathroom_num": 2,
    "balcony_num": 1,
    "location_grouped": "thane",
    "Furnishing": "Semi-Furnished",
    "Transaction": "Resale",
    "Ownership": "Freehold",
    "facing": "East",
}


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_prediction_success(client):
    response = client.post("/predict", json=VALID_PAYLOAD)
    assert response.status_code == 200
    data = response.json()
    assert "predicted_price" in data
    assert isinstance(data["predicted_price"], (int, float))
    assert data["predicted_price"] > 0


def test_prediction_unknown_location_falls_back_to_other(client):
    payload = {**VALID_PAYLOAD, "location_grouped": "not-a-real-locality"}
    response = client.post("/predict", json=payload)
    assert response.status_code == 200
    assert response.json()["predicted_price"] > 0


def test_prediction_zero_area_is_rejected(client):
    payload = {**VALID_PAYLOAD, "carpet_area_sqft": 0}
    response = client.post("/predict", json=payload)
    assert response.status_code == 422


def test_prediction_missing_field_is_rejected(client):
    payload = {k: v for k, v in VALID_PAYLOAD.items() if k != "carpet_area_sqft"}
    response = client.post("/predict", json=payload)
    assert response.status_code == 422
