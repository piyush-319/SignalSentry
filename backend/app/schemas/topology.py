from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class TopologyPositionUpdate(BaseModel):
    x: float = Field(ge=-100000, le=100000)
    y: float = Field(ge=-100000, le=100000)


class TopologyConnectionCreate(BaseModel):
    source_device_id: int = Field(gt=0)
    target_device_id: int = Field(gt=0)
    connection_type: str = Field(default="ethernet", min_length=1, max_length=30)
    label: str | None = Field(default=None, max_length=100)


class TopologyPositionResponse(BaseModel):
    x: float
    y: float


class TopologyNodeResponse(BaseModel):
    id: int
    name: str
    hostname: str
    ip_address: str
    device_type: str
    is_enabled: bool
    position: TopologyPositionResponse | None
    status: str
    latency_ms: float | None
    packet_loss_percent: float | None
    checked_at: datetime | None


class TopologyConnectionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    source_device_id: int
    target_device_id: int
    connection_type: str
    label: str | None
    created_at: datetime


class TopologyResponse(BaseModel):
    nodes: list[TopologyNodeResponse]
    connections: list[TopologyConnectionResponse]
