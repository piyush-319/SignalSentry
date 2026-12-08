from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.models import Application
from app.schemas.application import (
    ApplicationCreate,
    ApplicationResponse,
    ApplicationUpdate,)
from app.services.application_monitoring import monitor_application
from fastapi import Query
from sqlalchemy import desc
from app.models import ApplicationMeasurement
from app.schemas.application import ApplicationMeasurementResponse

router = APIRouter(prefix="/api/applications", tags=["Applications"])
@router.post(
    "/",
    response_model=ApplicationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_application(
    payload: ApplicationCreate,
    db: Session = Depends(get_db),
):
    application = Application(**payload.model_dump(mode="json"))

    db.add(application)
    db.commit()
    db.refresh(application)

    return application


@router.get("/", response_model=list[ApplicationResponse])
def list_applications(db: Session = Depends(get_db)):
    return db.scalars(select(Application).order_by(Application.id)).all()


@router.get("/{application_id}", response_model=ApplicationResponse)
def get_application(
    application_id: int,
    db: Session = Depends(get_db),
):
    application = db.get(Application, application_id)

    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")

    return application


@router.patch("/{application_id}", response_model=ApplicationResponse)
def update_application(
    application_id: int,
    payload: ApplicationUpdate,
    db: Session = Depends(get_db),
):
    application = db.get(Application, application_id)

    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")

    changes = payload.model_dump(exclude_unset=True, mode="json")

    for field, value in changes.items():
        setattr(application, field, value)

    db.commit()
    db.refresh(application)

    return application


@router.delete(
    "/{application_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_application(
    application_id: int,
    db: Session = Depends(get_db),
):
    application = db.get(Application, application_id)

    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")

    db.delete(application)
    db.commit()

    return None
@router.post("/{application_id}/check")
def check_application_now(
    application_id: int,
    db: Session = Depends(get_db),
):
    result = monitor_application(db, application_id)

    if result.get("error") == "Application not found":
        raise HTTPException(status_code=404, detail="Application not found")

    return result

@router.get(
    "/{application_id}/history",
    response_model=list[ApplicationMeasurementResponse],
)
def get_application_history(
    application_id: int,
    limit: int = Query(default=50, ge=1, le=500),
    db: Session = Depends(get_db),
):
    application = db.get(Application, application_id)

    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")

    query = (
        select(ApplicationMeasurement)
        .where(ApplicationMeasurement.application_id == application_id)
        .order_by(desc(ApplicationMeasurement.checked_at))
        .limit(limit)
    )

    return db.scalars(query).all()
