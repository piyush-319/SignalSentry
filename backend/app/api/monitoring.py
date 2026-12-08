from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.models import Device, Measurement
from app.services.monitoring import monitor_device

router = APIRouter(prefix="/api/monitoring", tags=["Monitoring"])


@router.post("/devices/{device_id}/check")
def check_device(device_id: int, db: Session = Depends(get_db)):
    result = monitor_device(db, device_id)

    if result.get("error"):
        raise HTTPException(status_code=404, detail=result["error"])

    return result


@router.get("/devices/{device_id}/history")
def get_device_history(
    device_id: int,
    limit: int = Query(default=50, ge=1, le=500),
    db: Session = Depends(get_db),
):
    device = db.get(Device, device_id)

    if device is None:
        raise HTTPException(status_code=404, detail="Device not found")

    statement = (
        select(Measurement)
        .where(Measurement.device_id == device_id)
        .order_by(Measurement.checked_at.desc())
        .limit(limit)
    )

    measurements = db.scalars(statement).all()

    return [
        {
            "id": item.id,
            "device_id": item.device_id,
            "status": item.status,
            "latency_ms": item.latency_ms,
            "packet_loss_percent": item.packet_loss_percent,
            "bandwidth_mbps": item.bandwidth_mbps,
            "checked_at": item.checked_at.isoformat(),
        }
        for item in measurements
    ]
