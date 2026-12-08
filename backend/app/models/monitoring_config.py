from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, Integer
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class MonitoringConfig(Base):
    __tablename__ = "monitoring_configurations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    check_interval_seconds: Mapped[int] = mapped_column(
        Integer, default=60, nullable=False
    )

    latency_warning_ms: Mapped[float] = mapped_column(
        Float, default=100.0, nullable=False
    )

    latency_critical_ms: Mapped[float] = mapped_column(
        Float, default=250.0, nullable=False
    )

    packet_loss_warning_percent: Mapped[float] = mapped_column(
        Float, default=2.0, nullable=False
    )

    packet_loss_critical_percent: Mapped[float] = mapped_column(
        Float, default=10.0, nullable=False
    )

    incident_cooldown_seconds: Mapped[int] = mapped_column(
        Integer, default=300, nullable=False
    )

    history_retention_days: Mapped[int] = mapped_column(
        Integer, default=30, nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
