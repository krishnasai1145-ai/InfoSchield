import { useEffect, useState } from 'react'
import { liveEvents } from '../../data/mockData'
import clsx from 'clsx'

const TYPE_COLOR: Record<string, string> = {
  BLOCK:   'text-red-400 bg-red-500/10 border-red-500/20',
  ALERT:   'text-orange-400 bg-orange-500/10 border-orange-500/20',
  SCAN:    'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  LOGIN:   'text-blue-400 bg-blue-500/10 border-blue-500/20',
  MALWARE: 'text-red-400 bg-red-500/10 border-red-500/20',
  PATCH:   'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  AUTH:    'text-purple-400 bg-purple-500/10 border-purple-500/20',
}

const SEV_DOT: Record<string, string> = {
  critical: 'dot-critical',
  high:     'dot-high',
  medium:   'dot-medium',
  low:      'dot-low',
}

function getTime() {
  const now = new Date()
  return `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`
}

export function LiveEventFeed() {
  const [events, setEvents] = useState(liveEvents)

  useEffect(() => {
    const newEvents = [
      { id: 101, type: 'ALERT',   severity: 'high',     msg: 'Suspicious PowerShell execution detected on endpoint WIN-DEV-019' },
      { id: 102, type: 'BLOCK',   severity: 'critical', msg: 'Outbound connection to known botnet C2: 91.92.252.0 blocked' },
      { id: 103, type: 'LOGIN',   severity: 'low',      msg: 'Successful MFA login: a.sharma from Singapore (new location)' },
      { id: 104, type: 'SCAN',    severity: 'medium',   msg: 'Vulnerability scan completed: 3 new critical findings on API-GW-01' },
      { id: 105, type: 'MALWARE', severity: 'critical', msg: 'Trojan.GenericKD.65432 quarantined on LAPTOP-SALES-07' },
    ]
    let i = 0
    const interval = setInterval(() => {
      if (i < newEvents.length) {
        const ev = { ...newEvents[i], ts: getTime() }
        setEvents(prev => [ev, ...prev.slice(0, 14)])
        i++
      }
    }, 3500)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="event-feed space-y-1.5 pr-1">
      {events.map((ev, idx) => (
        <div
          key={`${ev.id}-${idx}`}
          className={clsx('flex items-start gap-3 p-2.5 rounded-lg border transition-all duration-500', idx === 0 ? 'opacity-100' : 'opacity-90', 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04]')}
          style={{ animation: idx === 0 ? 'fadeIn 0.4s ease-out' : undefined }}
        >
          <span className={clsx('flex-shrink-0 mt-0.5', SEV_DOT[ev.severity] ?? 'dot-low')} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className={clsx('text-[10px] font-bold px-1.5 py-0.5 rounded border', TYPE_COLOR[ev.type] ?? 'text-slate-400')}>{ev.type}</span>
              <span className="text-[10px] text-slate-600 font-mono flex-shrink-0">{ev.ts}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{ev.msg}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
