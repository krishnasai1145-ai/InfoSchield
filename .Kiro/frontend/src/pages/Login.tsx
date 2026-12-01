import { useState, FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Shield, Eye, EyeOff, Loader2, Lock, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { Toaster } from 'react-hot-toast'
import { authApi } from '../services/api'
import { useAuthStore } from '../store/authStore'
import type { TokenResponse } from '../types'
import { ParticleField } from '../components/ui/ParticleField'

const FEATURES = [
  { icon: '🔍', title: 'AI Security Scan',     desc: 'Detect spyware, risky apps, and hidden threats' },
  { icon: '🎣', title: 'Phishing Detection',   desc: 'Identify scam SMS, emails and fake websites' },
  { icon: '⭐', title: 'Security Score',        desc: 'Know exactly how protected your device is' },
  { icon: '🔮', title: 'Threat Predictor',     desc: 'AI predicts attacks before they happen' },
]

const STATS = [
  { val: '10M+',    label: 'Threats Blocked' },
  { val: '99.8%',   label: 'Detection Rate'  },
  { val: '4.9★',    label: 'User Rating'     },
]

export default function Login() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [form, setForm]       = useState({ username: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.username || !form.password) { toast.error('Please fill in both fields'); return }
    setLoading(true)
    try {
      const { data } = await authApi.login(form)
      const res = data as TokenResponse
      setAuth(res.user, res.access_token)
      toast.success(`Welcome back, ${res.user.username}! 🛡️`)
      navigate('/home')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Incorrect username or password'
      toast.error(msg)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-0)' }}>
      <Toaster position="top-right" toastOptions={{
        style: { background: 'rgba(6,11,20,0.97)', color: '#d1d9e8', border: '1px solid rgba(79,124,255,0.22)', borderRadius: '14px' },
      }} />

      {/* ── Left brand panel ── */}
      <div className="hidden lg:flex flex-col justify-between flex-1 p-14 relative overflow-hidden">
        <ParticleField count={60} />

        {/* Deep bg gradients */}
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: 'radial-gradient(ellipse 70% 60% at 30% 40%, rgba(79,124,255,0.1), transparent 65%)' }} />
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: 'radial-gradient(ellipse 50% 50% at 80% 80%, rgba(168,85,247,0.07), transparent 60%)' }} />

        {/* Rotating ring decoration */}
        <div className="absolute -left-32 top-1/2 -translate-y-1/2 w-96 h-96 rounded-full border border-blue-500/5 animate-rotate-slow pointer-events-none" />
        <div className="absolute -left-20 top-1/2 -translate-y-1/2 w-64 h-64 rounded-full border border-blue-500/8 animate-rotate-slow pointer-events-none" style={{ animationDirection: 'reverse' }} />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
               style={{ background: 'linear-gradient(135deg, #4f7cff, #00d4ff)', boxShadow: '0 0 30px rgba(79,124,255,0.5)' }}>
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xl font-black gradient-text">InfoShield</p>
            <p className="text-[10px] text-slate-600 uppercase tracking-widest font-bold">Cyber Defense Platform</p>
          </div>
        </div>

        {/* Hero text */}
        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6 text-xs font-bold"
               style={{ background: 'rgba(79,124,255,0.1)', border: '1px solid rgba(79,124,255,0.25)', color: '#4f7cff' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            AI-Powered Security for Everyone
          </div>
          <h1 className="text-5xl font-black text-white leading-[1.1] mb-5">
            Your personal<br />
            <span className="gradient-text">cyber bodyguard</span><br />
            is here.
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed mb-8">
            InfoShield watches over your device 24/7 — detecting threats, blocking scams, and keeping your data safe. No technical knowledge needed.
          </p>

          {/* Feature grid */}
          <div className="grid grid-cols-2 gap-3 mb-10">
            {FEATURES.map((f, i) => (
              <div key={i} className="glass-sm p-4 hover:border-blue-500/20 transition-all">
                <span className="text-2xl block mb-2">{f.icon}</span>
                <p className="text-xs font-bold text-white">{f.title}</p>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="flex gap-8 pt-6 border-t border-white/[0.06]">
            {STATS.map(s => (
              <div key={s.label}>
                <p className="text-2xl font-black gradient-text">{s.val}</p>
                <p className="text-[11px] text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-700 relative z-10">© 2024 InfoShield · Personal Cybersecurity</p>
      </div>

      {/* ── Right login panel ── */}
      <div className="flex-shrink-0 w-full lg:w-[460px] flex items-center justify-center p-8 relative"
           style={{ background: 'rgba(4,8,18,0.6)', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>

        <div className="w-full max-w-sm animate-fade-in">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg, #4f7cff, #00d4ff)' }}>
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black gradient-text">InfoShield</span>
          </div>

          {/* Card */}
          <div className="glass p-8">
            <div className="mb-7">
              <h2 className="text-2xl font-black text-white">Welcome back</h2>
              <p className="text-slate-500 text-sm mt-1">Sign in to your security command center</p>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">Username</label>
                <input
                  type="text"
                  className="input"
                  placeholder="your_username"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  autoComplete="username"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="input pr-11"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-300 transition-colors"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 mt-2 text-sm"
              >
                {loading
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</>
                  : <><Lock className="w-4 h-4" /> Sign In <ArrowRight className="w-4 h-4 ml-auto" /></>}
              </button>
            </form>

            {/* Trust badges */}
            <div className="mt-5 flex items-center justify-center gap-2">
              {['JWT Secured', 'bcrypt', 'End-to-End'].map(t => (
                <span key={t} className="text-[9px] px-2 py-0.5 rounded-full font-bold text-slate-600"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {t}
                </span>
              ))}
            </div>

            <p className="mt-5 text-sm text-center text-slate-600">
              New to InfoShield?{' '}
              <Link to="/register" className="text-blue-400 hover:text-blue-300 font-bold transition-colors">Create free account</Link>
            </p>
          </div>

          <p className="text-center text-[10px] text-slate-700 mt-5">
            InfoShield v1.0 · Protecting everyday people from cyber threats
          </p>
        </div>
      </div>
    </div>
  )
}
