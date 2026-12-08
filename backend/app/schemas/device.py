
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, IPvAnyAddress


class DeviceCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    hostname: str = Field(min_length=1, max_length=255)
    ip_address: IPvAnyAddress
    device_type: str = Field(min_length=1, max_length=50)
    monitoring_method: str = Field(default="icmp", max_length=20)
    group_id: int | None = None
    is_enabled: bool = True


class DeviceUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    hostname: str | None = Field(default=None, min_length=1, max_length=255)
    ip_address: IPvAnyAddress | None = None
    device_type: str | None = Field(default=None, min_length=1, max_length=50)
    monitoring_method: str | None = Field(default=None, max_length=20)
    group_id: int | None = None
    is_enabled: bool | None = None


class DeviceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    hostname: str
    ip_address: str
    device_type: str
    monitoring_method: str
    group_id: int | None
    is_enabled: bool
    created_at: datetime
    updated_at: datetime
