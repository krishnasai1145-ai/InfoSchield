// Realistic mock data powering all dashboard visualizations

export const securityScore = 73

export const kpiData = {
  activeThreats: 14,
  criticalVulns: 7,
  incidentsToday: 3,
  assetsProtected: 2847,
  complianceScore: 81,
  blockedAttacks: 1429,
  openIncidents: 23,
  resolvedToday: 11,
  avgResponseTime: '4m 32s',
  dataProcessed: '2.4 TB',
  endpointsOnline: 2831,
  endpointsTotal: 2847,
}

export const threatTrend = [
  { time: '00:00', threats: 12, blocked: 11, alerts: 4 },
  { time: '02:00', threats: 8,  blocked: 8,  alerts: 2 },
  { time: '04:00', threats: 5,  blocked: 5,  alerts: 1 },
  { time: '06:00', threats: 18, blocked: 16, alerts: 7 },
  { time: '08:00', threats: 34, blocked: 30, alerts: 12 },
  { time: '10:00', threats: 52, blocked: 48, alerts: 18 },
  { time: '12:00', threats: 61, blocked: 55, alerts: 22 },
  { time: '14:00', threats: 47, blocked: 43, alerts: 15 },
  { time: '16:00', threats: 55, blocked: 50, alerts: 19 },
  { time: '18:00', threats: 42, blocked: 39, alerts: 14 },
  { time: '20:00', threats: 28, blocked: 26, alerts: 9 },
  { time: '22:00', threats: 19, blocked: 18, alerts: 6 },
]

export const weeklyActivity = [
  { day: 'Mon', scans: 142, incidents: 4, resolved: 3 },
  { day: 'Tue', scans: 198, incidents: 7, resolved: 5 },
  { day: 'Wed', scans: 167, incidents: 5, resolved: 6 },
  { day: 'Thu', scans: 234, incidents: 9, resolved: 7 },
  { day: 'Fri', scans: 289, incidents: 11, resolved: 8 },
  { day: 'Sat', scans: 95,  incidents: 2, resolved: 3 },
  { day: 'Sun', scans: 78,  incidents: 1, resolved: 2 },
]

export const attackSources = [
  { country: 'Russia',  code: 'RU', attacks: 342, pct: 24 },
  { country: 'China',   code: 'CN', attacks: 287, pct: 20 },
  { country: 'USA',     code: 'US', attacks: 198, pct: 14 },
  { country: 'Brazil',  code: 'BR', attacks: 143, pct: 10 },
  { country: 'Germany', code: 'DE', attacks: 97,  pct: 7  },
  { country: 'Others',  code: '--', attacks: 362, pct: 25 },
]

export const attackTypes = [
  { name: 'Phishing',          value: 31, color: '#ff3366' },
  { name: 'Malware',           value: 24, color: '#ff8c42' },
  { name: 'Brute Force',       value: 18, color: '#fbbf24' },
  { name: 'SQL Injection',     value: 12, color: '#4f7cff' },
  { name: 'DDoS',              value: 9,  color: '#a855f7' },
  { name: 'Zero-Day',          value: 6,  color: '#00d4ff' },
]

export const liveEvents = [
  { id: 1,  ts: '22:41:03', type: 'BLOCK',   severity: 'critical', msg: 'Blocked C2 callback from 185.220.101.33 → endpoint WIN-PRD-042' },
  { id: 2,  ts: '22:40:51', type: 'ALERT',   severity: 'high',     msg: 'Lateral movement detected: svc_account → DC01 via SMB' },
  { id: 3,  ts: '22:40:38', type: 'SCAN',    severity: 'medium',   msg: 'Port scan detected from 103.47.142.5 targeting DMZ segment' },
  { id: 4,  ts: '22:40:22', type: 'LOGIN',   severity: 'low',      msg: 'Admin login from new device: Chrome / macOS — user: j.chen' },
  { id: 5,  ts: '22:39:55', type: 'MALWARE', severity: 'critical', msg: 'Ransomware signature detected in /uploads/invoice_2024.exe' },
  { id: 6,  ts: '22:39:41', type: 'BLOCK',   severity: 'high',     msg: 'DNS tunneling blocked: data.evildomain.io — repeated queries' },
  { id: 7,  ts: '22:39:28', type: 'ALERT',   severity: 'medium',   msg: 'Anomalous outbound traffic: DB-PROD-01 → 91.108.4.0/22 (Telegram)' },
  { id: 8,  ts: '22:39:14', type: 'PATCH',   severity: 'low',      msg: 'Patch applied: CVE-2024-3400 on PAN-OS — 12 endpoints updated' },
  { id: 9,  ts: '22:38:59', type: 'BLOCK',   severity: 'high',     msg: 'SQL injection attempt blocked: /api/users?id=1 OR 1=1--' },
  { id: 10, ts: '22:38:44', type: 'AUTH',    severity: 'medium',   msg: 'MFA bypass attempt detected on SSO portal — account locked' },
]

export const vulnerabilities = [
  { id: 1,  cve: 'CVE-2024-3400', title: 'PAN-OS Command Injection',          cvss: 10.0, severity: 'critical', asset: 'Firewall-01',   status: 'open',        component: 'PAN-OS 10.2' },
  { id: 2,  cve: 'CVE-2024-21893',title: 'Ivanti SSRF Authentication Bypass', cvss: 8.2,  severity: 'critical', asset: 'VPN-Gateway',  status: 'open',        component: 'Ivanti ICS 9.x' },
  { id: 3,  cve: 'CVE-2023-46805',title: 'Ivanti Zero-Day Auth Bypass',       cvss: 8.2,  severity: 'critical', asset: 'VPN-Gateway',  status: 'in_progress', component: 'Ivanti ICS 9.x' },
  { id: 4,  cve: 'CVE-2024-1709', title: 'ConnectWise ScreenConnect RCE',     cvss: 10.0, severity: 'critical', asset: 'Remote-Mgmt',  status: 'open',        component: 'ScreenConnect 23.9.7' },
  { id: 5,  cve: 'CVE-2023-4966', title: 'Citrix Bleed Session Hijack',       cvss: 9.4,  severity: 'critical', asset: 'Citrix-ADC',   status: 'resolved',    component: 'NetScaler ADC' },
  { id: 6,  cve: 'CVE-2024-0204', title: 'GoAnywhere Auth Bypass',            cvss: 9.8,  severity: 'high',     asset: 'File-Transfer', status: 'open',       component: 'GoAnywhere MFT' },
  { id: 7,  cve: 'CVE-2023-50164',title: 'Apache Struts File Upload RCE',     cvss: 9.8,  severity: 'high',     asset: 'Web-App-Prod',  status: 'in_progress',component: 'Struts 2.5.33' },
  { id: 8,  cve: 'CVE-2024-21762',title: 'Fortinet SSL-VPN Out-of-Bounds',    cvss: 9.6,  severity: 'high',     asset: 'SSL-VPN-01',    status: 'open',       component: 'FortiOS 7.4.2' },
  { id: 9,  cve: 'CVE-2023-6553', title: 'WordPress Backup Migration RCE',    cvss: 9.8,  severity: 'high',     asset: 'CMS-Server',    status: 'resolved',   component: 'WP Plugin 1.3.6' },
  { id: 10, cve: 'CVE-2024-23897',title: 'Jenkins Arbitrary File Read',       cvss: 9.8,  severity: 'high',     asset: 'CI-Server',     status: 'open',       component: 'Jenkins 2.441' },
]

export const incidents = [
  { id: 1,  title: 'Ransomware Deployment Attempt',          severity: 'critical', status: 'investigating', category: 'Malware',          time: '2h ago',   assignee: 'J. Chen' },
  { id: 2,  title: 'Credential Stuffing Campaign',           severity: 'high',     status: 'open',          category: 'Auth Attack',       time: '4h ago',   assignee: 'M. Patel' },
  { id: 3,  title: 'Data Exfiltration via DNS Tunneling',    severity: 'critical', status: 'investigating', category: 'Data Breach',       time: '6h ago',   assignee: 'S. Kim' },
  { id: 4,  title: 'Phishing Campaign Targeting HR Team',    severity: 'high',     status: 'contained',     category: 'Phishing',          time: '8h ago',   assignee: 'J. Chen' },
  { id: 5,  title: 'Anomalous Admin Account Activity',       severity: 'high',     status: 'open',          category: 'Insider Threat',    time: '12h ago',  assignee: 'T. Wang' },
  { id: 6,  title: 'DDoS Attack on Public API',              severity: 'medium',   status: 'resolved',      category: 'DDoS',              time: '1d ago',   assignee: 'M. Patel' },
  { id: 7,  title: 'Exposed S3 Bucket with PII',             severity: 'high',     status: 'resolved',      category: 'Misconfiguration',  time: '1d ago',   assignee: 'S. Kim' },
  { id: 8,  title: 'Brute Force on SSH Gateway',             severity: 'medium',   status: 'contained',     category: 'Auth Attack',       time: '2d ago',   assignee: 'T. Wang' },
]

export const complianceData = [
  { framework: 'ISO 27001', score: 84, controls: 114, passed: 96,  critical: 3, color: '#4f7cff' },
  { framework: 'SOC 2',     score: 78, controls: 64,  passed: 50,  critical: 5, color: '#00d4ff' },
  { framework: 'GDPR',      score: 91, controls: 42,  passed: 38,  critical: 1, color: '#00ff88' },
  { framework: 'NIST CSF',  score: 72, controls: 108, passed: 78,  critical: 8, color: '#a855f7' },
  { framework: 'PCI DSS',   score: 69, controls: 78,  passed: 54,  critical: 6, color: '#fbbf24' },
]

export const aiInsights = [
  {
    type: 'threat',
    title: 'Ransomware Group Activity Surge',
    summary: 'LockBit 3.0 and BlackCat affiliates have increased targeting of your industry vertical by 340% this quarter. Your current backup isolation controls reduce risk, but lateral movement paths remain via unpatched SMB shares.',
    confidence: 94,
    actions: ['Isolate SMB shares on segments 10.0.2.x/24', 'Enable tamper protection on 847 unprotected endpoints', 'Review backup access credentials — 3 accounts exceed least-privilege'],
    severity: 'critical',
  },
  {
    type: 'prediction',
    title: 'Credential Exposure Risk',
    summary: '23 employee email addresses from your domain appear in recent darkweb credential dumps from the LinkedIn and RockYou2024 breaches. 7 of these accounts have not enabled MFA and are active.',
    confidence: 88,
    actions: ['Force password reset for 23 identified accounts', 'Enable MFA enforcement on all remaining accounts', 'Set up haveibeenpwned API monitoring for domain'],
    severity: 'high',
  },
  {
    type: 'optimization',
    title: 'Detection Coverage Gap',
    summary: 'Your current SIEM rules cover 71% of MITRE ATT&CK techniques. Key gaps include T1055 (Process Injection), T1548 (Privilege Escalation), and T1071 (C2 over HTTP). These techniques were used in 68% of 2024 breaches.',
    confidence: 91,
    actions: ['Deploy 14 new SIEM detection rules for uncovered techniques', 'Enable Sysmon on 312 Windows endpoints lacking telemetry', 'Review EDR exclusions — 47 appear overly broad'],
    severity: 'medium',
  },
]

export const scanHistory = [
  { id: 1,  target: 'https://malware-payload-site.ru',     type: 'url',       risk: 'critical', score: 96, time: '2m ago' },
  { id: 2,  target: '185.220.101.33',                       type: 'ip',        risk: 'critical', score: 91, time: '8m ago' },
  { id: 3,  target: 'update-windows-security.com',          type: 'domain',    risk: 'high',     score: 78, time: '15m ago' },
  { id: 4,  target: 'd41d8cd98f00b204e9800998ecf8427e',     type: 'file_hash', risk: 'medium',   score: 42, time: '31m ago' },
  { id: 5,  target: 'https://github.com',                   type: 'url',       risk: 'clean',    score: 2,  time: '1h ago' },
  { id: 6,  target: '8.8.8.8',                              type: 'ip',        risk: 'clean',    score: 1,  time: '1h ago' },
  { id: 7,  target: 'invoice_Q4_2024.pdf.exe',              type: 'file_hash', risk: 'critical', score: 99, time: '2h ago' },
  { id: 8,  target: 'login-microsoftonline.phishing.cc',    type: 'domain',    risk: 'critical', score: 98, time: '3h ago' },
]

export const endpointHealth = [
  { name: 'Production Servers', total: 48,  healthy: 46, warning: 2, critical: 0 },
  { name: 'Workstations',       total: 2340,healthy: 2298,warning: 31,critical: 11 },
  { name: 'Network Devices',    total: 127, healthy: 124, warning: 3,  critical: 0 },
  { name: 'Cloud Instances',    total: 312, healthy: 307, warning: 4,  critical: 1 },
  { name: 'Mobile Devices',     total: 420, healthy: 418, warning: 2,  critical: 0 },
]

export const monthlyTrend = [
  { month: 'Jul', threats: 234, resolved: 228, avgTime: 18 },
  { month: 'Aug', threats: 312, resolved: 298, avgTime: 15 },
  { month: 'Sep', threats: 287, resolved: 280, avgTime: 12 },
  { month: 'Oct', threats: 398, resolved: 371, avgTime: 14 },
  { month: 'Nov', threats: 441, resolved: 418, avgTime: 11 },
  { month: 'Dec', threats: 389, resolved: 375, avgTime: 9  },
]
