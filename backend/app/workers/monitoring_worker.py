
from datetime import datetime, timezone

from apscheduler.schedulers.blocking import BlockingScheduler
from sqlalchemy import select

from app.core.database import SessionLocal
from app.models import Device, Application
from app.services.monitoring import monitor_device
from app.services.application_monitoring import monitor_application
from app.services.server_monitoring import monitor_server
from app.services.alert_engine import (
    evaluate_network_alerts,
    evaluate_application_alerts,
    evaluate_server_alerts,
)


application_last_checked = {}
network_last_checked = None
server_last_checked = None


def run_monitoring_cycle():
    global network_last_checked, server_last_checked

    db = SessionLocal()

    try:
        current_time = datetime.now(timezone.utc)

        # Network Monitoring + Alerts
        if (
            network_last_checked is None
            or (current_time - network_last_checked).total_seconds() >= 60
        ):
            devices = db.scalars(
                select(Device).where(Device.is_enabled.is_(True))
            ).all()

            print(f"Starting network monitoring for {len(devices)} devices")

            for device in devices:
                try:
                    result = monitor_device(db, device.id)
                    print(result)

                    if "error" not in result and result.get("status") != "skipped":
                        evaluate_network_alerts(db, result)

                except Exception as error:
                    db.rollback()
                    print(f"Network monitoring failed for device {device.id}: {error}")

            network_last_checked = current_time

        # Application Monitoring + Alerts
        applications = db.scalars(
            select(Application).where(Application.is_enabled.is_(True))
        ).all()

        print(f"Checking application schedules for {len(applications)} applications")

        for application in applications:
            try:
                last_checked = application_last_checked.get(application.id)
                interval = application.check_interval_seconds

                if (
                    last_checked is None
                    or (current_time - last_checked).total_seconds() >= interval
                ):
                    result = monitor_application(db, application.id)
                    print(result)

                    if "error" not in result and result.get("status") != "skipped":
                        evaluate_application_alerts(db, result)

                    application_last_checked[application.id] = datetime.now(
                        timezone.utc
                    )

            except Exception as error:
                db.rollback()
                print(f"Application monitoring failed for {application.id}: {error}")

        # Server Monitoring + Alerts
        if (
            server_last_checked is None
            or (current_time - server_last_checked).total_seconds() >= 60
        ):
            try:
                result = monitor_server(db)
                print(f"Server monitoring result: {result}")

                evaluate_server_alerts(db, result)

                server_last_checked = datetime.now(timezone.utc)

            except Exception as error:
                db.rollback()
                print(f"Server monitoring failed: {error}")

    finally:
        db.close()


if __name__ == "__main__":
    scheduler = BlockingScheduler(timezone="UTC")

    scheduler.add_job(
        run_monitoring_cycle,
        trigger="interval",
        seconds=10,
        id="signalsentry_monitoring",
        max_instances=1,
        coalesce=True,
    )

    print("SignalSentry monitoring worker started.")
    print("Network monitoring interval: 60 seconds.")
    print("Server monitoring interval: 60 seconds.")
    print("Application monitoring: configured intervals.")

    run_monitoring_cycle()
    scheduler.start()
