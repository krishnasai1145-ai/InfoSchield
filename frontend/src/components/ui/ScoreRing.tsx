interface Props { score: number; size?: number; label?: string; animate?: boolean }

export function ScoreRing({ score, size = 140, label = 'Security Score', animate = true }: Props) {
  const r = (size - 24) / 2
  const circ = 2 * Math.PI * r
  const pct = Math.min(100, Math.max(0, score))
  const offset = circ - (pct / 100) * circ

  const color = score >= 80 ? '#00ff88' : score >= 60 ? '#00d4ff' : score >= 40 ? '#fbbf24' : '#ff3366'
  const bg    = score >= 80 ? 'rgba(0,255,136,0.08)' : score >= 60 ? 'rgba(0,212,255,0.08)' : score >= 40 ? 'rgba(251,191,36,0.08)' : 'rgba(255,51,102,0.08)'
  const grade = score >= 80 ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : 'D'

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Outer glow ring */}
        <div className="absolute inset-0 rounded-full opacity-30 blur-md" style={{ background: `radial-gradient(circle, ${color}20, transparent)` }} />

        <svg width={size} height={size} className="-rotate-90">
          {/* Track */}
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
          {/* Progress */}
          <circle
            cx={size/2} cy={size/2} r={r}
            fill="none" stroke={color} strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={animate ? offset : 0}
            style={{ transition: animate ? 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)' : 'none', filter: `drop-shadow(0 0 8px ${color})` }}
          />
          {/* Inner segment markers */}
          {[0,25,50,75].map(tick => {
            const angle = (tick / 100) * 2 * Math.PI
            const x1 = size/2 + (r-14) * Math.cos(angle)
            const y1 = size/2 + (r-14) * Math.sin(angle)
            const x2 = size/2 + (r+2)  * Math.cos(angle)
            const y2 = size/2 + (r+2)  * Math.sin(angle)
            return <line key={tick} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
          })}
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="rounded-full flex flex-col items-center justify-center" style={{ width: size-32, height: size-32, background: bg }}>
            <span className="text-3xl font-black" style={{ color }}>{score}</span>
            <span className="text-xs font-bold opacity-60" style={{ color }}>{grade}</span>
          </div>
        </div>
      </div>
      <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
  )
}
