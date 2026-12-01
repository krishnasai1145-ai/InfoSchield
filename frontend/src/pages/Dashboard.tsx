import { useState, useEffect } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import {
  Shield, AlertTriangle, Bug, Zap, TrendingUp, Users, Lock,
  Globe, ChevronRight, ArrowUpRight, Activity, Cpu, Eye,
  Target, Radio, RefreshCw,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { StatCard } from '../components/ui/StatCard'
import { ScoreRing } from '../components/ui/ScoreRing'
import { Badge } from '../components/ui/Badge'
import { LiveEventFeed } from '../components/ui/LiveEventFeed'
import {
  securityScore, kpiData, threatTrend, weeklyActivity,
  attackSources, attackTypes, vulnerabilities, incidents,
  complianceData, aiInsights, monthlyTrend, endpointHealth,
} from '../data/mockData'
import clsx from 'clsx'
import { format } from 'date-fns'

function SectionHeader({ icon: Icon, title, action, to }: { icon: React.ElementType; title: string; action?: string; to?: string }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="section-header">
        <Icon className="w-5 h-5 text-neon-blue" />
        {title}
      </h2>
      {action && to && (
        <Link to={to} className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 font-semibold transition-colors">
          {action} <ChevronRight className="w-3 h-3" />
        </Link>
      )}
    </div>
  )
}

const RCOLORS: Record<string, string> = {
  critical: '#ff3366', high: '#ff8c42', medium: '#fbbf24', low: '#4f7cff', clean: '#00ff88',
}

export default function Dashboard() {
  const [now, setNow] = useState(new Date())
  const [aiIdx, setAiIdx] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const t = setInterval(() => setAiIdx(i => (i + 1) % aiInsights.length), 8000)
    return () => clearInterval(t)
  }, [])

  const ai = aiInsights[aiIdx]

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── Row 1: Score + KPIs ── */}
      <div className="grid grid-cols-12 gap-4">
        {/* Security score card */}
        <div className="col-span-12 lg:col-span-3 glass p-6 flex flex-col items-center justify-center gap-4 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ background: 'radial-gradient(circle at 50% 50%, #4f7cff, transparent 70%)' }} />
          <ScoreRing score={securityScore} size={160} label="Security Score" />
          <div className="text-center">
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Posture: <span className="text-yellow-400">Fair</span></p>
            <p className="text-xs text-slate-600 mt-1">{format(now, 'MMM d, yyyy HH:mm:ss')}</p>
          </div>
          <div className="w-full grid grid-cols-3 gap-2 pt-2 border-t border-white/5">
            {[{ l: 'Protected', v: '84%' }, { l: 'Response', v: '4m' }, { l: 'SLA', v: '97%' }].map(x => (
              <div key={x.l} className="text-center">
                <p className="text-sm font-bold text-white">{x.v}</p>
                <p className="text-[10px] text-slate-600">{x.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* KPI grid */}
        <div className="col-span-12 lg:col-span-9 grid grid-cols-2 md:grid-cols-3 gap-4">
          <StatCard label="Active Threats"      value={kpiData.activeThreats}    icon={AlertTriangle} color="red"    trend={12}  sub="Across all vectors" />
          <StatCard label="Critical Vulns"       value={kpiData.criticalVulns}    icon={Bug}           color="orange" trend={-5}  sub="Requires immediate action" />
          <StatCard label="Incidents Today"      value={kpiData.incidentsToday}   icon={Zap}           color="purple" trend={8}   sub="3 open, 11 resolved" />
          <StatCard label="Assets Protected"     value={kpiData.assetsProtected}  icon={Shield}        color="blue"              sub="Endpoints, cloud, network" />
          <StatCard label="Attacks Blocked"      value={kpiData.blockedAttacks}   icon={Lock}          color="green" trend={-18} sub="Last 24 hours" />
          <StatCard label="Compliance Score"     value={`${kpiData.complianceScore}%`} icon={Target}  color="cyan"              sub="Avg across 5 frameworks" />
        </div>
      </div>

      {/* ── Row 2: Threat Trend + Attack Distribution ── */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-8 glass p-5">
          <SectionHeader icon={TrendingUp} title="Threat Activity — Last 24 Hours" />
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={threatTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gThreats" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff3366" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ff3366" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gBlocked" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00d4ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(79,124,255,0.2)', borderRadius: '12px' }} />
              <Legend formatter={v => <span className="text-xs text-slate-400 capitalize">{v}</span>} />
              <Area type="monotone" dataKey="threats" stroke="#ff3366" fill="url(#gThreats)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="blocked" stroke="#00d4ff" fill="url(#gBlocked)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="col-span-12 lg:col-span-4 glass p-5">
          <SectionHeader icon={Target} title="Attack Vectors" />
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={attackTypes} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {attackTypes.map((e, i) => <Cell key={i} fill={e.color} stroke="transparent" />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(79,124,255,0.2)', borderRadius: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {attackTypes.map(a => (
              <div key={a.name} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: a.color }} />
                <span className="text-xs text-slate-400 flex-1">{a.name}</span>
                <span className="text-xs font-bold text-slate-200">{a.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Row 3: AI Copilot + Live Feed ── */}
      <div className="grid grid-cols-12 gap-4">
        {/* AI Copilot */}
        <div className="col-span-12 lg:col-span-7 glass p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 opacity-5 pointer-events-none" style={{ background: 'radial-gradient(circle, #a855f7, transparent)' }} />
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-header">
              <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #a855f7, #4f7cff)' }}>
                <Cpu className="w-3 h-3 text-white" />
              </div>
              AI Security Copilot
            </h2>
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                {aiInsights.map((_, i) => (
                  <button key={i} onClick={() => setAiIdx(i)} className={clsx('w-1.5 h-1.5 rounded-full transition-all', i === aiIdx ? 'bg-blue-400 w-4' : 'bg-slate-700')} />
                ))}
              </div>
              <Link to="/ai-insights" className="btn-ghost text-xs">Open Copilot →</Link>
            </div>
          </div>

          <div className="p-4 rounded-xl border animate-fade-in" style={{ background: 'rgba(168,85,247,0.05)', borderColor: 'rgba(168,85,247,0.2)' }}>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #a855f7, #4f7cff)' }}>
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-bold text-white">{ai.title}</p>
                  <Badge level={ai.severity} size="sm" />
                  <span className="ml-auto text-[10px] text-slate-500">{ai.confidence}% confidence</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mb-3">{ai.summary}</p>
                <div className="space-y-1.5">
                  {ai.actions.map((a, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-400">
                      <span className="text-blue-400 mt-0.5 flex-shrink-0">▸</span>
                      {a}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick ask */}
          <div className="mt-4 flex gap-2">
            <input className="input text-xs flex-1 py-2" placeholder='Ask AI: "What is my biggest risk today?"' readOnly />
            <Link to="/ai-insights" className="btn-primary text-xs px-4 py-2 flex-shrink-0">Ask AI</Link>
          </div>
        </div>

        {/* Live Event Feed */}
        <div className="col-span-12 lg:col-span-5 glass p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-header">
              <Radio className="w-5 h-5 text-red-400 animate-pulse" />
              Live Security Feed
            </h2>
            <span className="flex items-center gap-1.5 text-xs text-red-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />LIVE
            </span>
          </div>
          <LiveEventFeed />
        </div>
      </div>

      {/* ── Row 4: Incidents + Vulns ── */}
      <div className="grid grid-cols-12 gap-4">
        {/* Top incidents */}
        <div className="col-span-12 lg:col-span-6 glass p-5">
          <SectionHeader icon={AlertTriangle} title="Active Incidents" action="Manage →" to="/incidents" />
          <div className="space-y-2">
            {incidents.slice(0, 5).map(inc => (
              <div key={inc.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all cursor-pointer">
                <span className={clsx('w-2 h-2 rounded-full flex-shrink-0', inc.severity === 'critical' ? 'dot-critical' : inc.severity === 'high' ? 'dot-high' : 'dot-medium')} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-200 truncate">{inc.title}</p>
                  <p className="text-[10px] text-slate-500">{inc.category} · {inc.assignee} · {inc.time}</p>
                </div>
                <Badge level={inc.status} size="sm" dot={false} />
              </div>
            ))}
          </div>
        </div>

        {/* Top vulns */}
        <div className="col-span-12 lg:col-span-6 glass p-5">
          <SectionHeader icon={Bug} title="Critical CVEs" action="View all →" to="/vulnerabilities" />
          <div className="space-y-2">
            {vulnerabilities.slice(0, 5).map(v => (
              <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all cursor-pointer">
                <div className="flex-shrink-0 text-center">
                  <span className={clsx('text-sm font-black', v.cvss >= 9 ? 'text-neon-red' : v.cvss >= 7 ? 'text-neon-orange' : 'text-yellow-400')}>{v.cvss}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-200 truncate">{v.title}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{v.cve} · {v.asset}</p>
                </div>
                <Badge level={v.status} size="sm" dot={false} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Row 5: Weekly + Attack Sources + Compliance ── */}
      <div className="grid grid-cols-12 gap-4">
        {/* Weekly chart */}
        <div className="col-span-12 lg:col-span-5 glass p-5">
          <SectionHeader icon={Activity} title="Weekly Overview" />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyActivity} margin={{ top: 5, right: 10, left: -20, bottom: 0 }} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(79,124,255,0.2)', borderRadius: '12px' }} />
              <Bar dataKey="scans"     fill="#4f7cff" radius={[3,3,0,0]} />
              <Bar dataKey="incidents" fill="#ff3366" radius={[3,3,0,0]} />
              <Bar dataKey="resolved"  fill="#00ff88" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Attack sources */}
        <div className="col-span-12 lg:col-span-3 glass p-5">
          <SectionHeader icon={Globe} title="Attack Origins" />
          <div className="space-y-3">
            {attackSources.map(s => (
              <div key={s.country}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">{s.country}</span>
                  <span className="text-slate-500 font-mono">{s.attacks}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${s.pct}%`, background: 'linear-gradient(90deg, #ff3366, #ff8c42)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance */}
        <div className="col-span-12 lg:col-span-4 glass p-5">
          <SectionHeader icon={Lock} title="Compliance Status" action="Details →" to="/compliance" />
          <div className="space-y-3">
            {complianceData.map(c => (
              <div key={c.framework} className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300 font-semibold">{c.framework}</span>
                    <span className="font-bold" style={{ color: c.color }}>{c.score}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${c.score}%`, background: c.color, boxShadow: `0 0 8px ${c.color}60` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Row 6: Endpoint Health ── */}
      <div className="glass p-5">
        <SectionHeader icon={Eye} title="Endpoint Health Overview" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {endpointHealth.map(ep => {
            const pct = Math.round((ep.healthy / ep.total) * 100)
            return (
              <div key={ep.name} className="glass-sm p-4 hover:border-blue-500/20 transition-all">
                <p className="text-xs font-semibold text-slate-300 mb-3">{ep.name}</p>
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-2xl font-black text-white">{pct}%</span>
                  <span className="text-xs text-slate-500 mb-0.5">healthy</span>
                </div>
                <div className="progress-bar mb-2">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: pct > 95 ? '#00ff88' : pct > 85 ? '#fbbf24' : '#ff3366' }} />
                </div>
                <div className="flex gap-2 text-[10px]">
                  <span className="text-emerald-400">{ep.healthy} OK</span>
                  <span className="text-slate-600">·</span>
                  {ep.warning > 0 && <span className="text-yellow-400">{ep.warning} warn</span>}
                  {ep.critical > 0 && <><span className="text-slate-600">·</span><span className="text-red-400">{ep.critical} crit</span></>}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// Missing import
function Brain(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/>
      <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/>
    </svg>
  )
}
