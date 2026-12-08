
import socket
from datetime import datetime, timezone

import docker
import psutil
from sqlalchemy.orm import Session

from app.models import ServerMeasurement


def collect_server_metrics() -> dict:
    """Collect actual server CPU, RAM, disk and Docker metrics."""

    cpu_percent = psutil.cpu_percent(interval=1)

    memory = psutil.virtual_memory()
    disk = psutil.disk_usage("/")

    container_details = []
    docker_status = "connected"
    containers_running = 0
    containers_stopped = 0

    try:
        client = docker.from_env()
        client.ping()

        containers = client.containers.list(all=True)

        for container in containers:
            status = container.status

            if status == "running":
                containers_running += 1
            else:
                containers_stopped += 1

            health = (
                container.attrs.get("State", {})
                .get("Health", {})
                .get("Status")
            )

            container_details.append({
                "name": container.name,
                "image": container.image.tags,
                "status": status,
                "health": health or "not configured",
            })

        client.close()

    except docker.errors.DockerException as error:
        docker_status = "unavailable"
        print(f"Docker monitoring unavailable: {error}")

    return {
        "hostname": socket.gethostname(),
        "cpu_percent": cpu_percent,
        "memory_percent": memory.percent,
        "memory_used_mb": round(memory.used / (1024 ** 2), 2),
        "memory_total_mb": round(memory.total / (1024 ** 2), 2),
        "disk_percent": disk.percent,
        "disk_used_gb": round(disk.used / (1024 ** 3), 2),
        "disk_total_gb": round(disk.total / (1024 ** 3), 2),
        "docker_status": docker_status,
        "containers_running": containers_running,
        "containers_stopped": containers_stopped,
        "container_details": container_details,
        "checked_at": datetime.now(timezone.utc),
    }


def monitor_server(db: Session) -> dict:
    """Collect and store server measurements in PostgreSQL."""

    metrics = collect_server_metrics()

    measurement = ServerMeasurement(**metrics)

    try:
        db.add(measurement)
        db.commit()
        db.refresh(measurement)

    except Exception:
        db.rollback()
        raise

    return {
        "id": measurement.id,
        **metrics,
    }
