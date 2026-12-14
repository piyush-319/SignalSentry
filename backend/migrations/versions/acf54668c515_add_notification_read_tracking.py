"""add notification read tracking

Revision ID: acf54668c515
Revises: 46bbeef3cc5f
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "acf54668c515"
down_revision: Union[str, Sequence[str], None] = "46bbeef3cc5f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "notification_reads",
        sa.Column(
            "incident_id",
            sa.Integer(),
            sa.ForeignKey("incidents.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "read_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )


def downgrade() -> None:
    op.drop_table("notification_reads")
