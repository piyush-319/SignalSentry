from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Application(Base):
    __tablename__ = "applications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    url: Mapped[str] = mapped_column(String(2048), nullable=False)

    application_type: Mapped[str] = mapped_column(
        String(20), default="website", nullable=False
    )

    http_method: Mapped[str] = mapped_column(
        String(10), default="GET", nullable=False
    )

    expected_status_code: Mapped[int] = mapped_column(
        Integer, default=200, nullable=False
    )

    check_interval_seconds: Mapped[int] = mapped_column(
        Integer, default=60, nullable=False
    )

    timeout_seconds: Mapped[int] = mapped_column(
        Integer, default=10, nullable=False
    )

    is_enabled: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
