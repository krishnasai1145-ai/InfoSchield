import { useState } from 'react'
import {
  Bug, ShieldCheck, ExternalLink, Filter, TrendingDown,
  AlertTriangle, CheckCircle, Clock, BarChart2,
} from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { ScoreRing } from '../components/ui/ScoreRing'
import { vulnerabilities as mockVulns } from '../data/mockData'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import clsx from 'clsx'

const SEV_COUNTS = { critical: 4, high: 4, medium: 8, low: 12 }
const CVSS_COLOR = (s: number) => s >= 9 ? '#ff3366' : s >= 7 ? '#ff8c42' : s >= 4 ? '#fbbf24' : '#4f7cff'

const remData = [
  { name: 'Open',        value: 16, color: '#ff3366' },
  { name: 'In Progress', value: 6,  color: '#fbbf24' },
  { name: 'Resolved',    value: 24, color: '#00ff88' },
  { name: 'Accepted',    value: 4,  color: '#4f7cff' },
]

export default function Vulnerabilities() {
  const [filter, setFilter] = useState('')
  const [statusF, setStatusF] = useState('')
  const [selected, setSelected] = useState<typeof mockVulns[0] | null>(null)

  const filtered = mockVulns.filter(v =>
    (!filter || v.severity === filter) &&
    (!statusF || v.status === statusF)
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">Vulnerability Assessment Center</h1>
        <p className="text-sm text-slate-400">CVE tracking, risk prioritization, and remediation management</p>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Critical',    val: SEV_COUNTS.critical, color: '#ff3366', bg: 'rgba(255,51,102,0.08)',   border: 'rgba(255,51,102,0.2)' },
          { label: 'High',        val: SEV_COUNTS.high,     color: '#ff8c42', bg: 'rgba(255,140,66,0.08)',  border: 'rgba(255,140,66,0.2)' },
          { label: 'Medium',      val: SEV_COUNTS.medium,   color: '#fbbf24', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.2)' },
          { label: 'Low / Info',  val: SEV_COUNTS.low,      color: '#4f7cff', bg: 'rgba(79,124,255,0.08)', border: 'rgba(79,124,255,0.2)' },
        ].map(x => (
          <div key={x.label} className="glass p-4 flex items-center gap-4" style={{ borderColor: x.border }}>
            <div className="p-2.5 rounded-xl" style={{ background: x.bg }}>
              <Bug className="w-5 h-5" style={{ color: x.color }} />
            </div>
            <div>
              <p className="text-2xl font-black" style={{ color: x.color }}>{x.val}</p>
              <p className="text-xs text-slate-500">{x.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* Table */}
        <div className="col-span-12 xl:col-span-8 glass p-5">
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <h2 className="section-header flex-1"><Bug className="w-5 h-5 text-neon-blue" /> Vulnerability Inventory</h2>
            <select className="select w-36 text-xs py-2" value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="">All severities</option>
              {['critical','high','medium','low'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
            </select>
            <select className="select w-36 text-xs py-2" value={statusF} onChange={e => setStatusF(e.target.value)}>
              <option value="">All statuses</option>
              {['open','in_progress','resolved'].map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="tbl-th">CVE / Title</th>
                  <th className="tbl-th">Asset</th>
                  <th className="tbl-th text-center">CVSS</th>
                  <th className="tbl-th">Severity</th>
                  <th className="tbl-th">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(v => (
                  <tr key={v.id} className={clsx('tbl-row', selected?.id === v.id && 'bg-blue-500/5')} onClick={() => setSelected(v)}>
                    <td className="tbl-td">
                      <p className="font-semibold text-slate-200 text-xs">{v.title}</p>
                      <p className="text-[10px] font-mono text-blue-400">{v.cve}</p>
                    </td>
                    <td className="tbl-td font-mono text-xs text-slate-400">{v.asset}</td>
                    <td className="tbl-td text-center">
                      <span className="text-sm font-black" style={{ color: CVSS_COLOR(v.cvss) }}>{v.cvss.toFixed(1)}</span>
                    </td>
                    <td className="tbl-td"><Badge level={v.severity} size="sm" /></td>
                    <td className="tbl-td"><Badge level={v.status} size="sm" dot={false} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right panel */}
        <div className="col-span-12 xl:col-span-4 space-y-4">
          {/* Remediation chart */}
          <div className="glass p-5">
            <h3 className="section-header mb-4"><BarChart2 className="w-4 h-4 text-neon-blue" /> Remediation Status</h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={remData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 10 }} />
                <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(79,124,255,0.2)', borderRadius: '12px' }} />
                <Bar dataKey="value" radius={[4,4,0,0]}>
                  {remData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Detail panel */}
          {selected ? (
            <div className="glass p-5 space-y-4 animate-fade-in">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-white leading-snug">{selected.title}</p>
                  <a
                    href={`https://nvd.nist.gov/vuln/detail/${selected.cve}`}
                    target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 mt-1 font-mono"
                  >
                    {selected.cve} <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <button onClick={() => setSelected(null)} className="text-slate-500 hover:text-white text-lg">×</button>
              </div>
              <div className="flex items-center gap-4">
                <ScoreRing score={selected.cvss * 10} size={80} label="CVSS" />
                <div className="space-y-1 text-xs">
                  <div className="flex gap-2"><span className="text-slate-500">Severity</span><Badge level={selected.severity} size="sm" /></div>
                  <div className="flex gap-2"><span className="text-slate-500">Status</span><Badge level={selected.status} size="sm" dot={false} /></div>
                  <div className="flex gap-2"><span className="text-slate-500">Asset</span><span className="text-slate-200 font-mono">{selected.asset}</span></div>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Affected Component</p>
                <p className="text-xs text-slate-300 font-mono">{selected.component}</p>
              </div>
            </div>
          ) : (
            <div className="glass p-5 flex flex-col items-center justify-center h-32 text-slate-600 text-xs">
              Click a vulnerability to view details
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
