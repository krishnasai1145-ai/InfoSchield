import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useEffect, useState, useRef } from 'react'
import {
  ScanLine, ShieldAlert, Star, Bot,
  MessageCircleWarning, TrendingUp,
  Lock, ChevronRight, Shield, Zap,
  CheckCircle, XCircle, Activity,
} from 'lucide-react'
import { userSecurityScore, deviceApps, suspiciousMessages } from '../data/consumerData'
import { ScoreRing } from '../components/ui/ScoreRing'
import { ThreatRadar } from '../components/ui/ThreatRadar'
import { ParticleField } from '../components/ui/ParticleField'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts'
import clsx from 'clsx'

/* ─── helpers ───────────────────────────────── */
const scoreStatus = (s: number) =>
  s >= 80
    ? { label: 'Protected',     color: '#00ff88', bg: 'rgba(0,255,136,0.08)',   border: 'rgba(0,255,136,0.2)',   emoji: '🛡️', desc: 'Your device is in great shape. Keep it up!' }
    : s >= 60
    ? { label: 'Needs Action',  color: '#fbbf24', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.2)',  emoji: '⚠️',  desc: 'A few issues to fix — your score can reach 85+.' }
    : { label: 'At Risk',       color: '#ff3366', bg: 'rgba(255,51,102,0.08)', border: 'rgba(255,51,102,0.2)',  emoji: '🚨', desc: 'Urgent action needed — your data is at risk right now.' }

function useCounter(target: number, duration = 1400) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let start = 0
    const step = target / (duration / 16)
    const t = setInterval(() => {
      start = Math.min(start + step, target)
      setVal(Math.floor(start))
      if (start >= target) clearInterval(t)
    }, 16)
    return () => clearInterval(t)
  }, [target, duration])
  return val
}

const riskyApps = deviceApps.filter(a => a.riskLevel === 'critical' || a.riskLevel === 'high')
const suspMsgs  = suspiciousMessages.filter(m => m.riskLevel !== 'clean')
const score     = userSecurityScore.total
const status    = scoreStatus(score)

const LIVE_EVENTS = [
  { icon: '🛑', color: '#ff3366', text: 'Calculator Pro accessed microphone in background', t: '2s ago',   sev: 'critical' },
  { icon: '⚠️', color: '#ff8c42', text: 'Battery Saver Ultra tracking GPS location',         t: '1m ago',   sev: 'high' },
  { icon: '📧', color: '#ff8c42', text: 'Phishing email detected from amazon-orders.net',    t: '4m ago',   sev: 'high' },
  { icon: '🔐', color: '#fbbf24', text: '"Install Unknown Apps" setting is ON',              t: '8m ago',   sev: 'medium' },
  { icon: '✅', color: '#00ff88', text: 'Google Chrome — no threats detected',              t: '12m ago',  sev: 'clean' },
  { icon: '📱', color: '#fbbf24', text: 'Free VPN Master reading SMS messages',              t: '18m ago',  sev: 'medium' },
]

const QUICK = [
  { to: '/ai-scan',          icon: ScanLine,             label: 'Scan Device',      color: '#4f7cff', glow: 'rgba(79,124,255,0.25)',   desc: 'Full AI security scan' },
  { to: '/threat-detection', icon: ShieldAlert,          label: 'App Risks',        color: '#ff3366', glow: 'rgba(255,51,102,0.25)',   desc: 'Dangerous permissions' },
  { to: '/phishing',         icon: MessageCircleWarning, label: 'Check Messages',   color: '#ff8c42', glow: 'rgba(255,140,66,0.25)',   desc: 'Scam SMS & emails' },
  { to: '/ai-advisor',       icon: Bot,                  label: 'AI Advisor',       color: '#a855f7', glow: 'rgba(168,85,247,0.25)',   desc: 'Plain-language help' },
  { to: '/security-score',   icon: Star,                 label: 'My Score',         color: '#00d4ff', glow: 'rgba(0,212,255,0.25)',    desc: 'Protection level' },
  { to: '/threat-predictor', icon: TrendingUp,           label: 'Future Risks',     color: '#00ff88', glow: 'rgba(0,255,136,0.25)',    desc: 'Predict & prevent' },
]

const SEV_DOT: Record<string, string> = {
  critical: 'dot-critical', high: 'dot-high', medium: 'dot-medium', clean: 'dot-clean',
}

export default function Home() {
  const { user } = useAuthStore()
  const firstName = user?.full_name?.split(' ')[0] || user?.username || 'Friend'
  const [tick, setTick]   = useState(0)
  const [evIdx, setEvIdx] = useState(0)
  const cRisky  = useCounter(riskyApps.length)
  const cSusp   = useCounter(suspMsgs.length)
  const cScore  = useCounter(score)

  useEffect(() => {
    const t = setInterval(() => { setTick(n => n + 1); setEvIdx(i => (i + 1) % LIVE_EVENTS.length) }, 3200)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ══════════════════════════════════════════
          HERO BANNER
      ══════════════════════════════════════════ */}
      <div className="relative glass overflow-hidden" style={{ minHeight: 280 }}>
        <ParticleField count={45} />

        {/* Background rings */}
        <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full border border-blue-500/8 pointer-events-none" />
        <div className="absolute -right-10 -top-10 w-56 h-56 rounded-full border border-blue-500/5 pointer-events-none" />

        {/* Gradient wash */}
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: 'radial-gradient(ellipse 55% 100% at 15% 50%, rgba(79,124,255,0.1) 0%, transparent 65%)' }} />

        <div className="relative z-10 p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          {/* Left — greeting + status */}
          <div className="flex-1">
            {/* Top badge */}
            <div className="inline-flex items-center gap-2 mb-4 px-3 py-1.5 rounded-full border text-xs font-bold"
                 style={{ background: 'rgba(79,124,255,0.1)', borderColor: 'rgba(79,124,255,0.25)', color: '#4f7cff' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              InfoShield AI is active and monitoring
            </div>

            <h1 className="text-4xl lg:text-5xl font-black text-white leading-[1.1] mb-3">
              Hi {firstName},<br />
              <span className="gradient-text">Cyber Warrior</span> 🛡️
            </h1>
            <p className="text-slate-400 text-lg mb-6 leading-relaxed max-w-lg">
              Let's protect your device together from cyber attacks.<br />
              <span className="text-slate-500 text-base">Your personalised security report is ready.</span>
            </p>

            {/* Status pill */}
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl border mb-6"
                 style={{ background: status.bg, borderColor: status.border }}>
              <span className="text-2xl">{status.emoji}</span>
              <div>
                <p className="text-sm font-black" style={{ color: status.color }}>
                  Device Status: {status.label}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{status.desc}</p>
              </div>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-3">
              {[
                { label: 'Security Score',       val: `${cScore}/100`, color: status.color },
                { label: 'Risky Apps',           val: cRisky,           color: '#ff3366'   },
                { label: 'Suspicious Messages',  val: cSusp,            color: '#ff8c42'   },
              ].map(x => (
                <div key={x.label} className="stat-pill">
                  <span className="font-black" style={{ color: x.color }}>{x.val}</span>
                  <span>{x.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right — score ring + radar */}
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-8 flex-shrink-0">
            <div className="animate-float">
              <ScoreRing score={cScore} size={160} label="Safety Score" />
            </div>
            <div className="flex flex-col items-center gap-2">
              <ThreatRadar size={160} threats={riskyApps.length} />
              <p className="text-[10px] text-slate-600 uppercase tracking-widest font-bold">Threat Radar</p>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          URGENT ALERT STRIP (if issues exist)
      ══════════════════════════════════════════ */}
      {riskyApps.length > 0 && (
        <div className="relative overflow-hidden rounded-2xl border border-red-500/20 p-5"
             style={{ background: 'linear-gradient(135deg, rgba(255,51,102,0.07), rgba(255,107,53,0.04))' }}>
          <div className="scan-overlay" />
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-xl bg-red-500/20 flex items-center justify-center">
              <XCircle className="w-4 h-4 text-red-400" />
            </div>
            <div>
              <p className="text-sm font-black text-red-400">Immediate Action Required</p>
              <p className="text-xs text-slate-500">{riskyApps.length} apps are compromising your privacy right now</p>
            </div>
            <Link to="/threat-detection" className="ml-auto btn-danger text-xs py-2 px-4">
              Fix Now →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {riskyApps.slice(0, 2).map(app => (
              <div key={app.id} className="flex items-start gap-3 p-3 rounded-xl bg-black/20 border border-red-500/10">
                <span className="text-xl flex-shrink-0">{app.icon}</span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-white">{app.name}</p>
                    {app.runningInBackground && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/20 font-bold flex-shrink-0">LIVE</span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{app.risky.join(', ')} permissions</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          QUICK ACTION GRID
      ══════════════════════════════════════════ */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-white">Quick Actions</h2>
          <span className="text-xs text-slate-600">Select any tool to get started</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {QUICK.map((a, i) => (
            <Link
              key={a.to}
              to={a.to}
              className={clsx('glass-hover group p-5 flex flex-col gap-4 animate-fade-in')}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {/* Icon with animated glow ring */}
              <div className="relative w-12 h-12">
                <div
                  className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm"
                  style={{ background: a.glow }}
                />
                <div
                  className="relative w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                  style={{ background: `${a.color}18`, border: `1px solid ${a.color}30` }}
                >
                  <a.icon className="w-5 h-5" style={{ color: a.color }} />
                </div>
              </div>
              <div>
                <p className="text-sm font-bold text-white group-hover:text-white transition-colors">{a.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{a.desc}</p>
              </div>
              <div className="mt-auto flex items-center gap-1 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-all duration-200 -translate-y-1 group-hover:translate-y-0"
                   style={{ color: a.color }}>
                Open <ChevronRight className="w-3 h-3" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════
          METRICS ROW + LIVE FEED
      ══════════════════════════════════════════ */}
      <div className="grid grid-cols-12 gap-4">

        {/* Metric cards */}
        <div className="col-span-12 lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 content-start">
          {[
            { label: 'Risky Apps Found',      val: cRisky, color: '#ff3366', icon: ShieldAlert, to: '/threat-detection', cta: 'View & Fix' },
            { label: 'Suspicious Messages',   val: cSusp,  color: '#ff8c42', icon: MessageCircleWarning, to: '/phishing', cta: 'Review' },
            { label: 'Settings to Fix',       val: 3,      color: '#fbbf24', icon: Lock,        to: '/security-score',   cta: 'Fix Now' },
          ].map((m, i) => (
            <Link
              key={i}
              to={m.to}
              className="glass group p-5 flex flex-col gap-3 hover:scale-[1.02] transition-all duration-200"
              style={{ borderColor: `${m.color}20` }}
            >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl" style={{ background: `${m.color}15` }}>
                  <m.icon className="w-4 h-4" style={{ color: m.color }} />
                </div>
                <span className="text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: m.color }}>
                  {m.cta} →
                </span>
              </div>
              <div>
                <p className="text-3xl font-black" style={{ color: m.color }}>{m.val}</p>
                <p className="text-xs text-slate-500 mt-0.5">{m.label}</p>
              </div>
              {/* Bottom glow line */}
              <div className="h-0.5 rounded-full opacity-30"
                   style={{ background: `linear-gradient(90deg, ${m.color}, transparent)` }} />
            </Link>
          ))}

          {/* Score history mini chart */}
          <div className="sm:col-span-3 glass p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-neon-blue" /> Security Score This Week
              </p>
              <Link to="/security-score" className="text-[10px] text-blue-400 font-semibold">Full report →</Link>
            </div>
            <ResponsiveContainer width="100%" height={90}>
              <AreaChart data={userSecurityScore.history} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                <defs>
                  <linearGradient id="gScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor={status.color} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={status.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="day" tick={{ fill: '#334155', fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#334155', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(6,11,20,0.97)', border: '1px solid rgba(79,124,255,0.22)', borderRadius: '12px', fontSize: 11 }}
                />
                <Area type="monotone" dataKey="score" stroke={status.color} fill="url(#gScore)" strokeWidth={2} dot={{ fill: status.color, r: 2.5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live event feed */}
        <div className="col-span-12 lg:col-span-5 glass p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-header">
              <div className="relative">
                <div className="w-2 h-2 rounded-full bg-red-400" />
                <div className="absolute inset-0 rounded-full bg-red-400 animate-ring-expand" />
              </div>
              Live Security Feed
            </h3>
            <span className="text-[10px] font-black text-red-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />LIVE
            </span>
          </div>

          <div className="space-y-2 flex-1">
            {LIVE_EVENTS.map((ev, i) => (
              <div
                key={i}
                className={clsx(
                  'flex items-start gap-3 p-3 rounded-xl border transition-all duration-500',
                  i === evIdx ? 'border-blue-500/20 bg-blue-500/5' : 'border-white/[0.04] bg-white/[0.015]'
                )}
              >
                <span className={clsx('flex-shrink-0 mt-0.5', SEV_DOT[ev.sev] ?? 'dot-low')} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{ev.text}</p>
                </div>
                <span className="text-[10px] text-slate-600 flex-shrink-0 font-mono">{ev.t}</span>
              </div>
            ))}
          </div>

          <Link to="/threat-detection" className="mt-4 btn-secondary text-xs py-2 w-full text-center">
            View All Threats →
          </Link>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          SAFETY TIP — premium card
      ══════════════════════════════════════════ */}
      <div className="relative glass p-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: 'radial-gradient(ellipse 60% 100% at 90% 50%, rgba(79,124,255,0.07), transparent)' }} />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
               style={{ background: 'linear-gradient(135deg, rgba(79,124,255,0.3), rgba(0,212,255,0.2))', border: '1px solid rgba(79,124,255,0.3)' }}>
            <Zap className="w-6 h-6 text-neon-blue" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-xs font-black text-blue-400 uppercase tracking-widest">Safety Tip of the Day</p>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              <span className="font-black text-white">Never share OTPs with anyone</span> — not your bank, police, or government. They will <em>never</em> ask for it. If someone asks, hang up and call your bank directly on the number printed on your card.
            </p>
          </div>
          <div className="flex flex-col gap-2 flex-shrink-0">
            <Link to="/ai-advisor" className="btn-primary text-xs px-4 py-2">Ask AI →</Link>
            <Link to="/phishing"   className="btn-secondary text-xs px-4 py-2">Check messages</Link>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          INFOSHIELD FEATURES STRIP
      ══════════════════════════════════════════ */}
      <div className="glass p-5">
        <p className="text-xs font-black text-slate-500 uppercase tracking-widest text-center mb-5">What InfoShield Protects You From</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: '🕵️', label: 'Spyware', desc: 'Apps secretly recording you' },
            { icon: '🎣', label: 'Phishing', desc: 'Fake banks & scam messages' },
            { icon: '🔓', label: 'Data Theft', desc: 'Stolen passwords & accounts' },
            { icon: '📡', label: 'Tracking', desc: 'Hidden location monitoring' },
          ].map(x => (
            <div key={x.label} className="glass-sm p-4 text-center hover:border-blue-500/20 transition-all">
              <span className="text-3xl block mb-2">{x.icon}</span>
              <p className="text-xs font-bold text-white mb-1">{x.label}</p>
              <p className="text-[10px] text-slate-500 leading-relaxed">{x.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
