from sqlalchemy.orm import Session

from app.models import ApplicationMeasurement


def save_application_measurement(
    db: Session,
    application_id: int,
    result: dict,
) -> ApplicationMeasurement:

    measurement = ApplicationMeasurement(
        application_id=application_id,
        status=result["status"],
        http_status_code=result["http_status_code"],
        response_time_ms=result["response_time_ms"],
        error_message=result["error_message"],
    )

    db.add(measurement)
    db.commit()
    db.refresh(measurement)

    return measurement
