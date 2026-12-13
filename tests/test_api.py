"""API integration tests for ChatPatrimoineAcadien."""

from fastapi.testclient import TestClient

from backend.main import app


def test_health_and_examples():
    client = TestClient(app)
    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/_stcore/health").text == "ok"

    resp = client.get("/api/examples")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["starters"]) == 3
    assert len(data["topics"]) >= 4
    assert data["featured"]["url"].endswith("E-00175.jpg")

    resp_en = client.get("/api/examples", params={"lang": "en"})
    assert resp_en.status_code == 200
    data_en = resp_en.json()
    assert len(data_en["starters"]) == 3
    assert data_en["starters"][0]["label"] != data["starters"][0]["label"]
    assert data_en["starters"][0]["question"] != data["starters"][0]["question"]
    assert data_en["topics"][0]["topic"] != data["topics"][0]["topic"]
    assert data_en["topics"][0]["questions"][0] != data["topics"][0]["questions"][0]


def test_chat_mock_streaming(monkeypatch):
    monkeypatch.setenv("CHAT_MOCK_AGENT", "1")
    client = TestClient(app)

    with client.stream(
        "POST",
        "/api/chat",
        json={"turn_id": "pat-mock-1", "message": "Festival des bleuets"},
    ) as resp:
        assert resp.status_code == 200
        body = "".join(resp.iter_text())

    assert "event: message.start" in body
    assert "event: gallery" in body
    assert "event: text.delta" in body
    assert "event: message.end" in body


def test_serves_built_index_html():
    client = TestClient(app)
    resp = client.get("/")
    assert resp.status_code == 200
    assert "text/html" in resp.headers["content-type"]
