
import os
from datetime import datetime, timedelta, timezone

os.environ["SERVICE_API_KEY"] = (
    "sltBHJnv2cpB0BOw4z9VByZPQ8rcGHqWfi0-V90haW8"
)

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

HEADERS = {
    "x-service-token": os.environ["SERVICE_API_KEY"]
}

NOW = datetime.now(timezone.utc)


def sample_payload():
    return {
        "organization_id": "org-101",
        "projects": [
            {
                "id": "project-1",
                "name": "Website Development",
                "tasks": [
                    {
                        "id": "task-1",
                        "assignee_id": "user-1",
                        "status": "COMPLETED",
                        "created_at": (
                            NOW - timedelta(days=5)
                        ).isoformat(),
                        "due_date": (
                            NOW - timedelta(days=1)
                        ).isoformat(),
                        "completed_at": (
                            NOW - timedelta(days=2)
                        ).isoformat()
                    },
                    {
                        "id": "task-2",
                        "assignee_id": "user-2",
                        "status": "IN_PROGRESS",
                        "created_at": NOW.isoformat(),
                        "due_date": (
                            NOW + timedelta(days=3)
                        ).isoformat(),
                        "completed_at": None
                    }
                ]
            }
        ]
    }


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_readiness_endpoint():
    response = client.get("/ready")

    assert response.status_code == 200
    assert response.json()["status"] == "ready"


def test_analytics_success():
    response = client.post(
        "/analytics",
        json=sample_payload(),
        headers=HEADERS
    )

    assert response.status_code == 200

    data = response.json()["data"]

    assert data["summary"]["total_tasks"] == 2
    assert data["summary"]["completed_tasks"] == 1
    assert data["summary"]["delivery_rate"] == 50.0
    assert data["summary"]["average_cycle_time_days"] == 3.0


def test_analytics_requires_authentication():
    response = client.post(
        "/analytics",
        json=sample_payload()
    )

    assert response.status_code == 401


def test_analytics_rejects_invalid_status():
    payload = sample_payload()
    payload["projects"][0]["tasks"][0]["status"] = "INVALID"

    response = client.post(
        "/analytics",
        json=payload,
        headers=HEADERS
    )

    assert response.status_code == 422


def test_analytics_rejects_missing_timezone():
    payload = sample_payload()
    payload["projects"][0]["tasks"][0]["created_at"] = (
        "2026-12-01T10:00:00"
    )

    response = client.post(
        "/analytics",
        json=payload,
        headers=HEADERS
    )

    assert response.status_code == 422
