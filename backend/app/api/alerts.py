
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, desc
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Incident
from app.schemas.alert import AlertResponse
from app.services.incident_correlation import get_correlated_incidents

router = APIRouter(
    prefix="/api/alerts",
    tags=["Alerts"],
)


@router.get("/", response_model=list[AlertResponse])
def get_alerts(
    status: str | None = Query(default=None),
    severity: str | None = Query(default=None),
    source_type: str | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=500),
    db: Session = Depends(get_db),
):
    query = select(Incident)

    if status:
        query = query.where(Incident.status == status.lower())

    if severity:
        query = query.where(Incident.severity == severity.lower())

    if source_type:
        query = query.where(Incident.source_type == source_type.lower())

    return db.scalars(
        query.order_by(desc(Incident.started_at)).limit(limit)
    ).all()

@router.get("/correlations")
def get_alert_correlations(
    db: Session = Depends(get_db),
):
    return get_correlated_incidents(db)

@router.get("/{alert_id}", response_model=AlertResponse)
def get_alert(
    alert_id: int,
    db: Session = Depends(get_db),
):
    alert = db.get(Incident, alert_id)

    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")

    return alert


@router.patch("/{alert_id}/resolve", response_model=AlertResponse)
def resolve_alert(
    alert_id: int,
    db: Session = Depends(get_db),
):
    alert = db.get(Incident, alert_id)

    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")

    if alert.status != "resolved":
        alert.status = "resolved"
        alert.resolved_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(alert)

    return alert
