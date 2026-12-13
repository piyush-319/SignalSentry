
import os
import ssl
import smtplib
from email.message import EmailMessage

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import NotificationRecipient, NotificationSetting


def build_notification_message(event: dict) -> tuple[str, str]:
    event_type = event["event"]
    title = event["title"]
    severity = event.get("severity", "unknown").upper()

    if event_type == "created":
        heading = "NEW INCIDENT"
    elif event_type == "updated":
        heading = "INCIDENT SEVERITY CHANGED"
    elif event_type == "resolved":
        heading = "INCIDENT RESOLVED"
    else:
        heading = "INCIDENT UPDATE"

    subject = f"SignalSentry: {heading} - {title}"

    body = (
        f"{heading}\n\n"
        f"Incident ID: {event.get('incident_id')}\n"
        f"Title: {title}\n"
        f"Source: {event.get('source_type')}\n"
        f"Severity: {severity}\n"
        f"Description: {event.get('description', 'No description')}\n"
    )

    if event.get("previous_severity"):
        body += (
            f"Previous severity: "
            f"{event['previous_severity'].upper()}\n"
        )

    return subject, body


def send_email_notification(
    recipient_email: str,
    subject: str,
    body: str,
) -> None:
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "465"))
    smtp_username = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")
    sender_email = os.getenv("SMTP_FROM_EMAIL") or smtp_username

    if not all([
        smtp_host,
        smtp_username,
        smtp_password,
        sender_email,
    ]):
        raise RuntimeError("SMTP configuration is missing.")

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = sender_email
    message["To"] = recipient_email
    message.set_content(body)

    context = ssl.create_default_context()

    if smtp_port == 465:
        with smtplib.SMTP_SSL(
            smtp_host,
            smtp_port,
            context=context,
            timeout=15,
        ) as server:
            server.login(smtp_username, smtp_password)
            server.send_message(message)
    else:
        with smtplib.SMTP(
            smtp_host,
            smtp_port,
            timeout=15,
        ) as server:
            server.ehlo()
            server.starttls(context=context)
            server.ehlo()
            server.login(smtp_username, smtp_password)
            server.send_message(message)


def send_telegram_notification(
    chat_id: str,
    body: str,
) -> None:
    bot_token = os.getenv("TELEGRAM_BOT_TOKEN")

    if not bot_token:
        raise RuntimeError("Telegram bot token is missing.")

    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"

    response = httpx.post(
        url,
        json={
            "chat_id": chat_id,
            "text": f"SignalSentry Alert\n\n{body}",
        },
        timeout=15,
    )

    response.raise_for_status()


def send_incident_notification(
    db: Session,
    event: dict,
) -> None:
    """
    Send incident notifications according to persistent channel settings.
    Notification failures do not affect incident database records.
    """

    try:
        settings = db.get(NotificationSetting, 1)

        # Preserve the existing behavior if settings are not initialized.
        master_enabled = settings.master_enabled if settings else True
        email_enabled = settings.email_enabled if settings else True
        telegram_enabled = settings.telegram_enabled if settings else True

        if not master_enabled:
            print("Notifications disabled globally.")
            return

        if not email_enabled and not telegram_enabled:
            print("All notification channels are disabled.")
            return

        recipients = db.scalars(
            select(NotificationRecipient).where(
                NotificationRecipient.is_active.is_(True)
            )
        ).all()

        if not recipients:
            print("No active notification recipients configured.")
            return

        subject, body = build_notification_message(event)

        for recipient in recipients:
            if email_enabled and recipient.email:
                try:
                    send_email_notification(
                        recipient.email,
                        subject,
                        body,
                    )
                    print(
                        f"Email notification sent to {recipient.email}"
                    )
                except Exception as exc:
                    print(f"Email notification failed: {exc}")

            if telegram_enabled and recipient.telegram_chat_id:
                try:
                    send_telegram_notification(
                        recipient.telegram_chat_id,
                        body,
                    )
                    print(
                        "Telegram notification sent to "
                        f"{recipient.telegram_chat_id}"
                    )
                except Exception as exc:
                    print(f"Telegram notification failed: {exc}")

    except Exception as exc:
        print(f"Notification service error: {exc}")
