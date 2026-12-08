
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, desc
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import ServerMeasurement
from app.schemas.server import ServerMeasurementResponse
from app.services.server_monitoring import monitor_server


router = APIRouter(
    prefix="/api/server",
    tags=["Server Monitoring"],
)


@router.post("/check", response_model=ServerMeasurementResponse)
def check_server(db: Session = Depends(get_db)):
    try:
        return monitor_server(db)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Server monitoring failed: {str(error)}",
        )


@router.get("/latest", response_model=ServerMeasurementResponse)
def get_latest_server_measurement(
    db: Session = Depends(get_db),
):
    measurement = db.scalar(
        select(ServerMeasurement).order_by(
            desc(ServerMeasurement.checked_at)
        )
    )

    if measurement is None:
        raise HTTPException(
            status_code=404,
            detail="No server measurements found.",
        )

    return measurement


@router.get("/history", response_model=list[ServerMeasurementResponse])
def get_server_history(
    limit: int = Query(default=50, ge=1, le=500),
    db: Session = Depends(get_db),
):
    measurements = db.scalars(
        select(ServerMeasurement)
        .order_by(desc(ServerMeasurement.checked_at))
        .limit(limit)
    ).all()

    return measurements
