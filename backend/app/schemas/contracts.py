from datetime import datetime, timezone
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

Risk = Literal["informational", "low", "medium", "high"]
ProgressKind = Literal["lesson", "stage"]


class StrictInput(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Completion(StrictInput):
    completed: Annotated[bool, Field(strict=True)]


class ScanRequest(StrictInput):
    scope_confirmed: Literal[True]

    @field_validator("scope_confirmed", mode="before")
    @classmethod
    def require_boolean_true(cls, value):
        if value is not True:
            raise ValueError("Yerel analiz kapsamını onaylayın.")
        return value


class AssistantRequest(StrictInput):
    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]


class AssistantResponse(BaseModel):
    mode: Literal["mock", "live"] = "mock"
    answer: str


class Lesson(BaseModel):
    id: str
    title: str
    description: str
    difficulty: str
    prerequisites: list[str]
    theory: list[str]
    commands: dict[str, str]
    lab: str
    objectives: list[str]
    completed: bool = False


class Stage(BaseModel):
    id: str
    title: str
    purpose: str
    topics: list[str]
    tools: list[str]
    lesson_ids: list[str]
    lab: str
    completed: bool = False


class Module(BaseModel):
    id: str
    name: str
    description: str
    category: str
    risk: Risk
    target_type: str
    status: Literal["available", "coming_soon"]


class LibraryEntry(BaseModel):
    id: str
    name: str
    description: str
    technology: str
    risk: Risk
    impacts: str
    detection: str
    remediation: str
    lesson_id: str
    module_id: str
    cwe: list[str] = Field(default_factory=list)
    cve: list[str] = Field(default_factory=list)
    mitre_attack: list[str] = Field(default_factory=list)


class ReportResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    module_id: str
    module_name: str
    target_type: str
    created_at: datetime
    status: Literal["completed", "failed"]
    information: dict[str, str | int | list[str]]
    findings: list[str]
    risk: Risk
    error: str | None

    @field_validator("created_at")
    @classmethod
    def utc_timestamp(cls, value: datetime) -> datetime:
        return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)


class Dashboard(BaseModel):
    scans: int
    findings: int
    lessons_completed: int
    lessons_total: int
    stages_completed: int
    stages_total: int
    recent_reports: list[ReportResult]
