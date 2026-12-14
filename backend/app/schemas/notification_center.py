from datetime import datetime

from pydantic import BaseModel

from app.schemas.alert import AlertResponse


class NotificationItem(AlertResponse):
    is_read: bool
    read_at: datetime | None = None


class NotificationUnreadCount(BaseModel):
    unread_count: int
