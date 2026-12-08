from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AlertResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    source_type: str
    device_id: int | None
    application_id: int | None
    alert_key: str | None
    title: str
    description: str | None
    severity: str
    status: str
    started_at: datetime
    resolved_at: datetime | None
