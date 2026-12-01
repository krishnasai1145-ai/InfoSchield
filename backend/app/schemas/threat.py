from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Any, List


class ScanRequest(BaseModel):
    scan_type: str = Field(description="url | ip | domain | file_hash")
    target: str = Field(min_length=1, max_length=2048)


class ScanOut(BaseModel):
    id: int
    scan_type: str
    target: str
    status: str
    risk_score: Optional[float] = None
    risk_level: Optional[str] = None
    scan_results: Optional[Any] = None
    ai_analysis: Optional[str] = None
    ai_recommendations: Optional[List[str]] = None
    created_at: datetime
    completed_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class IncidentCreate(BaseModel):
    title: str = Field(min_length=3, max_length=500)
    description: str = ""
    severity: str = Field(description="critical | high | medium | low")
    category: str = ""
    affected_assets: Optional[List[str]] = None
    scan_id: Optional[int] = None


class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    status: Optional[str] = None
    category: Optional[str] = None
    affected_assets: Optional[List[str]] = None
    remediation_steps: Optional[List[str]] = None


class IncidentOut(BaseModel):
    id: int
    title: str
    description: str
    severity: str
    status: str
    category: str
    affected_assets: Optional[List[str]] = None
    remediation_steps: Optional[List[str]] = None
    scan_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class VulnOut(BaseModel):
    id: int
    target: str
    cve_id: Optional[str] = None
    title: str
    description: str
    severity: str
    cvss_score: Optional[float] = None
    affected_component: str
    remediation: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class DashboardStats(BaseModel):
    total_scans: int
    scans_today: int
    open_incidents: int
    critical_incidents: int
    vulnerabilities_open: int
    risk_score_avg: float
    threats_by_level: dict
    recent_scans: List[ScanOut]
    recent_incidents: List[IncidentOut]


class AIAnalysisRequest(BaseModel):
    context: str = Field(description="Free-form security context to analyze")
    analysis_type: str = Field(default="general", description="general | threat | vulnerability | incident")
