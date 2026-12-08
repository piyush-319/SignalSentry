
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Incident


def dispatch_notification(db: Session, event: dict) -> None:
    """Send notifications without interrupting alert processing."""

    try:
        from app.services.notification_service import (
            send_incident_notification,
        )

        send_incident_notification(db, event)

    except Exception as exc:
        print(f"Notification dispatch failed: {exc}")


def sync_alert(
    db: Session,
    *,
    source_type: str,
    source_id: int | None,
    title: str,
    description: str,
    severity: str | None,
) -> dict | None:
    """
    Create, update or resolve an alert.
    Notify only when an incident is created, severity changes or resolves.
    """

    alert_key = (
        f"{source_type}:{source_id or 'server'}:"
        f"{title.lower().replace(' ', '_')}"
    )

    incident = db.scalar(
        select(Incident).where(
            Incident.alert_key == alert_key,
            Incident.status == "open",
        )
    )

    if severity is None:
        if incident:
            event = {
                "event": "resolved",
                "incident_id": incident.id,
                "source_type": source_type,
                "title": title,
                "severity": incident.severity,
                "description": description,
            }

            incident.status = "resolved"
            incident.resolved_at = datetime.now(timezone.utc)
            db.commit()

            dispatch_notification(db, event)
            return event

        return None

    if incident:
        old_severity = incident.severity

        if (
            old_severity == severity
            and incident.description == description
        ):
            return None

        incident.severity = severity
        incident.description = description
        db.commit()

        if old_severity != severity:
            event = {
                "event": "updated",
                "incident_id": incident.id,
                "source_type": source_type,
                "title": title,
                "severity": severity,
                "previous_severity": old_severity,
                "description": description,
            }

            dispatch_notification(db, event)
            return event

        return None

    incident = Incident(
        source_type=source_type,
        device_id=source_id if source_type == "network" else None,
        application_id=source_id if source_type == "application" else None,
        alert_key=alert_key,
        title=title,
        description=description,
        severity=severity,
        status="open",
    )

    db.add(incident)
    db.commit()
    db.refresh(incident)

    event = {
        "event": "created",
        "incident_id": incident.id,
        "source_type": source_type,
        "title": title,
        "severity": severity,
        "description": description,
    }

    dispatch_notification(db, event)
    return event


def evaluate_network_alerts(db: Session, result: dict) -> None:
    device_id = result["device_id"]
    status = result["status"]
    latency = result.get("latency_ms")
    packet_loss = result.get("packet_loss_percent")

    sync_alert(
        db,
        source_type="network",
        source_id=device_id,
        title="Device Offline",
        description=f"Network device {result.get('device_name')} is offline.",
        severity="critical" if status != "online" else None,
    )

    if status == "online":
        sync_alert(
            db,
            source_type="network",
            source_id=device_id,
            title="High Latency",
            description=f"Device latency is {latency} ms.",
            severity=(
                "critical" if latency is not None and latency >= 250
                else "warning" if latency is not None and latency >= 100
                else None
            ),
        )

        sync_alert(
            db,
            source_type="network",
            source_id=device_id,
            title="High Packet Loss",
            description=f"Packet loss is {packet_loss}%.",
            severity=(
                "critical" if packet_loss is not None and packet_loss >= 10
                else "warning" if packet_loss is not None and packet_loss >= 2
                else None
            ),
        )


def evaluate_application_alerts(db: Session, result: dict) -> None:
    application_id = result["application_id"]
    status = result["status"]
    response_time = result.get("response_time_ms")

    sync_alert(
        db,
        source_type="application",
        source_id=application_id,
        title="Application Unavailable",
        description=(
            f"{result.get('application_name')} is unavailable. "
            f"HTTP status: {result.get('http_status_code')}. "
            f"Error: {result.get('error_message')}"
        ),
        severity="critical" if status != "online" else None,
    )

    sync_alert(
        db,
        source_type="application",
        source_id=application_id,
        title="High Response Time",
        description=f"Response time is {response_time} ms.",
        severity=(
            "critical" if response_time is not None and response_time >= 3000
            else "warning" if response_time is not None and response_time >= 1000
            else None
        ) if status == "online" else None,
    )


def evaluate_server_alerts(db: Session, result: dict) -> None:
    checks = [
        ("High CPU Usage", result.get("cpu_percent"), 80, 90),
        ("High Memory Usage", result.get("memory_percent"), 80, 90),
        ("High Disk Usage", result.get("disk_percent"), 80, 90),
    ]

    for title, value, warning, critical in checks:
        sync_alert(
            db,
            source_type="server",
            source_id=None,
            title=title,
            description=f"{title}: {value}%.",
            severity=(
                "critical" if value is not None and value >= critical
                else "warning" if value is not None and value >= warning
                else None
            ),
        )

    sync_alert(
        db,
        source_type="server",
        source_id=None,
        title="Docker Unavailable",
        description="Docker monitoring is unavailable on the server.",
        severity=(
            "critical"
            if result.get("docker_status") != "connected"
            else None
        ),
    )
