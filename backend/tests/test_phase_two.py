import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app
from app.services.nmap_import import MAX_XML_BYTES

XML = b"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE nmaprun>
<?xml-stylesheet type="text/xsl" href="https://example.test/style.xsl"?>
<nmaprun><host><address addr="192.0.2.10" addrtype="ipv4"/>
<ports><port protocol="tcp" portid="443"><state state="open"/>
<service name="https" product="Example" version="1.0"/></port>
<port protocol="tcp" portid="80"><state state="closed"/></port>
<port protocol="udp" portid="53"><state state="open"/></port>
</ports></host></nmaprun>"""
HEADERS = {"Content-Type": "application/xml"}


@pytest.fixture
def settings(tmp_path):
    return Settings(f"sqlite:///{tmp_path / 'phase-two.db'}", (), ("testserver",))


def test_track_progress_and_import_survive_restart(settings):
    with TestClient(create_app(settings)) as client:
        tracks = client.get("/api/roadmap-tracks").json()
        assert {track["id"] for track in tracks} == {"linux", "web", "ad"}
        assert all(len(track["stages"]) == 8 for track in tracks)
        stage = tracks[0]["stages"][1]["id"]
        client.put(f"/api/progress/stage/{stage}", json={"completed": True}).raise_for_status()
        assert not client.get("/api/roadmap").json()[0]["completed"]
        assert client.post("/api/modules/network/runs", json={"scope_confirmed": True}).status_code == 409

        result = client.post("/api/report-imports/nmap", headers=HEADERS, content=XML)
        assert result.status_code == 201
        report = result.json()
        assert report["information"]["target"] == "192.0.2.10"
        assert report["information"]["observations"] == ["443/tcp · https Example 1.0"]
        assert report["information"]["method"] == "manual"
        assert report["findings"] == []
        assert report["risk"] == "informational"

    with TestClient(create_app(settings)) as client:
        assert client.get("/api/roadmap-tracks").json()[0]["stages"][1]["completed"]
        assert client.get("/api/reports/" + report["id"]).json() == report


@pytest.mark.parametrize("document, expected", [
    (XML.replace(b"192.0.2.10", b"192.0.2.999"), 422),
    (XML.replace(b'portid="443"', b'portid="65536"'), 422),
    (XML.replace(b"<!DOCTYPE nmaprun>", b'<!DOCTYPE nmaprun SYSTEM "https://example.test/external.dtd">'), 422),
    (XML.replace(b"<!DOCTYPE nmaprun>", b'<!DOCTYPE nmaprun [<!ENTITY x "expanded">]>'), 422),
    (XML[:-5], 422),
    (XML.replace(b"</nmaprun>", b"<host/></nmaprun>"), 422),
    (b" " * (MAX_XML_BYTES + 1), 413),
])
def test_invalid_xml_creates_no_report(settings, document, expected):
    with TestClient(create_app(settings)) as client:
        assert client.post("/api/report-imports/nmap", headers=HEADERS, content=document).status_code == expected
        assert client.get("/api/reports").json() == []


def test_personal_catalog_crud_and_validation(settings):
    body = {
        "cve_id": "CVE-2026-1234", "title": "Araştırma kaydı", "technology": "Linux",
        "description": "Deneme", "notes": "", "sources": ["https://example.test/reference"],
        "status": "planned",
    }
    with TestClient(create_app(settings)) as client:
        assert client.post("/api/personal-cves", json={**body, "cve_id": "CVE-invalid"}).status_code == 422
        assert client.post("/api/personal-cves", json={**body, "sources": ["javascript:alert(1)"]}).status_code == 422
        response = client.post("/api/personal-cves", json=body)
        assert response.status_code == 201
        entry = response.json()
        url = "/api/personal-cves/" + entry["id"]
        updated = client.put(url, json={**body, "status": "complete"}).raise_for_status().json()
        assert updated["created_at"] == entry["created_at"]
        assert client.get("/api/personal-cves").json() == [updated]
        assert client.delete(url).status_code == 204
        assert client.get("/api/personal-cves").json() == []
