import {
  ClipboardCheck, CheckCircle, XCircle, AlertTriangle, Download, TrendingUp,
} from 'lucide-react'
import { complianceData } from '../data/mockData'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell,
} from 'recharts'
import { ScoreRing } from '../components/ui/ScoreRing'
import clsx from 'clsx'

const controlDetails: Record<string, { passed: number; failed: number; na: number; lastAudit: string }> = {
  'ISO 27001': { passed: 96,  failed: 12, na: 6,  lastAudit: 'Nov 15, 2024' },
  'SOC 2':     { passed: 50,  failed: 10, na: 4,  lastAudit: 'Oct 28, 2024' },
  'GDPR':      { passed: 38,  failed: 3,  na: 1,  lastAudit: 'Nov 20, 2024' },
  'NIST CSF':  { passed: 78,  failed: 22, na: 8,  lastAudit: 'Sep 30, 2024' },
  'PCI DSS':   { passed: 54,  failed: 18, na: 6,  lastAudit: 'Nov 01, 2024' },
}

const radarData = complianceData.map(c => ({ subject: c.framework, score: c.score }))

const auditFindings = [
  { id: 1, framework: 'ISO 27001', control: 'A.12.6.1', title: 'Technical Vulnerability Management', severity: 'high',   status: 'open' },
  { id: 2, framework: 'SOC 2',     control: 'CC6.1',    title: 'Logical Access Controls',            severity: 'high',   status: 'in_progress' },
  { id: 3, framework: 'NIST CSF',  control: 'ID.AM-5',  title: 'Asset Management Priority',          severity: 'medium', status: 'open' },
  { id: 4, framework: 'PCI DSS',   control: 'Req 6.3',  title: 'Security Vulnerabilities Addressed', severity: 'critical', status: 'open' },
  { id: 5, framework: 'GDPR',      control: 'Art. 32',  title: 'Encryption of Data at Rest',         severity: 'medium', status: 'resolved' },
  { id: 6, framework: 'SOC 2',     control: 'CC7.2',    title: 'System Monitoring Configuration',    severity: 'low',    status: 'resolved' },
]

const SEV_COLOR: Record<string, string> = {
  critical: 'text-red-400',  high: 'text-orange-400', medium: 'text-yellow-400', low: 'text-blue-400',
}

export default function Compliance() {
  const avgScore = Math.round(complianceData.reduce((s, c) => s + c.score, 0) / complianceData.length)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-white mb-1">Compliance & Governance</h1>
          <p className="text-sm text-slate-400">Multi-framework compliance posture and audit management</p>
        </div>
        <button className="btn-secondary flex items-center gap-2 text-sm"><Download className="w-4 h-4" /> Export Report</button>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-span-4 glass p-6 flex flex-col items-center justify-center gap-4">
          <ScoreRing score={avgScore} size={160} label="Overall Compliance" />
          <div className="w-full grid grid-cols-2 gap-2 text-center pt-2 border-t border-white/5">
            <div><p className="text-lg font-black text-emerald-400">316</p><p className="text-[10px] text-slate-500">Controls Passed</p></div>
            <div><p className="text-lg font-black text-red-400">65</p><p className="text-[10px] text-slate-500">Controls Failed</p></div>
            <div><p className="text-lg font-black text-yellow-400">23</p><p className="text-[10px] text-slate-500">Critical Gaps</p></div>
            <div><p className="text-lg font-black text-blue-400">25</p><p className="text-[10px] text-slate-500">N/A</p></div>
          </div>
        </div>

        <div className="col-span-12 md:col-span-4 glass p-5">
          <h3 className="section-header mb-4"><TrendingUp className="w-5 h-5 text-neon-blue" /> Framework Radar</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 10 }} />
              <Radar name="Score" dataKey="score" stroke="#4f7cff" fill="#4f7cff" fillOpacity={0.15} strokeWidth={2} />
              <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(79,124,255,0.2)', borderRadius: '12px' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="col-span-12 md:col-span-4 glass p-5">
          <h3 className="section-header mb-4"><ClipboardCheck className="w-5 h-5 text-neon-blue" /> Framework Scores</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={complianceData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis type="number" domain={[0,100]} tick={{ fill: '#475569', fontSize: 10 }} />
              <YAxis type="category" dataKey="framework" tick={{ fill: '#8b9ab8', fontSize: 11 }} width={60} />
              <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(79,124,255,0.2)', borderRadius: '12px' }} />
              <Bar dataKey="score" radius={[0,4,4,0]}>
                {complianceData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Framework cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        {complianceData.map(fw => {
          const d = controlDetails[fw.framework]
          return (
            <div key={fw.framework} className="glass-hover p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-200">{fw.framework}</span>
                <span className="text-sm font-black" style={{ color: fw.color }}>{fw.score}%</span>
              </div>
              <div className="progress-bar mb-3">
                <div className="progress-fill" style={{ width: `${fw.score}%`, background: fw.color, boxShadow: `0 0 8px ${fw.color}50` }} />
              </div>
              <div className="grid grid-cols-2 gap-1 text-[10px]">
                <div className="flex items-center gap-1 text-emerald-400"><CheckCircle className="w-3 h-3" />{d.passed} passed</div>
                <div className="flex items-center gap-1 text-red-400"><XCircle className="w-3 h-3" />{d.failed} failed</div>
              </div>
              <p className="text-[9px] text-slate-600 mt-2">Last audit: {d.lastAudit}</p>
            </div>
          )
        })}
      </div>

      {/* Audit findings */}
      <div className="glass p-5">
        <h3 className="section-header mb-4"><AlertTriangle className="w-5 h-5 text-neon-blue" /> Open Audit Findings</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="tbl-th">Framework</th>
                <th className="tbl-th">Control</th>
                <th className="tbl-th">Finding</th>
                <th className="tbl-th">Severity</th>
                <th className="tbl-th">Status</th>
                <th className="tbl-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {auditFindings.map(f => (
                <tr key={f.id} className="tbl-row">
                  <td className="tbl-td"><span className="text-xs font-bold text-slate-400">{f.framework}</span></td>
                  <td className="tbl-td font-mono text-xs text-blue-400">{f.control}</td>
                  <td className="tbl-td"><span className="text-xs text-slate-200">{f.title}</span></td>
                  <td className="tbl-td"><span className={clsx('text-xs font-bold capitalize', SEV_COLOR[f.severity])}>{f.severity}</span></td>
                  <td className="tbl-td"><span className={clsx('text-xs font-semibold capitalize', f.status === 'resolved' ? 'text-emerald-400' : f.status === 'in_progress' ? 'text-yellow-400' : 'text-red-400')}>{f.status.replace('_',' ')}</span></td>
                  <td className="tbl-td"><button className="text-xs text-blue-400 hover:text-blue-300">Remediate →</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
