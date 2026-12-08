from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class ApplicationCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    url: HttpUrl

    application_type: Literal["website", "api"] = "website"
    http_method: Literal["GET", "HEAD"] = "GET"

    expected_status_code: int = Field(default=200, ge=100, le=599)
    check_interval_seconds: int = Field(default=60, ge=30, le=3600)
    timeout_seconds: int = Field(default=10, ge=1, le=60)

    is_enabled: bool = True


class ApplicationUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    url: HttpUrl | None = None

    application_type: Literal["website", "api"] | None = None
    http_method: Literal["GET", "HEAD"] | None = None

    expected_status_code: int | None = Field(default=None, ge=100, le=599)
    check_interval_seconds: int | None = Field(default=None, ge=30, le=3600)
    timeout_seconds: int | None = Field(default=None, ge=1, le=60)

    is_enabled: bool | None = None


class ApplicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    url: str
    application_type: str
    http_method: str
    expected_status_code: int
    check_interval_seconds: int
    timeout_seconds: int
    is_enabled: bool
    created_at: datetime
    updated_at: datetime

class ApplicationMeasurementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    application_id: int
    status: str
    http_status_code: int | None
    response_time_ms: float | None
    error_message: str | None
    checked_at: datetime
