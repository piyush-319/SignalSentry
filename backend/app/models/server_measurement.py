from datetime import datetime, timezone

from sqlalchemy import (
    DateTime,
    Float,
    Integer,
    JSON,
    String,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class ServerMeasurement(Base):
    __tablename__ = "server_measurements"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    hostname: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    cpu_percent: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    memory_percent: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    memory_used_mb: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    memory_total_mb: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    disk_percent: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    disk_used_gb: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    disk_total_gb: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    docker_status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    containers_running: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    containers_stopped: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    container_details: Mapped[list] = mapped_column(
        JSON,
        default=list,
        nullable=False,
    )

    checked_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
