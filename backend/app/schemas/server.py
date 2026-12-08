
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class ServerMeasurementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    hostname: str

    cpu_percent: float

    memory_percent: float
    memory_used_mb: float
    memory_total_mb: float

    disk_percent: float
    disk_used_gb: float
    disk_total_gb: float

    docker_status: str
    containers_running: int
    containers_stopped: int
    container_details: list[dict[str, Any]]

    checked_at: datetime
