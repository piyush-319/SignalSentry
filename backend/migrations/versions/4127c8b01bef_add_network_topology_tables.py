"""add network topology tables

Revision ID: 4127c8b01bef
Revises: 4fe745bc2b8b
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "4127c8b01bef"
down_revision: Union[str, Sequence[str], None] = "4fe745bc2b8b"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "topology_node_positions",
        sa.Column("device_id", sa.Integer(), nullable=False),
        sa.Column("x", sa.Float(), nullable=False),
        sa.Column("y", sa.Float(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(
            ["device_id"], ["devices.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("device_id"),
    )

    op.create_table(
        "topology_connections",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("source_device_id", sa.Integer(), nullable=False),
        sa.Column("target_device_id", sa.Integer(), nullable=False),
        sa.Column(
            "connection_type",
            sa.String(length=30),
            nullable=False,
            server_default="ethernet",
        ),
        sa.Column("label", sa.String(length=100), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "source_device_id != target_device_id",
            name="ck_topology_connection_distinct_devices",
        ),
        sa.ForeignKeyConstraint(
            ["source_device_id"], ["devices.id"], ondelete="CASCADE"
        ),
        sa.ForeignKeyConstraint(
            ["target_device_id"], ["devices.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "source_device_id",
            "target_device_id",
            name="uq_topology_connection_devices",
        ),
    )
    op.create_index(
        "ix_topology_connections_source_device_id",
        "topology_connections",
        ["source_device_id"],
    )
    op.create_index(
        "ix_topology_connections_target_device_id",
        "topology_connections",
        ["target_device_id"],
    )


def downgrade() -> None:
    op.drop_index(
        "ix_topology_connections_target_device_id",
        table_name="topology_connections",
    )
    op.drop_index(
        "ix_topology_connections_source_device_id",
        table_name="topology_connections",
    )
    op.drop_table("topology_connections")
    op.drop_table("topology_node_positions")
