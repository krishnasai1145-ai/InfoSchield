import { useState } from 'react'
import { MessageCircleWarning, CheckCircle, AlertTriangle, XCircle, ChevronDown, ChevronUp, Search } from 'lucide-react'
import { suspiciousMessages } from '../data/consumerData'
import clsx from 'clsx'

const RISK_STYLE: Record<string, string> = {
  critical: 'border-red-500/25 bg-red-500/5',
  high:     'border-orange-500/25 bg-orange-500/5',
  medium:   'border-yellow-500/25 bg-yellow-500/5',
  clean:    'border-emerald-500/25 bg-emerald-500/5',
}
const RISK_LABEL: Record<string, string> = {
  critical: '🚨 Definitely a Scam',
  high:     '⚠️ Very Likely a Scam',
  medium:   '🔶 Possibly Suspicious',
  clean:    '✅ Looks Legitimate',
}
const SOURCE_ICON: Record<string, string> = {
  SMS: '📱', Email: '📧', WhatsApp: '💬',
}

export default function PhishingDetection() {
  const [expanded, setExpanded] = useState<number | null>(null)
  const [checkInput, setCheckInput] = useState('')
  const [checkResult, setCheckResult] = useState<null | 'suspicious' | 'likely-safe'>(null)

  const suspicious = suspiciousMessages.filter(m => m.riskLevel !== 'clean')
  const safe       = suspiciousMessages.filter(m => m.riskLevel === 'clean')

  const quickCheck = () => {
    const lower = checkInput.toLowerCase()
    const redFlags = ['click here', 'verify', 'suspended', 'otp', 'block', 'free', 'won', 'congratulations', 'urgent', 'immediately', 'bank', 'refund', 'prize', 'claim', 'bit.ly', '.tk', '.xyz', '.ru']
    const hits = redFlags.filter(f => lower.includes(f))
    setCheckResult(hits.length >= 2 ? 'suspicious' : 'likely-safe')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">🎣 Phishing Detection</h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Phishing means someone is pretending to be a trusted person or company (like your bank or Amazon) to trick you into giving them your money or personal details. We scanned your messages — here's what we found.
        </p>
      </div>

      {/* What is phishing callout */}
      <div className="glass p-4 border border-blue-500/20" style={{ background: 'rgba(79,124,255,0.04)' }}>
        <p className="text-xs font-bold text-blue-400 mb-1">💡 How to spot a scam message in 5 seconds:</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
          {[
            '🚨 Creates panic — "Your account is BLOCKED"',
            '⏰ Fake urgency — "Act within 24 hours"',
            '🔗 Suspicious link — not the official website',
            '🎁 Too good to be true — "You won ₹1 lakh"',
            '💳 Asks for OTP, PIN, or card details',
            '📞 Asks you to call an unknown number',
          ].map((tip, i) => (
            <div key={i} className="text-xs text-slate-400 flex items-center gap-1.5">
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick check tool */}
      <div className="glass p-5">
        <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
          <Search className="w-4 h-4 text-neon-blue" /> Quick Message Checker
        </h2>
        <p className="text-xs text-slate-500 mb-3">Paste any suspicious SMS or email text below and we'll tell you if it's a scam.</p>
        <textarea
          className="input h-24 resize-none text-sm font-mono"
          placeholder="Paste the suspicious message here…"
          value={checkInput}
          onChange={e => { setCheckInput(e.target.value); setCheckResult(null) }}
        />
        <button onClick={quickCheck} disabled={!checkInput.trim()} className="btn-primary text-sm mt-3">
          Check This Message
        </button>
        {checkResult && (
          <div className={clsx('mt-4 p-4 rounded-xl border animate-fade-in flex items-start gap-3', checkResult === 'suspicious' ? 'border-red-500/25 bg-red-500/5' : 'border-emerald-500/25 bg-emerald-500/5')}>
            <span className="text-2xl">{checkResult === 'suspicious' ? '🚨' : '✅'}</span>
            <div>
              <p className={clsx('font-bold text-sm', checkResult === 'suspicious' ? 'text-red-400' : 'text-emerald-400')}>
                {checkResult === 'suspicious' ? 'This looks like a SCAM!' : 'This message looks okay'}
              </p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {checkResult === 'suspicious'
                  ? 'We found multiple red flags in this message. Do NOT click any links or share any information. Delete this message and block the sender.'
                  : 'No obvious scam patterns detected. But always be careful — when in doubt, contact the official company directly.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Scam Messages', val: suspicious.length, color: '#ff3366', emoji: '🚨' },
          { label: 'Safe Messages', val: safe.length,       color: '#00ff88', emoji: '✅' },
          { label: 'Total Scanned', val: suspiciousMessages.length, color: '#4f7cff', emoji: '📊' },
        ].map(x => (
          <div key={x.label} className="glass-sm p-4 text-center">
            <p className="text-xl mb-1">{x.emoji}</p>
            <p className="text-2xl font-black" style={{ color: x.color }}>{x.val}</p>
            <p className="text-xs text-slate-500">{x.label}</p>
          </div>
        ))}
      </div>

      {/* Message list */}
      <div>
        <h2 className="text-base font-bold text-white mb-3">📋 Scanned Messages</h2>
        <div className="space-y-3">
          {suspiciousMessages.map(msg => (
            <div key={msg.id} className={clsx('rounded-xl border transition-all', RISK_STYLE[msg.riskLevel])}>
              <button
                className="w-full flex items-start gap-3 p-4 text-left"
                onClick={() => setExpanded(expanded === msg.id ? null : msg.id)}
              >
                <span className="text-2xl flex-shrink-0 mt-0.5">{SOURCE_ICON[msg.source]}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-xs font-bold text-slate-200">{msg.source}</span>
                    <span className="text-xs text-slate-500">from {msg.sender}</span>
                    <span className="text-xs text-slate-600 ml-auto">{msg.time}</span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{msg.preview}</p>
                  <p className="text-xs font-bold mt-1.5" style={{
                    color: msg.riskLevel === 'critical' ? '#ff3366' : msg.riskLevel === 'high' ? '#ff8c42' : msg.riskLevel === 'medium' ? '#fbbf24' : '#00ff88'
                  }}>
                    {RISK_LABEL[msg.riskLevel]}
                    {msg.riskScore > 0 && <span className="text-slate-500 font-normal ml-2">({msg.riskScore}% risk)</span>}
                  </p>
                </div>
                {expanded === msg.id ? <ChevronUp className="w-4 h-4 text-slate-500 flex-shrink-0 mt-1" /> : <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0 mt-1" />}
              </button>

              {expanded === msg.id && msg.riskLevel !== 'clean' && (
                <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-4">
                  {/* Full message */}
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5">
                    <p className="text-xs font-bold text-slate-400 mb-1.5">Full Message:</p>
                    <p className="text-xs text-slate-300 leading-relaxed italic">"{msg.preview}"</p>
                  </div>

                  {/* Red flags */}
                  <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/15">
                    <p className="text-xs font-bold text-red-400 mb-2">🚩 Why this is suspicious:</p>
                    <ul className="space-y-1">
                      {msg.indicators.map((ind, i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                          <span className="text-red-400 mt-0.5 flex-shrink-0">•</span>{ind}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* What to do */}
                  <div className="p-3 rounded-xl border" style={{ background: 'rgba(79,124,255,0.05)', borderColor: 'rgba(79,124,255,0.2)' }}>
                    <p className="text-xs font-bold text-blue-400 mb-1.5">✅ What you should do:</p>
                    <p className="text-xs text-slate-300 leading-relaxed">{msg.advice}</p>
                  </div>
                </div>
              )}

              {expanded === msg.id && msg.riskLevel === 'clean' && (
                <div className="px-4 pb-4 pt-4 border-t border-white/5">
                  <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <p className="text-xs text-slate-300">{msg.advice}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
