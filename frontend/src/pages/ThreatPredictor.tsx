import { TrendingUp, Shield, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react'
import { threatPredictions } from '../data/consumerData'
import { useState } from 'react'
import clsx from 'clsx'

const SEV_STYLE: Record<string, { bar: string; badge: string; border: string; bg: string }> = {
  critical: { bar: '#ff3366', badge: 'bg-red-500/15 text-red-300 border-red-500/20',    border: 'border-red-500/20',    bg: 'bg-red-500/5'    },
  high:     { bar: '#ff8c42', badge: 'bg-orange-500/15 text-orange-300 border-orange-500/20', border: 'border-orange-500/20', bg: 'bg-orange-500/5' },
  medium:   { bar: '#fbbf24', badge: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/20', border: 'border-yellow-500/20', bg: 'bg-yellow-500/5' },
}

const EMOJI: Record<string, string> = { critical: '🚨', high: '⚠️', medium: '🔶' }

export default function ThreatPredictor() {
  const [expanded, setExpanded] = useState<number | null>(1)

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">🔮 Threat Predictor</h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Based on your device behaviour, app usage, and current settings, our AI predicts what security risks are most likely to affect you — before they happen.
        </p>
      </div>

      {/* Intro callout */}
      <div className="glass p-5 border border-purple-500/20" style={{ background: 'rgba(168,85,247,0.05)' }}>
        <div className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">🔮</span>
          <div>
            <p className="text-sm font-bold text-white mb-1">How does the predictor work?</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              InfoShield AI looks at patterns in your device — which apps have risky permissions, whether your settings are secure, and what threats are most common for people in your region right now.
              It then tells you which risks are most likely to affect you personally, so you can prevent them before they happen.
            </p>
          </div>
        </div>
      </div>

      {/* Overview strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Risks Identified',  val: threatPredictions.length,                                   color: '#ff3366' },
          { label: 'Critical Risk',     val: threatPredictions.filter(t => t.severity === 'critical').length, color: '#ff3366' },
          { label: 'High Risk',         val: threatPredictions.filter(t => t.severity === 'high').length,     color: '#ff8c42' },
          { label: 'Preventable',       val: `${threatPredictions.length}/${threatPredictions.length}`,        color: '#00ff88' },
        ].map(x => (
          <div key={x.label} className="glass-sm p-4 text-center">
            <p className="text-2xl font-black" style={{ color: x.color }}>{x.val}</p>
            <p className="text-xs text-slate-500">{x.label}</p>
          </div>
        ))}
      </div>

      {/* Predictions */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-white">📋 Predicted Risks For You</h2>
        {threatPredictions.map(pred => {
          const s = SEV_STYLE[pred.severity]
          return (
            <div key={pred.id} className={clsx('rounded-xl border', s.border, s.bg)}>
              {/* Header */}
              <button
                className="w-full flex items-start gap-4 p-5 text-left"
                onClick={() => setExpanded(expanded === pred.id ? null : pred.id)}
              >
                <span className="text-2xl flex-shrink-0">{EMOJI[pred.severity]}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <p className="text-sm font-bold text-white">{pred.title}</p>
                    <span className={clsx('text-[10px] px-2 py-0.5 rounded-full border font-semibold capitalize', s.badge)}>
                      {pred.severity} risk
                    </span>
                    <span className="text-[10px] text-slate-500 ml-auto">{pred.timeframe}</span>
                  </div>

                  {/* Probability bar */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{ width: `${pred.probability}%`, background: s.bar, boxShadow: `0 0 8px ${s.bar}50` }}
                      />
                    </div>
                    <span className="text-sm font-black flex-shrink-0" style={{ color: s.bar }}>
                      {pred.probability}%
                    </span>
                    <span className="text-xs text-slate-500 flex-shrink-0">likelihood</span>
                  </div>
                </div>
                {expanded === pred.id
                  ? <ChevronUp className="w-4 h-4 text-slate-500 flex-shrink-0 mt-1" />
                  : <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0 mt-1" />}
              </button>

              {/* Expanded */}
              {expanded === pred.id && (
                <div className="px-5 pb-5 space-y-4 border-t border-white/5 pt-4">
                  {/* Why */}
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                    <p className="text-xs font-bold text-white mb-2">🤔 Why is this a risk for you?</p>
                    <p className="text-sm text-slate-300 leading-relaxed">{pred.reasoning}</p>
                  </div>

                  {/* Prevention steps */}
                  <div className="p-4 rounded-xl border" style={{ background: 'rgba(79,124,255,0.05)', borderColor: 'rgba(79,124,255,0.2)' }}>
                    <p className="text-xs font-bold text-blue-400 mb-3">🛡️ How to protect yourself — step by step:</p>
                    <div className="space-y-2.5">
                      {pred.prevention.map((step, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                                style={{ background: 'linear-gradient(135deg, #4f7cff, #00d4ff)', minWidth: '1.5rem' }}>
                            {i + 1}
                          </span>
                          <p className="text-sm text-slate-300 leading-relaxed">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Good news */}
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                    <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <p className="text-xs text-slate-300">
                      <strong className="text-white">Good news:</strong> This risk is 100% preventable. Following the steps above will significantly reduce your chances of being affected.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* General tips */}
      <div className="glass p-5">
        <h2 className="text-base font-bold text-white mb-3">🌟 Top 3 Things That Would Most Improve Your Safety Right Now</h2>
        <div className="space-y-3">
          {[
            { n: 1, tip: 'Set up 2-factor authentication on your email and bank accounts. This one action stops 99.9% of account takeovers.', emoji: '🔐' },
            { n: 2, tip: 'Remove suspicious permissions from Calculator Pro, Battery Saver Ultra, and Cleaner & Speed Booster. These 3 apps alone are your biggest privacy threat.', emoji: '📱' },
            { n: 3, tip: 'Turn off "Install from Unknown Sources" in your phone settings. This is the most common way malware gets onto Android phones.', emoji: '⚙️' },
          ].map(x => (
            <div key={x.n} className="flex items-start gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-xl flex-shrink-0">{x.emoji}</span>
              <div>
                <p className="text-xs font-bold text-blue-400 mb-0.5">Priority {x.n}</p>
                <p className="text-sm text-slate-300 leading-relaxed">{x.tip}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
