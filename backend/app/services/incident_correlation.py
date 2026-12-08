from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Incident


CORRELATION_WINDOW_MINUTES = 5

SOURCE_TYPES = {"network", "application", "server"}


def identify_root_cause(source_types: set[str]) -> tuple[str, list[str]]:
    if {"network", "application", "server"}.issubset(source_types):
        return (
            "Possible infrastructure-wide issue",
            [
                "Check server resource utilization and Docker health.",
                "Verify network connectivity and packet loss.",
                "Check application availability and response times.",
            ],
        )

    if {"network", "application"}.issubset(source_types):
        return (
            "Possible network connectivity issue affecting applications",
            [
                "Check router and network device availability.",
                "Inspect latency and packet loss.",
                "Verify application endpoint connectivity.",
            ],
        )

    if {"application", "server"}.issubset(source_types):
        return (
            "Possible server resource or application hosting issue",
            [
                "Check CPU, memory and disk utilization.",
                "Inspect Docker container health.",
                "Review application logs and HTTP responses.",
            ],
        )

    if {"network", "server"}.issubset(source_types):
        return (
            "Possible server or network infrastructure issue",
            [
                "Check server connectivity.",
                "Inspect network device status and latency.",
                "Verify server resource utilization.",
            ],
        )

    return (
        "Multiple related monitoring alerts detected",
        [
            "Inspect the affected monitoring sources.",
            "Compare incident timestamps and recent measurements.",
        ],
    )


def get_correlated_incidents(db: Session) -> list[dict]:
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(minutes=CORRELATION_WINDOW_MINUTES)

    incidents = db.scalars(
        select(Incident)
        .where(
            Incident.status == "open",
            Incident.source_type.in_(SOURCE_TYPES),
            Incident.started_at >= cutoff,
        )
        .order_by(Incident.started_at.asc())
    ).all()

    groups = []
    current_group = []

    for incident in incidents:
        if not current_group:
            current_group = [incident]
            continue

        first_time = current_group[0].started_at

        if incident.started_at - first_time <= timedelta(
            minutes=CORRELATION_WINDOW_MINUTES
        ):
            current_group.append(incident)
        else:
            if len({item.source_type for item in current_group}) >= 2:
                groups.append(current_group)

            current_group = [incident]

    if len({item.source_type for item in current_group}) >= 2:
        groups.append(current_group)

    results = []

    for group in groups:
        source_types = {item.source_type for item in group}
        root_cause, suggestions = identify_root_cause(source_types)

        results.append(
            {
                "incident_count": len(group),
                "source_types": sorted(source_types),
                "severity": (
                    "critical"
                    if any(item.severity == "critical" for item in group)
                    else "warning"
                ),
                "started_at": min(item.started_at for item in group),
                "possible_root_cause": root_cause,
                "troubleshooting_suggestions": suggestions,
                "incidents": [
                    {
                        "id": item.id,
                        "source_type": item.source_type,
                        "title": item.title,
                        "description": item.description,
                        "severity": item.severity,
                        "started_at": item.started_at,
                    }
                    for item in group
                ],
            }
        )

    return results
