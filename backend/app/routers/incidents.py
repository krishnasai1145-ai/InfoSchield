from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from datetime import datetime, timezone

from app.database import get_db
from app.models.user import User
from app.models.threat import Incident
from app.schemas.threat import IncidentCreate, IncidentUpdate, IncidentOut
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/incidents", tags=["Incidents"])


@router.post("/", response_model=IncidentOut, status_code=201)
async def create_incident(
    payload: IncidentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = Incident(
        user_id=current_user.id,
        **payload.model_dump(),
    )
    db.add(incident)
    await db.flush()
    await db.refresh(incident)
    return IncidentOut.model_validate(incident)


@router.get("/", response_model=list[IncidentOut])
async def list_incidents(
    skip: int = 0,
    limit: int = 50,
    status: str | None = None,
    severity: str | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(Incident).where(Incident.user_id == current_user.id)
    if status:
        query = query.where(Incident.status == status)
    if severity:
        query = query.where(Incident.severity == severity)
    query = query.order_by(desc(Incident.created_at)).offset(skip).limit(limit)
    result = await db.execute(query)
    return [IncidentOut.model_validate(i) for i in result.scalars().all()]


@router.get("/{incident_id}", response_model=IncidentOut)
async def get_incident(
    incident_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Incident).where(Incident.id == incident_id, Incident.user_id == current_user.id)
    )
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(404, "Incident not found")
    return IncidentOut.model_validate(incident)


@router.patch("/{incident_id}", response_model=IncidentOut)
async def update_incident(
    incident_id: int,
    payload: IncidentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Incident).where(Incident.id == incident_id, Incident.user_id == current_user.id)
    )
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(404, "Incident not found")

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(incident, field, value)

    incident.updated_at = datetime.now(timezone.utc)
    if payload.status == "resolved" and not incident.resolved_at:
        incident.resolved_at = datetime.now(timezone.utc)

    await db.flush()
    await db.refresh(incident)
    return IncidentOut.model_validate(incident)


@router.delete("/{incident_id}", status_code=204)
async def delete_incident(
    incident_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Incident).where(Incident.id == incident_id, Incident.user_id == current_user.id)
    )
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(404, "Incident not found")
    await db.delete(incident)
