from fastapi import APIRouter, HTTPException

from app.services.server_monitoring import collect_server_metrics


router = APIRouter(
    prefix="/api/devops",
    tags=["DevOps Monitoring"],
)


@router.get("/docker")
def get_docker_status():
    try:
        metrics = collect_server_metrics()

        return {
            "docker_status": metrics["docker_status"],
            "containers_running": metrics["containers_running"],
            "containers_stopped": metrics["containers_stopped"],
            "container_details": metrics["container_details"],
            "checked_at": metrics["checked_at"],
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Docker monitoring failed: {str(error)}",
        )
