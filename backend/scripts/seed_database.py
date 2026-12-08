
from sqlalchemy import select

from app.core.database import SessionLocal
from app.models import DeviceGroup, MonitoringConfig


DEFAULT_DEVICE_GROUPS = [
    {
        "name": "Routers",
        "description": "Network routers and gateway devices",
    },
    {
        "name": "Switches",
        "description": "Managed and unmanaged network switches",
    },
    {
        "name": "Servers",
        "description": "Physical and virtual servers",
    },
    {
        "name": "Endpoints",
        "description": "Computers, laptops and other endpoint devices",
    },
    {
        "name": "Public Targets",
        "description": "Public IP addresses and internet services",
    },
    {
        "name": "Private Network",
        "description": "Authorized private network devices",
    },
]


def seed_database():
    with SessionLocal() as session:
        try:
            for group_data in DEFAULT_DEVICE_GROUPS:
                existing_group = session.scalar(
                    select(DeviceGroup).where(
                        DeviceGroup.name == group_data["name"]
                    )
                )

                if existing_group is None:
                    session.add(DeviceGroup(**group_data))

            config = session.scalar(select(MonitoringConfig).limit(1))

            if config is None:
                session.add(MonitoringConfig())

            session.commit()
            print("SignalSentry database initialized successfully.")

        except Exception:
            session.rollback()
            raise


if __name__ == "__main__":
    seed_database()
