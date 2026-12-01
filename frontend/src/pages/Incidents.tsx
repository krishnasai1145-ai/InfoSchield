import { useState } from 'react'
import {
  AlertTriangle, Plus, X, Clock, User,
  CheckCircle, Loader2, FileText, Shield,
} from 'lucide-react'
import { incidentsApi } from '../services/api'
import { Badge } from '../components/ui/Badge'
import type { Incident, SeverityLevel, IncidentStatus } from '../types'
import { incidents as mockIncidents } from '../data/mockData'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const CATEGORIES = ['Malware','Phishing','DDoS','Unauthorized Access','Data Breach','Ransomware','Insider Threat','Misconfiguration','Other']
const SEVERITIES: SeverityLevel[] = ['critical','high','medium','low']
const STATUSES: IncidentStatus[] = ['open','investigating','contained','resolved','closed']

const timelineSteps = [
  { label: 'Detection',      icon: Shield },
  { label: 'Investigation',  icon: FileText },
  { label: 'Containment',    icon: AlertTriangle },
  { label: 'Resolution',     icon: CheckCircle },
]

const statusPhase: Record<string, number> = {
  open: 0, investigating: 1, contained: 2, resolved: 3, closed: 3,
}

const phaseCounts = [
  { name: 'Open',        value: 8,  color: '#ff3366' },
  { name: 'Investig.',   value: 5,  color: '#ff8c42' },
  { name: 'Contained',   value: 4,  color: '#fbbf24' },
  { name: 'Resolved',    value: 11, color: '#00ff88' },
]

export default function Incidents() {
  const [realIncidents, setRealIncidents] = useState<Incident[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [selected, setSelected] = useState<typeof mockIncidents[0] | Incident | null>(null)
  const [form, setForm] = useState({ title:'', description:'', severity:'high' as SeverityLevel, category:'Malware', affected_assets:'' })
  const [submitting, setSubmitting] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const { data } = await incidentsApi.create({ ...form, affected_assets: form.affected_assets ? form.affected_assets.split(',').map(s => s.trim()) : [] })
      setRealIncidents(prev => [data, ...prev])
      setShowCreate(false)
      setForm({ title:'', description:'', severity:'high', category:'Malware', affected_assets:'' })
      toast.success('Incident created')
    } catch { toast.error('Failed to create') }
    finally { setSubmitting(false) }
  }

  const allIncidents = [...mockIncidents]
  const sel = selected as typeof mockIncidents[0] | null

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-white mb-1">Incident Management</h1>
          <p className="text-sm text-slate-400">Enterprise incident response and tracking platform</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4" /> Create Incident
        </button>
      </div>

      {/* Stats + chart */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-span-7 glass p-5">
          <h3 className="section-header mb-4"><AlertTriangle className="w-5 h-5 text-neon-blue" /> Incident Pipeline</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={phaseCounts} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(79,124,255,0.2)', borderRadius: '12px' }} />
              <Bar dataKey="value" radius={[4,4,0,0]}>
                {phaseCounts.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="col-span-12 md:col-span-5 grid grid-cols-2 gap-3 content-start">
          {[
            { label: 'Total Active', val: 23, color: '#ff3366' },
            { label: 'Critical',     val: 2,  color: '#ff3366' },
            { label: 'Avg MTTR',     val: '4h 32m', color: '#fbbf24' },
            { label: 'Resolved Today', val: 11, color: '#00ff88' },
          ].map(x => (
            <div key={x.label} className="glass-sm p-4">
              <p className="text-2xl font-black" style={{ color: x.color }}>{x.val}</p>
              <p className="text-xs text-slate-500 mt-0.5">{x.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* List */}
        <div className="col-span-12 lg:col-span-5 glass p-5">
          <h2 className="section-header mb-4"><AlertTriangle className="w-5 h-5 text-neon-blue" /> Active Incidents ({allIncidents.length})</h2>
          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {allIncidents.map(inc => (
              <div
                key={inc.id}
                onClick={() => setSelected(inc)}
                className={clsx('p-3.5 rounded-xl border cursor-pointer transition-all', selected?.id === inc.id ? 'bg-blue-500/5 border-blue-500/30' : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04] hover:border-white/10')}
              >
                <div className="flex items-start gap-2 mb-2">
                  <span className={clsx('w-2 h-2 rounded-full mt-1 flex-shrink-0', inc.severity === 'critical' ? 'dot-critical' : inc.severity === 'high' ? 'dot-high' : 'dot-medium')} />
                  <p className="text-sm font-semibold text-slate-200 leading-snug flex-1">{inc.title}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap pl-4">
                  <Badge level={inc.severity} size="sm" />
                  <Badge level={inc.status} size="sm" dot={false} />
                  <span className="text-[10px] text-slate-600">{inc.category}</span>
                  <span className="text-[10px] text-slate-600 ml-auto">{inc.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail */}
        <div className="col-span-12 lg:col-span-7 glass p-5">
          {sel ? (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-white leading-snug">{sel.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{sel.category} · Assigned to {sel.assignee} · {sel.time}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-slate-500 hover:text-white text-lg">×</button>
              </div>

              <div className="flex gap-2 flex-wrap">
                <Badge level={sel.severity} />
                <Badge level={sel.status} dot={false} />
              </div>

              {/* Timeline */}
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Response Timeline</p>
                <div className="flex items-center gap-0">
                  {timelineSteps.map((step, i) => {
                    const phase = statusPhase[sel.status] ?? 0
                    const done  = i < phase
                    const active = i === phase
                    return (
                      <div key={step.label} className="flex items-center flex-1">
                        <div className="flex flex-col items-center">
                          <div className={clsx('w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all', done ? 'bg-emerald-500/20 border-emerald-500' : active ? 'bg-blue-500/20 border-blue-500 shadow-neon-blue' : 'bg-white/5 border-white/10')}>
                            <step.icon className={clsx('w-4 h-4', done ? 'text-emerald-400' : active ? 'text-blue-400' : 'text-slate-600')} />
                          </div>
                          <p className={clsx('text-[9px] mt-1 font-semibold text-center', done ? 'text-emerald-400' : active ? 'text-blue-400' : 'text-slate-600')}>{step.label}</p>
                        </div>
                        {i < timelineSteps.length - 1 && (
                          <div className={clsx('flex-1 h-0.5 mb-4', i < phase ? 'bg-emerald-500' : 'bg-white/10')} />
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* AI response plan */}
              <div className="p-4 rounded-xl border" style={{ background: 'rgba(79,124,255,0.05)', borderColor: 'rgba(79,124,255,0.2)' }}>
                <p className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">AI Response Recommendations</p>
                {[
                  `Isolate affected systems in VLAN segment to prevent lateral movement`,
                  `Collect memory dumps and disk images from compromised endpoints before remediation`,
                  `Review authentication logs for the 72-hour window prior to detection`,
                  `Notify CISO and legal team per incident response policy IRP-04`,
                  `Engage threat intelligence team to identify TTPs and update SIEM rules`,
                ].map((r, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-300 mb-1.5">
                    <span className="text-blue-400 font-bold flex-shrink-0 mt-0.5">{i+1}.</span>{r}
                  </div>
                ))}
              </div>

              {/* Quick status update */}
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map(s => (
                    <button key={s} className={clsx('text-xs px-3 py-1.5 rounded-lg border transition-all capitalize', sel.status === s ? 'bg-blue-500/20 border-blue-500/40 text-blue-300' : 'border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-200')}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-600 py-20">
              <AlertTriangle className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-sm">Select an incident to view the workspace</p>
            </div>
          )}
        </div>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass w-full max-w-lg animate-scale-in">
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <h2 className="text-base font-bold text-white">Create New Incident</h2>
              <button onClick={() => setShowCreate(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={submit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Title *</label>
                <input className="input" placeholder="Brief incident title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Severity</label>
                  <select className="select" value={form.severity} onChange={e => setForm({...form, severity: e.target.value as SeverityLevel})}>
                    {SEVERITIES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Category</label>
                  <select className="select" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Description</label>
                <textarea className="input h-20 resize-none" placeholder="What happened?" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Affected Assets <span className="text-slate-600 normal-case font-normal">(comma-sep)</span></label>
                <input className="input font-mono" placeholder="server-01, db-02" value={form.affected_assets} onChange={e => setForm({...form, affected_assets: e.target.value})} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-secondary flex-1" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={submitting}>
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? 'Creating...' : 'Create Incident'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
