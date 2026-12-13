from fastapi import FastAPI, HTTPException
from app.api.devices import router as devices_router
from app.api.monitoring import router as monitoring_router
from app.core.database import check_database
from app.api.applications import router as applications_router
from app.api.server import router as server_router
from app.api.alerts import router as alerts_router
from app.api.devops import router as devops_router
from app.api.topology import router as topology_router
from app.api.notifications import router as notifications_router
app = FastAPI(
    title="SignalSentry API",
    description="Telecom Network Monitoring and DevOps Platform",
    version="1.0.0",
)
app.include_router(devices_router)
app.include_router(monitoring_router)
app.include_router(applications_router)
app.include_router(server_router)
app.include_router(alerts_router)
app.include_router(devops_router)
app.include_router(topology_router)
app.include_router(notifications_router)

@app.get("/")
def root():
    return {
        "project": "SignalSentry",
        "status": "online",
        "message": "Network Monitoring API is running",
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/health/database")
def database_health():
    try:
        if check_database():
            return {"database": "connected", "status": "healthy"}

        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        )
