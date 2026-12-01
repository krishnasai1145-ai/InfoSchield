import { useState, useEffect, useRef } from 'react'
import {
  Loader2, Send, Lightbulb, TrendingUp, FileText,
  AlertTriangle, Sparkles, ChevronRight, BarChart2,
} from 'lucide-react'
import { aiApi } from '../services/api'
import { aiInsights, monthlyTrend } from '../data/mockData'
import { Badge } from '../components/ui/Badge'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart,
} from 'recharts'
import toast from 'react-hot-toast'
import clsx from 'clsx'

function Brain({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/>
      <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/>
    </svg>
  )
}

const QUICK = [
  'Analyze our current threat landscape and top 3 risks this week',
  'CVE-2024-3400 affects our Palo Alto firewall — what should we do?',
  'Draft an executive security summary for our board meeting',
  'Our EDR flagged PowerShell encoded commands — is this malicious?',
  'How do we improve from 73 to 90 security score?',
  'Explain the LockBit ransomware attack chain in simple terms',
]

interface Message { role: 'user' | 'ai'; text: string; ts: Date }

export default function AIInsights() {
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: "Hello! I'm your InfoShield AI Security Copilot. I can analyze threats, explain CVEs, generate reports, and provide strategic security recommendations. What would you like to know?", ts: new Date() },
  ])
  const [tips, setTips]       = useState<{ category: string; tip: string; priority: string }[]>([])
  const chatRef               = useRef<HTMLDivElement>(null)
  const [analysisType, setType] = useState('general')

  useEffect(() => {
    aiApi.tips().then(r => setTips(r.data.tips)).catch(() => {})
  }, [])

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const send = async (text?: string) => {
    const q = (text ?? input).trim()
    if (!q) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: q, ts: new Date() }])
    setLoading(true)
    try {
      const { data } = await aiApi.analyze(q, analysisType)
      setMessages(prev => [...prev, { role: 'ai', text: data.insight, ts: new Date() }])
    } catch {
      toast.error('AI unavailable — add GEMINI_API_KEY to backend/.env')
      setMessages(prev => [...prev, { role: 'ai', text: 'AI analysis requires a Gemini API key. Add GEMINI_API_KEY to your backend/.env file and restart the server.', ts: new Date() }])
    } finally { setLoading(false) }
  }

  const PRIORITY_BAR: Record<string, string> = {
    critical: 'bg-red-500',
    high: 'bg-orange-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500',
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-white mb-1 flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #a855f7, #4f7cff)' }}>
            <Brain className="w-4 h-4 text-white" />
          </div>
          AI Security Copilot
        </h1>
        <p className="text-sm text-slate-400">Powered by Gemini AI — threat intelligence, analysis, and strategic guidance</p>
      </div>

      <div className="grid grid-cols-12 gap-5">
        {/* Chat */}
        <div className="col-span-12 xl:col-span-7 glass flex flex-col" style={{ height: '680px' }}>
          {/* Chat header */}
          <div className="flex items-center gap-3 p-4 border-b border-white/5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #a855f7, #4f7cff)' }}>
              <Brain className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">InfoShield AI</p>
              <p className="text-[10px] text-emerald-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />Online · Gemini 1.5 Flash</p>
            </div>
            <div className="ml-auto flex gap-1.5">
              {[['general','General'],['threat','Threat'],['incident','Incident']].map(([v,l]) => (
                <button key={v} onClick={() => setType(v)} className={clsx('text-xs px-2.5 py-1 rounded-lg border transition-all', analysisType === v ? 'bg-purple-500/20 border-purple-500/40 text-purple-300' : 'border-white/5 text-slate-500 hover:text-slate-200')}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={clsx('flex gap-3', m.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
                <div className={clsx('w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold', m.role === 'ai' ? 'bg-purple-500/20 text-purple-400' : 'text-white')} style={m.role === 'user' ? { background: 'linear-gradient(135deg, #4f7cff, #00d4ff)' } : {}}>
                  {m.role === 'ai' ? <Brain className="w-4 h-4" /> : 'U'}
                </div>
                <div className={clsx('max-w-[80%] rounded-xl p-3.5 text-sm leading-relaxed', m.role === 'ai' ? 'bg-white/[0.03] border border-white/5 text-slate-200' : 'text-white')} style={m.role === 'user' ? { background: 'linear-gradient(135deg, rgba(79,124,255,0.3), rgba(0,212,255,0.2))', border: '1px solid rgba(79,124,255,0.3)' } : {}}>
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  <p className="text-[10px] text-slate-600 mt-1.5">{m.ts.toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center bg-purple-500/20"><Brain className="w-4 h-4 text-purple-400" /></div>
                <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3.5 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                  <span className="text-sm text-slate-400">Analyzing...</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="px-4 py-2 border-t border-white/5 overflow-x-auto">
            <div className="flex gap-2 pb-1">
              {QUICK.map((q, i) => (
                <button key={i} onClick={() => send(q)} className="flex-shrink-0 text-[10px] px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/5 text-slate-400 hover:text-white hover:border-blue-500/30 transition-all whitespace-nowrap">
                  <Sparkles className="w-2.5 h-2.5 inline mr-1 text-blue-400" />{q.length > 40 ? q.slice(0,40)+'…' : q}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="p-4 border-t border-white/5">
            <div className="flex gap-2">
              <input
                className="input flex-1 text-sm"
                placeholder="Ask anything about your security posture..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
              />
              <button onClick={() => send()} disabled={loading || !input.trim()} className="btn-primary px-4 flex-shrink-0">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="col-span-12 xl:col-span-5 space-y-4">
          {/* AI Insights cards */}
          <div className="glass p-5">
            <h3 className="section-header mb-4"><Sparkles className="w-5 h-5 text-purple-400" /> AI-Generated Insights</h3>
            <div className="space-y-3">
              {aiInsights.map((ins, i) => (
                <div key={i} className="p-3.5 rounded-xl border hover:border-purple-500/30 transition-all cursor-pointer" style={{ background: 'rgba(168,85,247,0.04)', borderColor: 'rgba(168,85,247,0.15)' }}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge level={ins.severity} size="sm" />
                    <span className="text-[10px] text-slate-500 ml-auto">{ins.confidence}% conf.</span>
                  </div>
                  <p className="text-xs font-bold text-slate-200 mb-1">{ins.title}</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{ins.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Threat trend */}
          <div className="glass p-5">
            <h3 className="section-header mb-4"><TrendingUp className="w-5 h-5 text-neon-cyan" /> Threat Trend (6 Months)</h3>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={monthlyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#4f7cff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4f7cff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11 }} />
                <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(79,124,255,0.2)', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="threats"  stroke="#ff3366" fill="none" strokeWidth={2} />
                <Area type="monotone" dataKey="resolved" stroke="#00ff88" fill="url(#gTrend)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Security tips */}
          <div className="glass p-5">
            <h3 className="section-header mb-3"><Lightbulb className="w-5 h-5 text-yellow-400" /> Best Practices</h3>
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {(tips.length ? tips : [
                { category: 'Zero Trust', tip: 'Enforce MFA on all privileged accounts — reduces breach risk by 99.9%', priority: 'critical' },
                { category: 'Patching',   tip: 'Apply critical patches within 72h of release for internet-facing services', priority: 'high' },
                { category: 'Detection',  tip: 'Enable Sysmon + PowerShell logging on all Windows endpoints', priority: 'high' },
                { category: 'Backup',     tip: 'Test offline backup restoration monthly — ransomware can target connected backups', priority: 'medium' },
              ]).map((t, i) => (
                <div key={i} className={clsx('flex gap-3 p-3 rounded-lg border-l-2', PRIORITY_BAR[t.priority] ? 'pl-3' : '')} style={{ borderLeftColor: t.priority === 'critical' ? '#ff3366' : t.priority === 'high' ? '#ff8c42' : t.priority === 'medium' ? '#fbbf24' : '#4f7cff', background: 'rgba(255,255,255,0.02)' }}>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">{t.category}</p>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{t.tip}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
