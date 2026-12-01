from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.database import get_db
from app.models.user import User
from app.models.threat import VulnerabilityReport
from app.schemas.threat import VulnOut
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/vulnerabilities", tags=["Vulnerabilities"])


@router.get("/", response_model=list[VulnOut])
async def list_vulnerabilities(
    skip: int = 0,
    limit: int = 50,
    severity: str | None = None,
    status: str | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(VulnerabilityReport).where(VulnerabilityReport.user_id == current_user.id)
    if severity:
        query = query.where(VulnerabilityReport.severity == severity)
    if status:
        query = query.where(VulnerabilityReport.status == status)
    query = query.order_by(desc(VulnerabilityReport.created_at)).offset(skip).limit(limit)
    result = await db.execute(query)
    return [VulnOut.model_validate(v) for v in result.scalars().all()]


@router.get("/{vuln_id}", response_model=VulnOut)
async def get_vulnerability(
    vuln_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(VulnerabilityReport).where(
            VulnerabilityReport.id == vuln_id,
            VulnerabilityReport.user_id == current_user.id,
        )
    )
    vuln = result.scalar_one_or_none()
    if not vuln:
        raise HTTPException(404, "Vulnerability not found")
    return VulnOut.model_validate(vuln)


@router.patch("/{vuln_id}/status")
async def update_vuln_status(
    vuln_id: int,
    status: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    valid_statuses = {"open", "in_progress", "resolved", "accepted_risk"}
    if status not in valid_statuses:
        raise HTTPException(400, f"Status must be one of {valid_statuses}")

    result = await db.execute(
        select(VulnerabilityReport).where(
            VulnerabilityReport.id == vuln_id,
            VulnerabilityReport.user_id == current_user.id,
        )
    )
    vuln = result.scalar_one_or_none()
    if not vuln:
        raise HTTPException(404, "Vulnerability not found")

    vuln.status = status
    await db.flush()
    return {"message": f"Status updated to '{status}'"}
