export interface User {
  id: number
  email: string
  username: string
  full_name: string
  role: string
  is_active: boolean
  created_at: string
  last_login?: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: User
}

export type RiskLevel = 'critical' | 'high' | 'medium' | 'low' | 'clean'
export type ScanType = 'url' | 'ip' | 'domain' | 'file_hash'
export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low'
export type IncidentStatus = 'open' | 'investigating' | 'contained' | 'resolved' | 'closed'

export interface Scan {
  id: number
  scan_type: ScanType
  target: string
  status: string
  risk_score?: number
  risk_level?: RiskLevel
  scan_results?: Record<string, unknown>
  ai_analysis?: string
  ai_recommendations?: string[]
  created_at: string
  completed_at?: string
}

export interface Incident {
  id: number
  title: string
  description: string
  severity: SeverityLevel
  status: IncidentStatus
  category: string
  affected_assets?: string[]
  remediation_steps?: string[]
  scan_id?: number
  created_at: string
  updated_at: string
  resolved_at?: string
}

export interface Vulnerability {
  id: number
  target: string
  cve_id?: string
  title: string
  description: string
  severity: SeverityLevel
  cvss_score?: number
  affected_component: string
  remediation: string
  status: string
  created_at: string
}

export interface DashboardStats {
  total_scans: number
  scans_today: number
  open_incidents: number
  critical_incidents: number
  vulnerabilities_open: number
  risk_score_avg: number
  threats_by_level: Record<string, number>
  recent_scans: Scan[]
  recent_incidents: Incident[]
}

export interface ActivityData {
  date: string
  scans: number
}

export interface SecurityTip {
  category: string
  tip: string
  priority: 'critical' | 'high' | 'medium' | 'low'
}
