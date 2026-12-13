from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import NotificationRecipient, NotificationSetting
from app.schemas.notification import (
    NotificationTestRequest,
    NotificationSettingsResponse,
    NotificationSettingsUpdate,
)

router = APIRouter(
    prefix="/api/notifications",
    tags=["Notifications"],
)


def get_or_create_settings(db: Session) -> NotificationSetting:
    settings = db.scalar(
        select(NotificationSetting).where(NotificationSetting.id == 1)
    )

    if settings is None:
        settings = NotificationSetting(
            id=1,
            master_enabled=True,
            email_enabled=True,
            telegram_enabled=True,
        )
        db.add(settings)
        db.commit()
        db.refresh(settings)

    return settings


@router.get("/settings", response_model=NotificationSettingsResponse)
def get_notification_settings(db: Session = Depends(get_db)):
    return get_or_create_settings(db)


@router.patch("/settings", response_model=NotificationSettingsResponse)
def update_notification_settings(
    payload: NotificationSettingsUpdate,
    db: Session = Depends(get_db),
):
    settings = get_or_create_settings(db)

    updates = payload.model_dump(exclude_unset=True)

    for field, value in updates.items():
        if value is not None:
            setattr(settings, field, value)

    db.commit()
    db.refresh(settings)

    return settings


@router.post("/test")
def test_notification(
    payload: NotificationTestRequest,
    db: Session = Depends(get_db),
):
    channel = payload.channel.lower().strip()

    if channel not in {"email", "telegram"}:
        raise HTTPException(
            status_code=400,
            detail="Channel must be email or telegram",
        )

    settings = get_or_create_settings(db)

    if not settings.master_enabled:
        raise HTTPException(
            status_code=400,
            detail="Notifications are globally disabled",
        )

    if channel == "email" and not settings.email_enabled:
        raise HTTPException(
            status_code=400,
            detail="Email notifications are disabled",
        )

    if channel == "telegram" and not settings.telegram_enabled:
        raise HTTPException(
            status_code=400,
            detail="Telegram notifications are disabled",
        )

    recipients = db.scalars(
        select(NotificationRecipient).where(
            NotificationRecipient.is_active.is_(True)
        )
    ).all()

    if channel == "email":
        targets = [r.email for r in recipients if r.email]
        if not targets:
            raise HTTPException(status_code=404, detail="No active email recipient")

        subject = "SignalSentry: Test Notification"
        body = "SignalSentry email notification test successful."

        from app.services.notification_service import send_email_notification

        sent = 0
        for target in targets:
            try:
                send_email_notification(target, subject, body)
                sent += 1
            except Exception:
                continue

    else:
        targets = [r.telegram_chat_id for r in recipients if r.telegram_chat_id]
        if not targets:
            raise HTTPException(status_code=404, detail="No active Telegram recipient")

        from app.services.notification_service import send_telegram_notification

        sent = 0
        for target in targets:
            try:
                send_telegram_notification(
                    target,
                    "SignalSentry Telegram notification test successful.",
                )
                sent += 1
            except Exception:
                continue

    if sent == 0:
        raise HTTPException(
            status_code=502,
            detail=f"{channel.title()} test notification failed",
        )

    return {
        "status": "success",
        "channel": channel,
        "sent": sent,
        "message": f"Test notification sent successfully via {channel}",
    }
