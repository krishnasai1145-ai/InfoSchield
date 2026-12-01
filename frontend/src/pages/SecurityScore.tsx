import { userSecurityScore, deviceSettings } from '../data/consumerData'
import { ScoreRing } from '../components/ui/ScoreRing'
import { CheckCircle, XCircle, AlertTriangle, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import clsx from 'clsx'

const { total: score, breakdown, history } = userSecurityScore

const statusInfo = score >= 80
  ? { label: 'Protected 🛡️',         color: '#00ff88', bg: 'rgba(0,255,136,0.08)',   border: 'rgba(0,255,136,0.2)',   msg: "Great job! Your device is well protected. Keep doing what you're doing.", emoji: '🎉' }
  : score >= 60
  ? { label: 'Needs Some Action ⚠️', color: '#fbbf24', bg: 'rgba(251,191,36,0.08)',  border: 'rgba(251,191,36,0.2)',  msg: "You're close to being protected! Fix the issues below and your score will jump above 80.", emoji: '💪' }
  : { label: 'Your Device Is In Danger 🚨', color: '#ff3366', bg: 'rgba(255,51,102,0.08)', border: 'rgba(255,51,102,0.2)', msg: 'Please take action immediately. Several serious issues are putting your personal data, money, and privacy at risk.', emoji: '🆘' }

const fixes = [
  { issue: '"Install Unknown Apps" is turned ON', steps: 'Go to Settings → Security → Install Unknown Apps → Turn OFF for all apps.', severity: 'critical' },
  { issue: 'Automatic updates are OFF',            steps: 'Go to Settings → Software Update → Enable Auto Download & Install.', severity: 'critical' },
  { issue: 'Two-factor authentication not set up', steps: 'Open your Google/Apple account → Security → 2-Step Verification → Turn ON.', severity: 'critical' },
  { issue: 'Bluetooth is always on',               steps: 'Swipe down from the top of your screen and turn off Bluetooth when not using it.', severity: 'high' },
  { issue: 'Public Wi-Fi auto-connect is ON',      steps: 'Go to Settings → Wi-Fi → Saved Networks → Remove public networks or disable auto-connect.', severity: 'high' },
]

export default function SecurityScore() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">⭐ Your Security Score</h1>
        <p className="text-slate-400 text-sm">We check your device settings, apps, and habits to give you a simple score. The higher the better!</p>
      </div>

      {/* Main score card */}
      <div className="glass p-8 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none"
             style={{ background: `radial-gradient(ellipse 60% 80% at 20% 50%, ${statusInfo.color}, transparent)` }} />
        <div className="relative z-10 flex-shrink-0">
          <ScoreRing score={score} size={180} label="Overall Score" />
        </div>
        <div className="relative z-10 flex-1">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl mb-3 border"
               style={{ background: statusInfo.bg, borderColor: statusInfo.border }}>
            <span className="text-xl">{statusInfo.emoji}</span>
            <span className="text-sm font-bold" style={{ color: statusInfo.color }}>{statusInfo.label}</span>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed mb-4">{statusInfo.msg}</p>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Below 60',  val: '🚨 Danger',     color: '#ff3366' },
              { label: '60 – 80',   val: '⚠️ Needs Work', color: '#fbbf24' },
              { label: 'Above 80',  val: '✅ Protected',   color: '#00ff88' },
            ].map(x => (
              <div key={x.label} className="glass-sm p-3 text-center">
                <p className="text-xs font-bold" style={{ color: x.color }}>{x.val}</p>
                <p className="text-[10px] text-slate-600 mt-0.5">{x.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Score history */}
      <div className="glass p-5">
        <h2 className="text-base font-bold text-white mb-4">📈 Your Score This Week</h2>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={history} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={statusInfo.color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={statusInfo.color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="day" tick={{ fill: '#475569', fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(79,124,255,0.2)', borderRadius: '12px' }} />
            <Area type="monotone" dataKey="score" stroke={statusInfo.color} fill="url(#gScore)" strokeWidth={2} dot={{ fill: statusInfo.color, r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Score breakdown */}
      <div className="glass p-5">
        <h2 className="text-base font-bold text-white mb-4">📊 Score Breakdown</h2>
        <div className="space-y-4">
          {breakdown.map(b => {
            const pct = b.score
            const color = pct >= 80 ? '#00ff88' : pct >= 60 ? '#fbbf24' : '#ff3366'
            return (
              <div key={b.label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-300 font-medium">{b.label}</span>
                  <span className="font-bold" style={{ color }}>{pct}/100</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-1000"
                       style={{ width: `${pct}%`, background: color, boxShadow: `0 0 8px ${color}50` }} />
                </div>
                <p className="text-xs text-slate-600 mt-1">Weight: {b.weight}% of total score</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Action plan */}
      <div className="glass p-5">
        <h2 className="text-base font-bold text-white mb-1">🛠️ Your Personal Action Plan</h2>
        <p className="text-slate-500 text-xs mb-4">Fix these issues step by step. Each one will raise your score.</p>
        <div className="space-y-3">
          {fixes.map((f, i) => (
            <div
              key={i}
              className={clsx('p-4 rounded-xl border', f.severity === 'critical' ? 'border-red-500/20 bg-red-500/5' : 'border-orange-500/20 bg-orange-500/5')}
            >
              <div className="flex items-start gap-3">
                <span className="text-lg flex-shrink-0">{f.severity === 'critical' ? '🚨' : '⚠️'}</span>
                <div>
                  <p className="text-sm font-bold text-white">{f.issue}</p>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    <strong className="text-slate-200">How to fix: </strong>{f.steps}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 p-4 rounded-xl border border-blue-500/20 bg-blue-500/5">
          <p className="text-xs text-blue-400 font-bold mb-1">💡 Fixing all issues above will raise your score to ~87</p>
          <p className="text-xs text-slate-400">That puts you in the <strong className="text-white">Protected</strong> zone. It takes about 10 minutes total.</p>
        </div>
      </div>

      {/* Device settings checklist */}
      <div className="glass p-5">
        <h2 className="text-base font-bold text-white mb-4">✅ Device Settings Checklist</h2>
        <div className="space-y-2">
          {deviceSettings.map(s => {
            const isGood = s.status && !s.setting.includes('Unknown') && !s.setting.includes('Auto-connect')
            const isBad  = (!s.status && s.importance === 'critical') || (s.status && (s.setting.includes('Unknown') || s.setting.includes('Auto-connect')))
            return (
              <div key={s.id} className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <span className="mt-0.5 flex-shrink-0">
                  {isGood ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : isBad ? <XCircle className="w-4 h-4 text-red-400" /> : <AlertTriangle className="w-4 h-4 text-yellow-400" />}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{s.setting}</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{s.tip}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
