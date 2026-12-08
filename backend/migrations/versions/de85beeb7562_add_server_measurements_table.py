
"""add server measurements table

Revision ID: de85beeb7562
Revises: 5d3e5fd2723a
Create Date: 2026-12-04 15:47:34.504822

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'de85beeb7562'
down_revision: Union[str, Sequence[str], None] = '5d3e5fd2723a'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'server_measurements',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('hostname', sa.String(length=255), nullable=False),
        sa.Column('cpu_percent', sa.Float(), nullable=False),
        sa.Column('memory_percent', sa.Float(), nullable=False),
        sa.Column('memory_used_mb', sa.Float(), nullable=False),
        sa.Column('memory_total_mb', sa.Float(), nullable=False),
        sa.Column('disk_percent', sa.Float(), nullable=False),
        sa.Column('disk_used_gb', sa.Float(), nullable=False),
        sa.Column('disk_total_gb', sa.Float(), nullable=False),
        sa.Column('docker_status', sa.String(length=20), nullable=False),
        sa.Column('containers_running', sa.Integer(), nullable=False),
        sa.Column('containers_stopped', sa.Integer(), nullable=False),
        sa.Column('container_details', sa.JSON(), nullable=False),
        sa.Column('checked_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id'),
    )

    op.create_index(
        op.f('ix_server_measurements_id'),
        'server_measurements',
        ['id'],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index(
        op.f('ix_server_measurements_id'),
        table_name='server_measurements',
    )
    op.drop_table('server_measurements')
