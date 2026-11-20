import logging
from datetime import datetime, timezone
from uuid import uuid4

from app.models.records import Report
from app.scanners.linux_system import collect_local_inventory
from app.schemas.contracts import Module

logger = logging.getLogger(__name__)
COLLECTORS = {"linux-system": collect_local_inventory}


def run_scan(module: Module) -> Report:
    report = Report(
        id=str(uuid4()), module_id=module.id, module_name=module.name,
        target_type=module.target_type, created_at=datetime.now(timezone.utc),
        status="completed", findings=[], information={}, risk=module.risk,
    )
    try:
        report.information = COLLECTORS[module.id]()
    except (OSError, RuntimeError):
        logger.exception("Local inventory failed")
        report.status = "failed"
        report.error = "Yerel Linux bilgileri okunamadı."
    return report
