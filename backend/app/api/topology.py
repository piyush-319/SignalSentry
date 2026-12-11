from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.models import Device, Measurement
from app.models.topology import TopologyConnection, TopologyNodePosition
from app.schemas.topology import (
    TopologyConnectionCreate,
    TopologyConnectionResponse,
    TopologyNodeResponse,
    TopologyPositionResponse,
    TopologyPositionUpdate,
    TopologyResponse,
)

router = APIRouter(prefix="/api/topology", tags=["Network Topology"])


@router.get("/", response_model=TopologyResponse)
def get_topology(db: Session = Depends(get_db)):
    devices = db.scalars(select(Device).order_by(Device.id)).all()

    positions = {
        item.device_id: item
        for item in db.scalars(select(TopologyNodePosition)).all()
    }

    connections = db.scalars(
        select(TopologyConnection).order_by(TopologyConnection.id)
    ).all()

    latest_measurements = {}
    for device in devices:
        latest_measurements[device.id] = db.scalar(
            select(Measurement)
            .where(Measurement.device_id == device.id)
            .order_by(Measurement.checked_at.desc(), Measurement.id.desc())
            .limit(1)
        )

    nodes = []
    for device in devices:
        position = positions.get(device.id)
        measurement = latest_measurements[device.id]

        nodes.append(
            TopologyNodeResponse(
                id=device.id,
                name=device.name,
                hostname=device.hostname,
                ip_address=device.ip_address,
                device_type=device.device_type,
                is_enabled=device.is_enabled,
                position=(
                    TopologyPositionResponse(x=position.x, y=position.y)
                    if position else None
                ),
                status=(
                    measurement.status
                    if measurement else "unknown"
                ),
                latency_ms=measurement.latency_ms if measurement else None,
                packet_loss_percent=(
                    measurement.packet_loss_percent if measurement else None
                ),
                checked_at=measurement.checked_at if measurement else None,
            )
        )

    return TopologyResponse(nodes=nodes, connections=connections)


@router.put("/nodes/{device_id}/position")
def update_node_position(
    device_id: int,
    payload: TopologyPositionUpdate,
    db: Session = Depends(get_db),
):
    if db.get(Device, device_id) is None:
        raise HTTPException(status_code=404, detail="Device not found")

    position = db.get(TopologyNodePosition, device_id)

    if position is None:
        position = TopologyNodePosition(device_id=device_id, **payload.model_dump())
        db.add(position)
    else:
        position.x = payload.x
        position.y = payload.y

    db.commit()
    return {"message": "Node position saved", "device_id": device_id}


@router.post(
    "/connections",
    response_model=TopologyConnectionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_connection(
    payload: TopologyConnectionCreate,
    db: Session = Depends(get_db),
):
    if payload.source_device_id == payload.target_device_id:
        raise HTTPException(
            status_code=400,
            detail="A device cannot connect to itself",
        )

    for device_id in (payload.source_device_id, payload.target_device_id):
        if db.get(Device, device_id) is None:
            raise HTTPException(
                status_code=404,
                detail=f"Device {device_id} not found",
            )

    connection = TopologyConnection(**payload.model_dump())
    db.add(connection)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Connection already exists",
        )

    db.refresh(connection)
    return connection


@router.delete("/connections/{connection_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_connection(connection_id: int, db: Session = Depends(get_db)):
    connection = db.get(TopologyConnection, connection_id)

    if connection is None:
        raise HTTPException(status_code=404, detail="Connection not found")

    db.delete(connection)
    db.commit()
    return None
