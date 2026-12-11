from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Incident
from app.models.device import Device
from app.models.application import Application
from app.models.topology import TopologyConnection


CORRELATION_WINDOW_MINUTES = 5
SOURCE_TYPES = {"network", "application", "server"}


def build_topology_components(connections):
    adjacency = {}

    for connection in connections:
        source = connection.source_device_id
        target = connection.target_device_id

        adjacency.setdefault(source, set()).add(target)
        adjacency.setdefault(target, set()).add(source)

    components = {}
    component_number = 0

    for device_id in adjacency:
        if device_id in components:
            continue

        component_number += 1
        stack = [device_id]

        while stack:
            current = stack.pop()

            if current in components:
                continue

            components[current] = component_number
            stack.extend(adjacency.get(current, set()) - components.keys())

    return components


def identify_root_cause(source_types: set[str], topology_connected: bool):
    if {"network", "application", "server"}.issubset(source_types):
        return (
            "Possible infrastructure-wide issue",
            [
                "Check server CPU, memory, disk and Docker health.",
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

    if topology_connected:
        return (
            "Possible issue affecting connected network devices",
            [
                "Inspect the connected devices and their link status.",
                "Check upstream router or switch connectivity.",
                "Compare latency and packet loss across affected devices.",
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

    if not incidents:
        return []

    connections = db.scalars(select(TopologyConnection)).all()
    topology_components = build_topology_components(connections)

    temporal_groups = []
    current_group = []

    for incident in incidents:
        if not current_group:
            current_group = [incident]
            continue

        if (
            incident.started_at - current_group[0].started_at
            <= timedelta(minutes=CORRELATION_WINDOW_MINUTES)
        ):
            current_group.append(incident)
        else:
            temporal_groups.append(current_group)
            current_group = [incident]

    if current_group:
        temporal_groups.append(current_group)

    results = []

    for group in temporal_groups:
        source_types = {item.source_type for item in group}

        network_device_ids = {
            item.device_id
            for item in group
            if item.source_type == "network" and item.device_id is not None
        }

        component_ids = {
            topology_components[device_id]
            for device_id in network_device_ids
            if device_id in topology_components
        }

        topology_connected = (
            len(network_device_ids) >= 2
            and len(component_ids) == 1
            and len(component_ids) > 0
        )

        if len(source_types) < 2 and not topology_connected:
            continue

        root_cause, suggestions = identify_root_cause(
            source_types, topology_connected
        )

        device_ids = {
            item.device_id for item in group if item.device_id is not None
        }
        application_ids = {
            item.application_id
            for item in group
            if item.application_id is not None
        }

        devices = (
            db.scalars(select(Device).where(Device.id.in_(device_ids))).all()
            if device_ids else []
        )

        applications = (
            db.scalars(
                select(Application).where(Application.id.in_(application_ids))
            ).all()
            if application_ids else []
        )

        if {"network", "application", "server"}.issubset(source_types):
            confidence = 90
        elif {"network", "application"}.issubset(source_types):
            confidence = 85
        elif {"application", "server"}.issubset(source_types):
            confidence = 82
        elif {"network", "server"}.issubset(source_types):
            confidence = 80
        elif topology_connected:
            confidence = 75
        else:
            confidence = 60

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
                "confidence_score": confidence,
                "correlation_basis": [
                    "Events detected within a 5-minute time window",
                    *(
                        ["Affected network devices are connected in topology"]
                        if topology_connected else []
                    ),
                ],
                "impacted_devices": [
                    {
                        "id": device.id,
                        "name": device.name,
                        "ip_address": device.ip_address,
                    }
                    for device in devices
                ],
                "impacted_applications": [
                    {
                        "id": application.id,
                        "name": application.name,
                    }
                    for application in applications
                ],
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
