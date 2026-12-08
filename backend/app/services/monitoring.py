
from sqlalchemy.orm import Session

from app.models import Device
from app.services.measurement import save_measurement
from app.services.monitor import check_host


def monitor_device(db: Session, device_id: int) -> dict:
    device = db.get(Device, device_id)

    if device is None:
        return {
            "error": "Device not found",
            "device_id": device_id,
        }

    if not device.is_enabled:
        return {
            "status": "skipped",
            "device_id": device_id,
            "message": "Device monitoring is disabled",
        }

    result = check_host(device.ip_address)

    measurement = save_measurement(
        db=db,
        device_id=device.id,
        result=result,
    )

    return {
        "device_id": device.id,
        "device_name": device.name,
        "status": measurement.status,
        "latency_ms": measurement.latency_ms,
        "packet_loss_percent": measurement.packet_loss_percent,
        "checked_at": measurement.checked_at.isoformat(),
    }
