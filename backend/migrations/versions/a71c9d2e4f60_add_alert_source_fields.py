"""add alert source fields

Revision ID: a71c9d2e4f60
Revises: de85beeb7562
"""

from alembic import op
import sqlalchemy as sa


revision = "a71c9d2e4f60"
down_revision = "de85beeb7562"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.alter_column(
        "incidents",
        "device_id",
        existing_type=sa.Integer(),
        nullable=True,
    )

    op.add_column(
        "incidents",
        sa.Column(
            "source_type",
            sa.String(length=20),
            nullable=False,
            server_default="network",
        ),
    )

    op.add_column(
        "incidents",
        sa.Column("application_id", sa.Integer(), nullable=True),
    )

    op.add_column(
        "incidents",
        sa.Column("alert_key", sa.String(length=100), nullable=True),
    )

    op.create_foreign_key(
        "fk_incidents_application_id",
        "incidents",
        "applications",
        ["application_id"],
        ["id"],
        ondelete="SET NULL",
    )

    op.create_index(
        "ix_incidents_source_type",
        "incidents",
        ["source_type"],
    )

    op.create_index(
        "ix_incidents_application_id",
        "incidents",
        ["application_id"],
    )

    op.create_index(
        "ix_incidents_alert_key",
        "incidents",
        ["alert_key"],
    )

    op.alter_column(
        "incidents",
        "source_type",
        server_default=None,
    )


def downgrade() -> None:
    op.drop_index("ix_incidents_alert_key", table_name="incidents")
    op.drop_index("ix_incidents_application_id", table_name="incidents")
    op.drop_index("ix_incidents_source_type", table_name="incidents")

    op.drop_constraint(
        "fk_incidents_application_id",
        "incidents",
        type_="foreignkey",
    )

    op.drop_column("incidents", "alert_key")
    op.drop_column("incidents", "application_id")
    op.drop_column("incidents", "source_type")

    op.alter_column(
        "incidents",
        "device_id",
        existing_type=sa.Integer(),
        nullable=False,
    )
