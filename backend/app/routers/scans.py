from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from datetime import datetime, timezone, date

from app.database import get_db
from app.models.user import User
from app.models.threat import ThreatScan
from app.schemas.threat import ScanRequest, ScanOut
from app.utils.auth import get_current_user
from app.services.scan_service import run_scan

router = APIRouter(prefix="/api/scans", tags=["Scans"])

VALID_SCAN_TYPES = {"url", "ip", "domain", "file_hash"}


@router.post("/", response_model=ScanOut, status_code=201)
async def create_scan(
    payload: ScanRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.scan_type not in VALID_SCAN_TYPES:
        raise HTTPException(400, f"scan_type must be one of {VALID_SCAN_TYPES}")

    scan = ThreatScan(
        user_id=current_user.id,
        scan_type=payload.scan_type,
        target=payload.target,
        status="running",
    )
    db.add(scan)
    await db.flush()
    await db.refresh(scan)

    # Run synchronously for now (can be moved to Celery/background later)
    try:
        result = await run_scan(payload.scan_type, payload.target)
        scan.status = "completed"
        scan.risk_score = result["risk_score"]
        scan.risk_level = result["risk_level"]
        scan.scan_results = result["raw"]
        scan.ai_analysis = result["analysis"]
        scan.ai_recommendations = result["recommendations"]
        scan.completed_at = datetime.now(timezone.utc)
    except Exception as exc:
        scan.status = "failed"
        scan.scan_results = {"error": str(exc)}

    await db.flush()
    await db.refresh(scan)
    return ScanOut.model_validate(scan)


@router.get("/", response_model=list[ScanOut])
async def list_scans(
    skip: int = 0,
    limit: int = 50,
    scan_type: str | None = None,
    risk_level: str | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(ThreatScan).where(ThreatScan.user_id == current_user.id)
    if scan_type:
        query = query.where(ThreatScan.scan_type == scan_type)
    if risk_level:
        query = query.where(ThreatScan.risk_level == risk_level)
    query = query.order_by(desc(ThreatScan.created_at)).offset(skip).limit(limit)
    result = await db.execute(query)
    return [ScanOut.model_validate(s) for s in result.scalars().all()]


@router.get("/{scan_id}", response_model=ScanOut)
async def get_scan(
    scan_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(ThreatScan).where(ThreatScan.id == scan_id, ThreatScan.user_id == current_user.id)
    )
    scan = result.scalar_one_or_none()
    if not scan:
        raise HTTPException(404, "Scan not found")
    return ScanOut.model_validate(scan)


@router.delete("/{scan_id}", status_code=204)
async def delete_scan(
    scan_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(ThreatScan).where(ThreatScan.id == scan_id, ThreatScan.user_id == current_user.id)
    )
    scan = result.scalar_one_or_none()
    if not scan:
        raise HTTPException(404, "Scan not found")
    await db.delete(scan)
