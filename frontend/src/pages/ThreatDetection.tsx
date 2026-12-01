import { useState } from 'react'
import { ShieldAlert, AlertTriangle, XCircle, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { deviceApps } from '../data/consumerData'
import clsx from 'clsx'

const RISK_BORDER: Record<string, string> = {
  critical: 'border-red-500/25 bg-red-500/5',
  high:     'border-orange-500/25 bg-orange-500/5',
  low:      'border-blue-500/25 bg-blue-500/5',
  clean:    'border-emerald-500/25 bg-emerald-500/5',
}

const RISK_PILL: Record<string, string> = {
  critical: 'bg-red-500/15 text-red-300 border-red-500/20',
  high:     'bg-orange-500/15 text-orange-300 border-orange-500/20',
  low:      'bg-blue-500/15 text-blue-300 border-blue-500/20',
  clean:    'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
}

const RISK_LABEL: Record<string, string> = {
  critical: '🚨 Dangerous — act now',
  high:     '⚠️ Risky — review this app',
  low:      '🔵 Minor concern',
  clean:    '✅ Safe app',
}

export default function ThreatDetection() {
  const [expanded, setExpanded] = useState<number | null>(null)
  const [filter, setFilter]     = useState<'all' | 'critical' | 'high' | 'clean'>('all')

  const shown = filter === 'all' ? deviceApps : deviceApps.filter(a => a.riskLevel === filter)

  const critical = deviceApps.filter(a => a.riskLevel === 'critical').length
  const high     = deviceApps.filter(a => a.riskLevel === 'high').length
  const safe     = deviceApps.filter(a => a.riskLevel === 'clean').length

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">🚨 Threat Detection</h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          We checked every app on your device for suspicious permissions. Many apps quietly ask for access to your camera, microphone, and contacts — even when they don't need it. Here's what we found.
        </p>
      </div>

      {/* How it works callout */}
      <div className="glass p-4 border border-blue-500/20" style={{ background: 'rgba(79,124,255,0.04)' }}>
        <p className="text-xs font-bold text-blue-400 mb-1">💡 How does this work?</p>
        <p className="text-xs text-slate-400 leading-relaxed">
          Every app on your device has permissions — things it's allowed to do, like use your camera or read your contacts.
          Legitimate apps only ask for what they need. A <strong className="text-white">calculator app</strong>, for example,
          needs nothing except basic storage — nothing else. If it's also accessing your microphone or camera, that is a major red flag. 🚩
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Dangerous Apps', val: critical, color: '#ff3366', id: 'critical' },
          { label: 'Risky Apps',     val: high,     color: '#ff8c42', id: 'high'     },
          { label: 'Safe Apps',      val: safe,     color: '#00ff88', id: 'clean'    },
        ].map(x => (
          <button
            key={x.id}
            onClick={() => setFilter(filter === x.id as typeof filter ? 'all' : x.id as typeof filter)}
            className={clsx('glass-sm p-4 text-center transition-all', filter === x.id && 'ring-1 ring-blue-500/40')}

          >
            <p className="text-2xl font-black" style={{ color: x.color }}>{x.val}</p>
            <p className="text-xs text-slate-500">{x.label}</p>
          </button>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {(['all','critical','high','clean'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={clsx('text-xs px-3 py-1.5 rounded-lg border transition-all capitalize font-semibold',
              filter === f ? 'bg-blue-500/20 border-blue-500/40 text-blue-300' : 'border-white/10 text-slate-500 hover:text-slate-200')}
          >
            {f === 'all' ? '📋 All Apps' : f === 'critical' ? '🚨 Dangerous' : f === 'high' ? '⚠️ Risky' : '✅ Safe'}
          </button>
        ))}
      </div>

      {/* App cards */}
      <div className="space-y-3">
        {shown.map(app => (
          <div key={app.id} className={clsx('rounded-xl border transition-all', RISK_BORDER[app.riskLevel])}>
            {/* Header row */}
            <button
              className="w-full flex items-center gap-4 p-4"
              onClick={() => setExpanded(expanded === app.id ? null : app.id)}
            >
              <span className="text-3xl flex-shrink-0">{app.icon}</span>
              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-bold text-white">{app.name}</p>
                  <span className={clsx('text-[10px] px-2 py-0.5 rounded-full border font-semibold', RISK_PILL[app.riskLevel])}>
                    {RISK_LABEL[app.riskLevel]}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {app.risky.length > 0
                    ? `${app.risky.length} suspicious permission${app.risky.length > 1 ? 's' : ''} detected`
                    : 'No suspicious permissions'}
                  {app.runningInBackground && <span className="text-red-400 ml-2 font-semibold">• Running in background</span>}
                </p>
              </div>
              {expanded === app.id ? <ChevronUp className="w-4 h-4 text-slate-500 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />}
            </button>

            {/* Expanded detail */}
            {expanded === app.id && (
              <div className="px-4 pb-4 pt-0 space-y-4 border-t border-white/5">

                {/* Permissions breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  {app.risky.length > 0 && (
                    <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/15">
                      <p className="text-xs font-bold text-red-400 mb-2">🚨 Suspicious Permissions</p>
                      <p className="text-xs text-slate-500 mb-2">These permissions are <strong className="text-white">not needed</strong> for this type of app:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {app.risky.map(p => (
                          <span key={p} className="text-xs px-2.5 py-1 rounded-full bg-red-500/15 text-red-300 border border-red-500/20 font-semibold">{p}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {app.necessary.length > 0 && (
                    <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                      <p className="text-xs font-bold text-emerald-400 mb-2">✅ Normal Permissions</p>
                      <p className="text-xs text-slate-500 mb-2">These are <strong className="text-white">expected</strong> for this app:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {app.necessary.map(p => (
                          <span key={p} className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">{p}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Finding */}
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                  <p className="text-xs font-bold text-white mb-1.5">🤖 What InfoShield AI Found:</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{app.finding}</p>
                </div>

                {/* Action */}
                {app.riskLevel !== 'clean' && (
                  <div className="p-4 rounded-xl border" style={{ background: 'rgba(79,124,255,0.06)', borderColor: 'rgba(79,124,255,0.25)' }}>
                    <p className="text-xs font-bold text-blue-400 mb-1.5">✅ What you should do:</p>
                    <p className="text-sm text-slate-300 leading-relaxed">{app.action}</p>
                    <div className="mt-3 p-3 rounded-lg bg-white/[0.03] border border-white/5">
                      <p className="text-xs font-bold text-slate-400 mb-1">📱 How to revoke permissions (Android):</p>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Go to <strong className="text-slate-200">Settings → Apps → {app.name} → Permissions</strong> and turn off the ones marked in red above.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
