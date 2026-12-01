from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from datetime import datetime, timezone, timedelta

from app.database import get_db
from app.models.user import User
from app.models.threat import ThreatScan, Incident, VulnerabilityReport
from app.schemas.threat import DashboardStats, ScanOut, IncidentOut
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    uid = current_user.id
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)

    # Total scans
    total_scans = await db.scalar(
        select(func.count()).where(ThreatScan.user_id == uid)
    )
    # Scans today
    scans_today = await db.scalar(
        select(func.count()).where(ThreatScan.user_id == uid, ThreatScan.created_at >= today_start)
    )
    # Open incidents
    open_incidents = await db.scalar(
        select(func.count()).where(Incident.user_id == uid, Incident.status == "open")
    )
    # Critical incidents
    critical_incidents = await db.scalar(
        select(func.count()).where(
            Incident.user_id == uid,
            Incident.severity == "critical",
            Incident.status != "resolved",
        )
    )
    # Open vulnerabilities
    vulns_open = await db.scalar(
        select(func.count()).where(
            VulnerabilityReport.user_id == uid, VulnerabilityReport.status == "open"
        )
    )
    # Average risk score
    avg_risk = await db.scalar(
        select(func.avg(ThreatScan.risk_score)).where(
            ThreatScan.user_id == uid, ThreatScan.risk_score.isnot(None)
        )
    )

    # Threats by risk level
    level_rows = await db.execute(
        select(ThreatScan.risk_level, func.count().label("cnt"))
        .where(ThreatScan.user_id == uid, ThreatScan.risk_level.isnot(None))
        .group_by(ThreatScan.risk_level)
    )
    threats_by_level = {row.risk_level: row.cnt for row in level_rows}

    # Recent scans (5)
    recent_scans_rows = await db.execute(
        select(ThreatScan)
        .where(ThreatScan.user_id == uid)
        .order_by(desc(ThreatScan.created_at))
        .limit(5)
    )
    recent_scans = [ScanOut.model_validate(s) for s in recent_scans_rows.scalars().all()]

    # Recent incidents (5)
    recent_incidents_rows = await db.execute(
        select(Incident)
        .where(Incident.user_id == uid)
        .order_by(desc(Incident.created_at))
        .limit(5)
    )
    recent_incidents = [IncidentOut.model_validate(i) for i in recent_incidents_rows.scalars().all()]

    return DashboardStats(
        total_scans=total_scans or 0,
        scans_today=scans_today or 0,
        open_incidents=open_incidents or 0,
        critical_incidents=critical_incidents or 0,
        vulnerabilities_open=vulns_open or 0,
        risk_score_avg=round(avg_risk or 0.0, 1),
        threats_by_level=threats_by_level,
        recent_scans=recent_scans,
        recent_incidents=recent_incidents,
    )


@router.get("/activity")
async def get_activity(
    days: int = 7,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return daily scan counts for the past N days (for charts)."""
    uid = current_user.id
    since = datetime.now(timezone.utc) - timedelta(days=days)

    rows = await db.execute(
        select(
            func.date(ThreatScan.created_at).label("day"),
            func.count().label("scans"),
        )
        .where(ThreatScan.user_id == uid, ThreatScan.created_at >= since)
        .group_by(func.date(ThreatScan.created_at))
        .order_by(func.date(ThreatScan.created_at))
    )
    return [{"date": str(row.day), "scans": row.scans} for row in rows]
