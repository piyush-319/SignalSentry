
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, desc, func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Incident, NotificationRead
from app.schemas.alert import AlertResponse
from app.schemas.notification_center import NotificationItem, NotificationUnreadCount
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


@router.get("/notifications/unread-count", response_model=NotificationUnreadCount)
def get_notification_unread_count(db: Session = Depends(get_db)):
    count = db.scalar(
        select(func.count())
        .select_from(Incident)
        .outerjoin(NotificationRead, Incident.id == NotificationRead.incident_id)
        .where(NotificationRead.incident_id.is_(None))
    )
    return {"unread_count": count or 0}


@router.get("/notifications", response_model=list[NotificationItem])
def get_notifications(
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    rows = db.execute(
        select(Incident, NotificationRead)
        .outerjoin(NotificationRead, Incident.id == NotificationRead.incident_id)
        .order_by(desc(Incident.started_at))
        .limit(limit)
    ).all()

    return [
        NotificationItem(
            **AlertResponse.model_validate(incident).model_dump(),
            is_read=read_record is not None,
            read_at=read_record.read_at if read_record else None,
        )
        for incident, read_record in rows
    ]


@router.patch("/notifications/{alert_id}/read")
def mark_notification_read(alert_id: int, db: Session = Depends(get_db)):
    incident = db.get(Incident, alert_id)
    if incident is None:
        raise HTTPException(status_code=404, detail="Notification not found")

    if db.get(NotificationRead, alert_id) is None:
        db.add(NotificationRead(incident_id=alert_id))
        db.commit()

    return {"success": True, "incident_id": alert_id}


@router.patch("/notifications/read-all")
def mark_all_notifications_read(db: Session = Depends(get_db)):
    incident_ids = db.scalars(select(Incident.id)).all()
    added = 0

    for incident_id in incident_ids:
        if db.get(NotificationRead, incident_id) is None:
            db.add(NotificationRead(incident_id=incident_id))
            added += 1

    if added:
        db.commit()

    return {"success": True, "marked_read": added}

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
