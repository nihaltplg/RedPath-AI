from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.records import Progress, Report
from app.schemas.contracts import (
    AssistantRequest, AssistantResponse, Completion, Dashboard, Lesson, LibraryEntry,
    Module, ProgressKind, ReportResult, ScanRequest, Stage,
)
from app.services.catalog import LESSONS, LIBRARY, MODULES, STAGES
from app.services.scans import COLLECTORS, run_scan
from app.services.tracks import TRACK_STAGE_IDS

router = APIRouter(prefix="/api")


def get_db(request: Request):
    with request.app.state.sessions() as session:
        yield session


DB = Annotated[Session, Depends(get_db)]


def completed_ids(db: Session, kind: ProgressKind) -> set[str]:
    return set(db.scalars(select(Progress.item_id).where(Progress.kind == kind, Progress.completed)))


def recent_reports(db: Session, limit: int, offset: int = 0):
    return db.scalars(select(Report).order_by(Report.created_at.desc(), Report.id.desc()).offset(offset).limit(limit)).all()


@router.get("/health")
def health():
    return {"status": "ok", "assistant": "mock"}


@router.get("/dashboard", response_model=Dashboard)
def dashboard(db: DB):
    return dict(
        scans=db.scalar(select(func.count()).select_from(Report)),
        findings=sum(len(items) for items in db.scalars(select(Report.findings))),
        lessons_completed=len(completed_ids(db, "lesson")), lessons_total=len(LESSONS),
        stages_completed=len(completed_ids(db, "stage") & STAGES.keys()), stages_total=len(STAGES),
        recent_reports=recent_reports(db, 5),
    )


@router.get("/academy", response_model=list[Lesson])
def academy(db: DB):
    done = completed_ids(db, "lesson")
    return [lesson.model_copy(update={"completed": key in done}) for key, lesson in LESSONS.items()]


@router.get("/roadmap", response_model=list[Stage])
def roadmap(db: DB):
    done = completed_ids(db, "stage")
    return [stage.model_copy(update={"completed": key in done}) for key, stage in STAGES.items()]


@router.put("/progress/{kind}/{item_id}", response_model=Completion)
def change_progress(kind: ProgressKind, item_id: str, body: Completion, db: DB):
    catalog = LESSONS.keys() if kind == "lesson" else STAGES.keys() | TRACK_STAGE_IDS
    if item_id not in catalog:
        raise HTTPException(404, "İlerleme kaydı bulunamadı.")
    row = db.get(Progress, (kind, item_id))
    if row is None:
        row = Progress(kind=kind, item_id=item_id, completed=body.completed)
        db.add(row)
        try:
            db.commit()
            return body
        except IntegrityError:
            db.rollback()
            row = db.get(Progress, (kind, item_id))
            if row is None:
                raise
    row.completed = body.completed
    db.commit()
    return body


@router.get("/modules", response_model=list[Module])
def modules():
    return list(MODULES.values())


@router.post("/modules/{module_id}/runs", response_model=ReportResult, status_code=201)
def execute(module_id: str, body: ScanRequest, db: DB):
    module = MODULES.get(module_id)
    if module is None:
        raise HTTPException(404, "Modül bulunamadı.")
    if module.status != "available" or module.id not in COLLECTORS:
        raise HTTPException(409, "Bu modül henüz çalıştırılamıyor.")
    report = run_scan(module)
    db.add(report)
    db.commit()
    return report


@router.get("/library", response_model=list[LibraryEntry])
def library():
    return LIBRARY


@router.post("/assistant", response_model=AssistantResponse)
def assistant(body: AssistantRequest, request: Request):
    return request.app.state.assistant.answer(body.message)


@router.get("/reports", response_model=list[ReportResult])
def reports(db: DB, limit: int = 50, offset: int = 0):
    if not 1 <= limit <= 100 or offset < 0:
        raise HTTPException(422, "limit 1–100 aralığında, offset en az 0 olmalıdır.")
    return recent_reports(db, limit, offset)


@router.get("/reports/{report_id}", response_model=ReportResult)
def report_detail(report_id: UUID, db: DB):
    report = db.get(Report, str(report_id))
    if not report:
        raise HTTPException(404, "Rapor bulunamadı.")
    return report
