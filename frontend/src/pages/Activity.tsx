import { useState } from 'react'
import {
  Activity as ActivityIcon, Radio, User, Shield, Bell, Eye,
} from 'lucide-react'
import { LiveEventFeed } from '../components/ui/LiveEventFeed'
import { liveEvents, weeklyActivity, monthlyTrend, attackSources } from '../data/mockData'
import { Badge } from '../components/ui/Badge'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import clsx from 'clsx'

const loginEvents = [
  { user: 'j.chen@corp.com',    role: 'Admin',   device: 'MacBook Pro', location: 'Singapore', time: '22:38', risk: 'low',    status: 'success' },
  { user: 'a.sharma@corp.com',  role: 'Analyst', device: 'Windows 11',  location: 'London',    time: '22:31', risk: 'low',    status: 'success' },
  { user: 'unknown@proton.me',  role: '—',       device: 'Unknown',     location: 'Russia',    time: '22:15', risk: 'critical', status: 'blocked' },
  { user: 'm.patel@corp.com',   role: 'Analyst', device: 'iPhone 15',   location: 'New York',  time: '21:55', risk: 'medium', status: 'mfa_required' },
  { user: 't.wang@corp.com',    role: 'DevOps',  device: 'Ubuntu 22',   location: 'Tokyo',     time: '21:44', risk: 'low',    status: 'success' },
  { user: 'svc_backup@corp.com',role: 'Service', device: 'AWS Lambda',  location: 'us-east-1', time: '21:30', risk: 'low',    status: 'success' },
]

const userActions = [
  { user: 'j.chen',   action: 'Modified firewall rule #247 — allowed SSH from 10.0.1.0/24',  time: '10m ago', risk: 'medium' },
  { user: 't.wang',   action: 'Deployed new container image to production cluster',            time: '25m ago', risk: 'low' },
  { user: 'a.sharma', action: 'Exported incident report INC-2024-0891 to PDF',                time: '41m ago', risk: 'low' },
  { user: 'm.patel',  action: 'Added new API key with admin scope to service account',         time: '1h ago',  risk: 'high' },
  { user: 'j.chen',   action: 'Disabled MFA for user r.johnson@corp.com (help desk ticket)',   time: '2h ago',  risk: 'high' },
  { user: 'svc_backup','action': 'Backup completed: 2.3 TB to S3 (encrypted)',                 time: '3h ago',  risk: 'low' },
]

const RISK_COLOR: Record<string, string> = {
  critical: 'text-red-400',  high: 'text-orange-400',
  medium: 'text-yellow-400', low: 'text-emerald-400',
}

export default function Activity() {
  const [tab, setTab] = useState<'feed'|'logins'|'actions'>('feed')

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">Activity & Monitoring</h1>
        <p className="text-sm text-slate-400">Real-time security event stream, authentication logs, and user activity</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Events Today',    val: '14,392', color: '#4f7cff' },
          { label: 'Login Attempts',  val: '847',    color: '#00d4ff' },
          { label: 'Blocked Logins',  val: '23',     color: '#ff3366' },
          { label: 'Admin Actions',   val: '61',     color: '#fbbf24' },
        ].map(x => (
          <div key={x.label} className="glass-sm p-4">
            <p className="text-2xl font-black" style={{ color: x.color }}>{x.val}</p>
            <p className="text-xs text-slate-500 mt-0.5">{x.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-7 glass p-5">
          <h3 className="section-header mb-4"><ActivityIcon className="w-5 h-5 text-neon-blue" /> Activity Volume (Weekly)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weeklyActivity} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gAct" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#4f7cff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4f7cff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(79,124,255,0.2)', borderRadius: '12px' }} />
              <Area type="monotone" dataKey="scans"     stroke="#4f7cff" fill="url(#gAct)"    strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="incidents" stroke="#ff3366" fill="none"           strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="resolved"  stroke="#00ff88" fill="none"           strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="col-span-12 lg:col-span-5 glass p-5">
          <h3 className="section-header mb-4"><Shield className="w-5 h-5 text-neon-blue" /> Attack Origin Heatmap</h3>
          <div className="space-y-3 mt-2">
            {attackSources.map(s => (
              <div key={s.country}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">{s.country}</span>
                  <span className="text-red-400 font-mono">{s.attacks}</span>
                </div>
                <div className="progress-bar h-2">
                  <div className="progress-fill h-2" style={{ width: `${s.pct}%`, background: `linear-gradient(90deg, #ff3366, #ff8c42)`, boxShadow: `0 0 8px rgba(255,51,102,0.4)` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabbed feed */}
      <div className="glass p-5">
        <div className="flex gap-1 mb-5 bg-white/5 p-1 rounded-xl w-fit">
          {[['feed','Live Feed'],['logins','Auth Log'],['actions','User Actions']].map(([v,l]) => (
            <button key={v} onClick={() => setTab(v as typeof tab)} className={clsx('text-xs px-4 py-2 rounded-lg font-semibold transition-all', tab === v ? 'bg-blue-500/20 text-blue-300' : 'text-slate-500 hover:text-slate-200')}>
              {l}
            </button>
          ))}
        </div>

        {tab === 'feed' && <LiveEventFeed />}

        {tab === 'logins' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="tbl-th">User</th>
                  <th className="tbl-th">Device</th>
                  <th className="tbl-th">Location</th>
                  <th className="tbl-th">Time</th>
                  <th className="tbl-th">Risk</th>
                  <th className="tbl-th">Status</th>
                </tr>
              </thead>
              <tbody>
                {loginEvents.map((e, i) => (
                  <tr key={i} className="tbl-row">
                    <td className="tbl-td">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-xs font-bold text-slate-400">
                          {e.user[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs text-slate-200">{e.user}</p>
                          <p className="text-[10px] text-slate-600">{e.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="tbl-td text-xs">{e.device}</td>
                    <td className="tbl-td text-xs">{e.location}</td>
                    <td className="tbl-td font-mono text-xs">{e.time}</td>
                    <td className="tbl-td"><span className={clsx('text-xs font-bold capitalize', RISK_COLOR[e.risk])}>{e.risk}</span></td>
                    <td className="tbl-td">
                      <span className={clsx('text-xs font-semibold', e.status === 'success' ? 'text-emerald-400' : e.status === 'blocked' ? 'text-red-400' : 'text-yellow-400')}>
                        {e.status.replace('_',' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'actions' && (
          <div className="space-y-2">
            {userActions.map((a, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-xs font-bold text-slate-400 flex-shrink-0">
                  {a.user[0].toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-blue-400">{a.user}</span>
                    <span className="text-[10px] text-slate-600">{a.time}</span>
                    <span className={clsx('ml-auto text-[10px] font-bold capitalize', RISK_COLOR[a.risk])}>{a.risk}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">{a.action}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
