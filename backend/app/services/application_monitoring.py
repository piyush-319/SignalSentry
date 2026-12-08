from sqlalchemy.orm import Session

from app.models import Application
from app.services.application_measurement import (
    save_application_measurement,
)
from app.services.application_monitor import check_application


def monitor_application(db: Session, application_id: int) -> dict:
    application = db.get(Application, application_id)

    if application is None:
        return {
            "error": "Application not found",
            "application_id": application_id,
        }

    if not application.is_enabled:
        return {
            "status": "skipped",
            "application_id": application_id,
            "message": "Application monitoring is disabled",
        }

    result = check_application(application)

    measurement = save_application_measurement(
        db=db,
        application_id=application.id,
        result=result,
    )

    return {
        "application_id": application.id,
        "application_name": application.name,
        "url": application.url,
        "status": measurement.status,
        "http_status_code": measurement.http_status_code,
        "response_time_ms": measurement.response_time_ms,
        "error_message": measurement.error_message,
        "checked_at": measurement.checked_at.isoformat(),
    }
