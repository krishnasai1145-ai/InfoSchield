from fastapi import APIRouter, Depends
from app.schemas.threat import AIAnalysisRequest
from app.services.ai_service import generate_security_insight
from app.models.user import User
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/ai", tags=["AI Insights"])


@router.post("/analyze")
async def analyze(
    payload: AIAnalysisRequest,
    current_user: User = Depends(get_current_user),
):
    insight = await generate_security_insight(payload.context, payload.analysis_type)
    return {"insight": insight, "analysis_type": payload.analysis_type}


@router.get("/tips")
async def security_tips(current_user: User = Depends(get_current_user)):
    tips = [
        {
            "category": "Network Security",
            "tip": "Enable network segmentation to isolate critical assets from general traffic.",
            "priority": "high",
        },
        {
            "category": "Access Control",
            "tip": "Enforce multi-factor authentication (MFA) on all privileged accounts.",
            "priority": "critical",
        },
        {
            "category": "Patch Management",
            "tip": "Apply security patches within 72 hours of release for critical vulnerabilities.",
            "priority": "high",
        },
        {
            "category": "Monitoring",
            "tip": "Configure SIEM alerts for failed login attempts exceeding 5 per minute.",
            "priority": "medium",
        },
        {
            "category": "Data Protection",
            "tip": "Encrypt data at rest using AES-256 and in transit using TLS 1.3.",
            "priority": "high",
        },
        {
            "category": "Incident Response",
            "tip": "Test your incident response plan quarterly with tabletop exercises.",
            "priority": "medium",
        },
        {
            "category": "Threat Intelligence",
            "tip": "Subscribe to threat intelligence feeds relevant to your industry sector.",
            "priority": "medium",
        },
        {
            "category": "Zero Trust",
            "tip": "Apply least-privilege access — users and services should have only the permissions they need.",
            "priority": "high",
        },
    ]
    return {"tips": tips}
