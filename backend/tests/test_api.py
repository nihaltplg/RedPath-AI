import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app
from app.services.scans import COLLECTORS


@pytest.fixture
def settings(tmp_path):
    return Settings(f"sqlite:///{tmp_path / 'test.db'}", ("http://localhost:5173",), ("testserver",))


@pytest.fixture
def client(settings):
    with TestClient(create_app(settings)) as client:
        yield client


def test_dashboard_is_empty_and_catalogs_are_available(client):
    summary = client.get("/api/dashboard").json()
    assert summary["scans"] == summary["findings"] == summary["lessons_completed"] == 0
    assert summary["recent_reports"] == []
    assert len(client.get("/api/academy").json()) == summary["lessons_total"] == 13
    assert len(client.get("/api/roadmap").json()) == summary["stages_total"] == 7
    assert len(client.get("/api/modules").json()) == 7
    assert len(client.get("/api/library").json()) == 5
    assert client.get("/openapi.json").status_code == 200


def test_progress_persists_across_restarts(settings):
    with TestClient(create_app(settings)) as client:
        for path in ("lesson/enumeration", "stage/scope"):
            response = client.put(f"/api/progress/{path}", json={"completed": True})
            assert response.json() == {"completed": True}
        assert client.put("/api/progress/stage/unknown", json={"completed": True}).status_code == 404
    with TestClient(create_app(settings)) as client:
        summary = client.get("/api/dashboard").json()
        assert summary["lessons_completed"] == summary["stages_completed"] == 1
        client.put("/api/progress/stage/scope", json={"completed": False}).raise_for_status()
        assert not client.get("/api/roadmap").json()[0]["completed"]


def test_local_run_is_persisted_and_unavailable_modules_are_blocked(client):
    endpoint = "/api/modules/linux-system/runs"
    for body in ({}, {"scope_confirmed": False}, {"scope_confirmed": 1},
                 {"scope_confirmed": True, "target": "example.test"}):
        assert client.post(endpoint, json=body).status_code == 422
    body = {"scope_confirmed": True}
    assert client.post("/api/modules/network/runs", json=body).status_code == 409
    result = client.post(endpoint, json=body)
    assert result.status_code == 201
    report = result.json()
    assert report["status"] == "completed"
    assert "hostname" in report["information"]
    assert report["findings"] == []
    assert client.get(f"/api/reports/{report['id']}").json() == report
    assert client.get("/api/reports").json() == [report]
    assert client.get("/api/dashboard").json()["recent_reports"] == [report]


def test_failed_run_is_recorded_without_disclosing_exception(client, monkeypatch):
    def fail():
        raise OSError("internal details")

    monkeypatch.setitem(COLLECTORS, "linux-system", fail)
    report = client.post("/api/modules/linux-system/runs", json={"scope_confirmed": True}).json()
    assert report["status"] == "failed"
    assert report["information"] == {}
    assert "internal details" not in report["error"]
    assert client.get("/api/reports").json() == [report]


def test_assistant_validation_and_mock(client):
    assert client.post("/api/assistant", json={"message": " "}).status_code == 422
    assert client.post("/api/assistant", json={"message": "x" * 2001}).status_code == 422
    response = client.post("/api/assistant", json={"message": "UID nedir?"})
    assert response.json()["mode"] == "mock"
    assert "UID" in response.json()["answer"]


def test_cors_allows_explicit_development_origin(client):
    headers = {"Access-Control-Request-Method": "PUT"}
    allowed = client.options("/api/progress/stage/scope", headers={**headers, "Origin": "http://localhost:5173"})
    blocked = client.options("/api/progress/stage/scope", headers={**headers, "Origin": "https://example.test"})
    assert allowed.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert "access-control-allow-origin" not in blocked.headers
    assert client.get("/api/health", headers={"Host": "example.test"}).status_code == 400
