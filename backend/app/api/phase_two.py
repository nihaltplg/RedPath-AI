from datetime import datetime, timezone
from typing import Annotated, Literal
from uuid import UUID, uuid4
from xml.etree.ElementTree import ParseError

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import Field, HttpUrl, StringConstraints
from sqlalchemy import select

from app.api.routes import DB, completed_ids
from app.models.records import PersonalCve, Report
from app.schemas.contracts import ReportResult, StrictInput
from app.services.nmap_import import MAX_XML_BYTES, parse_inventory
from app.services.tracks import TRACKS, stage_id

router = APIRouter(prefix="/api")
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
Text = Annotated[str, StringConstraints(strip_whitespace=True, max_length=4000)]


class CveInput(StrictInput):
    cve_id: Annotated[str, StringConstraints(pattern=r"^CVE-[0-9]{4}-[0-9]{4,19}$")]
    title: Title
    description: Text
    sources: Annotated[list[HttpUrl], Field(max_length=10)]
    notes: Text
    technology: Title
    status: Literal["planned", "studying", "complete"]


class CveResult(CveInput):
    id: UUID
    created_at: datetime


def cve_result(row: PersonalCve):
    created = row.created_at
    return dict(row.entry, id=row.id,
                created_at=created if created.tzinfo else created.replace(tzinfo=timezone.utc))


@router.get("/roadmap-tracks")
def roadmap_tracks(db: DB):
    done = completed_ids(db, "stage")
    return [
        {"id": target, "title": title, "stages": [
            {"id": stage_id(target, name), "title": name, "purpose": purpose,
             "lesson_id": lesson, "module_id": module, "completed": stage_id(target, name) in done}
            for name, purpose, lesson, module in stages
        ]}
        for target, (title, stages) in TRACKS.items()
    ]


@router.post("/report-imports/nmap", response_model=ReportResult, status_code=201)
async def import_nmap(request: Request, db: DB):
    if request.headers.get("content-type", "").partition(";")[0].lower() != "application/xml":
        raise HTTPException(415, "application/xml biçimi gerekli.")
    raw = bytearray()
    async for chunk in request.stream():
        if len(raw) + len(chunk) > MAX_XML_BYTES:
            raise HTTPException(413, "XML dosyası en fazla 512 KiB olabilir.")
        raw.extend(chunk)
    try:
        target, ports = parse_inventory(bytes(raw))
    except (ValueError, ParseError) as exc:
        raise HTTPException(422, "XML okunamadı. Tek hedefli UTF-8 Nmap çıktısı kullanın.") from exc

    report = Report(
        id=str(uuid4()), module_id="network", module_name="Network Discovery",
        target_type="ipv4_evidence", created_at=datetime.now(timezone.utc), status="completed",
        information={"method": "manual", "target": target, "observations": ports,
                     "evidence": f"XML kanıtı: {len(ports)} açık TCP portu kaydı, {len(raw)} bayt.",
                     "next_step": "Gözlenen servisleri yetkili varlık envanteriyle karşılaştırın."},
        findings=[], risk="informational",
    )
    db.add(report)
    db.commit()
    return report


@router.get("/personal-cves", response_model=list[CveResult])
def list_cves(db: DB):
    return [cve_result(row) for row in db.scalars(select(PersonalCve).order_by(PersonalCve.created_at.desc()))]


@router.post("/personal-cves", response_model=CveResult, status_code=201)
def create_cve(body: CveInput, db: DB):
    row = PersonalCve(id=str(uuid4()), created_at=datetime.now(timezone.utc), entry=body.model_dump(mode="json"))
    db.add(row)
    db.commit()
    return cve_result(row)


def get_cve(db: DB, entry_id: UUID):
    row = db.get(PersonalCve, str(entry_id))
    if row is None:
        raise HTTPException(404, "Kişisel katalog kaydı bulunamadı.")
    return row


@router.put("/personal-cves/{entry_id}", response_model=CveResult)
def update_cve(entry_id: UUID, body: CveInput, db: DB):
    row = get_cve(db, entry_id)
    row.entry = body.model_dump(mode="json")
    db.commit()
    return cve_result(row)


@router.delete("/personal-cves/{entry_id}", status_code=204)
def delete_cve(entry_id: UUID, db: DB):
    db.delete(get_cve(db, entry_id))
    db.commit()
    return Response(status_code=204)
