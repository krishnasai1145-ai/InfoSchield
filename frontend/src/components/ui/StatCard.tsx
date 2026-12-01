import { useEffect, useState } from 'react'
import clsx from 'clsx'

interface Props {
  label: string
  value: number | string
  sub?: string
  icon: React.ElementType
  color?: 'blue' | 'cyan' | 'green' | 'red' | 'orange' | 'purple'
  trend?: number
  animate?: boolean
  className?: string
}

const colorMap = {
  blue:   { icon: 'text-neon-blue',   bg: 'bg-blue-500/10',   border: 'border-blue-500/20',   glow: 'shadow-neon-blue/20' },
  cyan:   { icon: 'text-neon-cyan',   bg: 'bg-cyan-500/10',   border: 'border-cyan-500/20',   glow: 'shadow-neon-cyan/20' },
  green:  { icon: 'text-neon-green',  bg: 'bg-emerald-500/10',border: 'border-emerald-500/20',glow: 'shadow-neon-green/20' },
  red:    { icon: 'text-neon-red',    bg: 'bg-red-500/10',    border: 'border-red-500/20',    glow: 'shadow-neon-red/20' },
  orange: { icon: 'text-neon-orange', bg: 'bg-orange-500/10', border: 'border-orange-500/20', glow: 'shadow-neon-orange/20' },
  purple: { icon: 'text-purple-400',  bg: 'bg-purple-500/10', border: 'border-purple-500/20', glow: 'shadow-purple-500/20' },
}

function useCounter(target: number, duration = 1200) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (typeof target !== 'number') return
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setVal(target); clearInterval(timer) }
      else setVal(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])
  return val
}

export function StatCard({ label, value, sub, icon: Icon, color = 'blue', trend, animate = true, className }: Props) {
  const c = colorMap[color]
  const numVal = typeof value === 'number' ? value : 0
  const counted = useCounter(animate ? numVal : 0)
  const displayVal = typeof value === 'number' ? (animate ? counted.toLocaleString() : value.toLocaleString()) : value

  return (
    <div className={clsx('metric-card glass-hover group', className)}>
      {/* Top shimmer line */}
      <div className={clsx('absolute top-0 left-0 right-0 h-px', c.border.replace('border-','bg-'))} style={{ background: `linear-gradient(90deg, transparent, ${color === 'blue' ? '#4f7cff' : color === 'cyan' ? '#00d4ff' : color === 'green' ? '#00ff88' : color === 'red' ? '#ff3366' : color === 'orange' ? '#ff8c42' : '#a855f7'}40, transparent)` }} />

      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{label}</p>
          <p className={clsx('text-3xl font-black', c.icon)}>{displayVal}</p>
          {sub && <p className="text-xs text-slate-500 mt-1.5">{sub}</p>}
          {trend !== undefined && (
            <div className={clsx('flex items-center gap-1 mt-2 text-xs font-semibold', trend > 0 ? 'text-red-400' : 'text-emerald-400')}>
              <span>{trend > 0 ? '↑' : '↓'}</span>
              <span>{Math.abs(trend)}% from yesterday</span>
            </div>
          )}
        </div>
        <div className={clsx('p-3 rounded-xl border', c.bg, c.border)}>
          <Icon className={clsx('w-5 h-5', c.icon)} />
        </div>
      </div>

      {/* Bottom glow */}
      <div className="absolute bottom-0 left-6 right-6 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: `linear-gradient(90deg, transparent, ${color === 'blue' ? '#4f7cff' : color === 'cyan' ? '#00d4ff' : '#00ff88'}60, transparent)` }} />
    </div>
  )
}
