from datetime import datetime

from pydantic import BaseModel, ConfigDict


class NotificationSettingsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    master_enabled: bool
    email_enabled: bool
    telegram_enabled: bool
    updated_at: datetime


class NotificationSettingsUpdate(BaseModel):
    master_enabled: bool | None = None
    email_enabled: bool | None = None
    telegram_enabled: bool | None = None


class NotificationTestRequest(BaseModel):
    channel: str
