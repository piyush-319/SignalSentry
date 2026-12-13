import os

import httpx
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


@router.get("/github-actions")
def get_github_actions():
    repository = os.getenv(
        "GITHUB_REPOSITORY",
        "piyush-319/SignalSentry",
    )

    url = f"https://api.github.com/repos/{repository}/actions/runs"

    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "SignalSentry",
    }

    try:
        response = httpx.get(
            url,
            headers=headers,
            params={"per_page": 10},
            timeout=10.0,
        )
        response.raise_for_status()

        data = response.json()

        runs = [
            {
                "id": run["id"],
                "name": run.get("name"),
                "workflow_name": run.get("display_title"),
                "status": run.get("status"),
                "conclusion": run.get("conclusion"),
                "branch": run.get("head_branch"),
                "event": run.get("event"),
                "run_number": run.get("run_number"),
                "html_url": run.get("html_url"),
                "created_at": run.get("created_at"),
                "updated_at": run.get("updated_at"),
                "run_started_at": run.get("run_started_at"),
                "head_sha": run.get("head_sha"),
            }
            for run in data.get("workflow_runs", [])
        ]

        return {
            "repository": repository,
            "total_count": data.get("total_count", 0),
            "runs": runs,
        }

    except httpx.HTTPStatusError as error:
        raise HTTPException(
            status_code=502,
            detail=f"GitHub API returned status {error.response.status_code}",
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=502,
            detail="Unable to connect to GitHub API",
        )
