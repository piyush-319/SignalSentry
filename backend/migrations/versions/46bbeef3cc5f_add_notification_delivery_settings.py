"""add notification delivery settings

Revision ID: 46bbeef3cc5f
Revises: 4127c8b01bef
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "46bbeef3cc5f"
down_revision: Union[str, Sequence[str], None] = "4127c8b01bef"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "notification_settings",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "master_enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.true(),
        ),
        sa.Column(
            "email_enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.true(),
        ),
        sa.Column(
            "telegram_enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.true(),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )

    op.execute(
        """
        INSERT INTO notification_settings
            (id, master_enabled, email_enabled, telegram_enabled)
        VALUES (1, TRUE, TRUE, TRUE)
        """
    )


def downgrade() -> None:
    op.drop_table("notification_settings")
