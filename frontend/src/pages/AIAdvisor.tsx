import { useState, useRef, useEffect } from 'react'
import { Bot, Send, Loader2, Sparkles } from 'lucide-react'
import { aiApi } from '../services/api'
import toast from 'react-hot-toast'

const QUICK_QUESTIONS = [
  '📱 Is my phone being tracked without my knowledge?',
  '🔐 What is a strong password and how do I create one?',
  '📧 How do I know if an email is a scam?',
  '💳 Someone asked for my bank OTP — what should I do?',
  '📲 My WhatsApp was hacked — what do I do first?',
  '🔒 How do I keep my photos and videos private?',
  '🌐 Is public Wi-Fi safe to use for banking?',
  '👴 How do I explain cyber safety to my elderly parents?',
  '🗑️ I clicked a suspicious link — am I in danger?',
  '📵 How do I safely use my phone while travelling?',
]

const STARTER = `Hello! I'm your InfoShield AI Security Advisor. 🛡️

I'm here to help you stay safe online — in plain, simple language. No confusing technical terms, I promise.

You can ask me anything like:
• "Is my phone safe?"
• "How do I spot a scam message?"
• "What do I do if I think I've been hacked?"

What would you like help with today?`

interface Message { role: 'user' | 'ai'; text: string }

export default function AIAdvisor() {
  const [messages, setMessages] = useState<Message[]>([{ role: 'ai', text: STARTER }])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const chatRef                 = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const send = async (text?: string) => {
    const q = (text ?? input).trim()
    if (!q) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: q }])
    setLoading(true)
    try {
      const { data } = await aiApi.analyze(
        `You are a friendly cybersecurity advisor helping everyday people (including elderly users) stay safe online. 
         Explain everything in very simple, plain English without jargon. Be warm, reassuring, and practical.
         User question: ${q}`,
        'general'
      )
      setMessages(prev => [...prev, { role: 'ai', text: data.insight }])
    } catch {
      // Friendly fallback responses when API key not configured
      const fallbacks: Record<string, string> = {
        'otp':      '🚨 Never share your OTP with anyone — not even someone claiming to be from your bank, police, or government. Banks will NEVER ask for your OTP. If you already shared it, call your bank immediately at the number on the back of your card.',
        'hacked':   '🛡️ Stay calm! First, change your password immediately on another device. Then enable two-factor authentication. If it\'s your bank account, call your bank right away. Write down what happened so you can report it.',
        'scam':     '📧 Signs of a scam: (1) They create urgency — "act in 24 hours" (2) They ask for money, OTPs, or personal details (3) The sender\'s email/number looks slightly wrong (4) The offer is too good to be true. When in doubt, don\'t click — call the official number instead.',
        'password': '🔐 A strong password is at least 12 characters long and mixes UPPERCASE, lowercase, numbers, and symbols. Example: "BlueSky@2024!" — Never use your name, birthday, or "123456". Use a different password for every account.',
        'wifi':     '⚠️ Public Wi-Fi (in cafes, airports, hotels) is NOT safe for banking or shopping. Anyone on the same network can see your data. Use your mobile data instead, or get a VPN app (try ProtonVPN — it\'s free).',
        'default':  '💡 Great question! To give you the most accurate answer, please add a Gemini AI key to the platform (Settings → API Keys). In the meantime: the most important things you can do are (1) never share OTPs (2) use strong unique passwords (3) keep your phone updated (4) don\'t click links in SMS messages.',
      }
      const lower = q.toLowerCase()
      const reply = lower.includes('otp') || lower.includes('bank') ? fallbacks.otp
        : lower.includes('hack') ? fallbacks.hacked
        : lower.includes('scam') || lower.includes('email') || lower.includes('phishing') ? fallbacks.scam
        : lower.includes('password') ? fallbacks.password
        : lower.includes('wifi') || lower.includes('wi-fi') ? fallbacks.wifi
        : fallbacks.default
      setMessages(prev => [...prev, { role: 'ai', text: reply }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">🤖 AI Security Advisor</h1>
        <p className="text-slate-400 text-sm">Ask any security question in plain language. No technical knowledge needed. Perfect for everyone — including seniors.</p>
      </div>

      {/* Chat */}
      <div className="glass flex flex-col" style={{ height: '520px' }}>
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-white/5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
               style={{ background: 'linear-gradient(135deg, #a855f7, #4f7cff)' }}>
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">InfoShield AI Advisor</p>
            <p className="text-[10px] text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Online — speaks plain English
            </p>
          </div>
        </div>

        {/* Messages */}
        <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center text-xs font-bold ${m.role === 'ai' ? 'bg-purple-500/20 text-purple-400' : 'text-white'}`}
                   style={m.role === 'user' ? { background: 'linear-gradient(135deg, #4f7cff, #00d4ff)' } : {}}>
                {m.role === 'ai' ? <Bot className="w-4 h-4" /> : '👤'}
              </div>
              <div
                className={`max-w-[82%] rounded-xl p-4 text-sm leading-relaxed ${m.role === 'ai' ? 'bg-white/[0.03] border border-white/5 text-slate-200' : 'text-white'}`}
                style={m.role === 'user' ? { background: 'linear-gradient(135deg, rgba(79,124,255,0.3), rgba(0,212,255,0.2))', border: '1px solid rgba(79,124,255,0.3)' } : {}}
              >
                <p className="whitespace-pre-wrap">{m.text}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Bot className="w-4 h-4 text-purple-400" />
              </div>
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                <span className="text-sm text-slate-400">Thinking…</span>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/5">
          <div className="flex gap-2">
            <input
              className="input flex-1 text-sm"
              placeholder="Type your question here… (e.g. 'Is this message a scam?')"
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

      {/* Quick questions */}
      <div>
        <p className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-yellow-400" /> Common Questions — tap to ask:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {QUICK_QUESTIONS.map((q, i) => (
            <button
              key={i}
              onClick={() => send(q)}
              className="text-left text-xs p-3 glass-sm hover:border-blue-500/30 text-slate-400 hover:text-slate-200 transition-all leading-relaxed"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
