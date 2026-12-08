
from sqlalchemy.orm import Session

from app.models import Measurement


def save_measurement(
    db: Session,
    device_id: int,
    result: dict,
) -> Measurement:
    measurement = Measurement(
        device_id=device_id,
        status=result["status"],
        latency_ms=result["latency_ms"],
        packet_loss_percent=result["packet_loss_percent"],
    )

    db.add(measurement)
    db.commit()
    db.refresh(measurement)

    return measurement
