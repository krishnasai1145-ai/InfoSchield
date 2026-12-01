import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Bell, Shield, Wifi, WifiOff } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useState, useEffect, useRef } from 'react'
import { healthApi } from '../services/api'
import { Toaster } from 'react-hot-toast'

const PAGE_TITLES: Record<string, { title: string; sub: string }> = {
  '/home':             { title: 'My Protection Hub',    sub: 'Your personalised security dashboard' },
  '/ai-scan':          { title: 'AI Security Scan',     sub: 'Scan apps, files and device settings' },
  '/threat-detection': { title: 'Threat Detection',     sub: 'Find dangerous app permissions' },
  '/security-score':   { title: 'Security Score',       sub: 'Your device protection level' },
  '/ai-advisor':       { title: 'AI Security Advisor',  sub: 'Plain-language security help' },
  '/phishing':         { title: 'Phishing Detection',   sub: 'Spot scam messages and emails' },
  '/threat-predictor': { title: 'Threat Predictor',     sub: 'Predict and prevent future risks' },
  '/plans':            { title: 'Protection Plans',     sub: 'Choose your level of protection' },
  '/settings':         { title: 'Settings',             sub: 'Account and platform preferences' },
}

const ALERTS = [
  { emoji: '🚨', msg: 'Calculator Pro is accessing your microphone in the background', time: 'Just now', color: '#ff3366' },
  { emoji: '📧', msg: 'Phishing email detected from amazon-orders-india.net',          time: '2h ago',   color: '#ff8c42' },
  { emoji: '⚠️',  msg: 'Your security score dropped to 58 — 2 issues need attention',  time: '5h ago',   color: '#fbbf24' },
]

export function Layout() {
  const { user } = useAuthStore()
  const location = useLocation()
  const [apiOnline, setApiOnline]   = useState(true)
  const [notifOpen, setNotifOpen]   = useState(false)
  const [timeStr, setTimeStr]       = useState(new Date().toLocaleTimeString())
  const notifRef                    = useRef<HTMLDivElement>(null)
  const page  = PAGE_TITLES[location.pathname] ?? { title: 'InfoShield', sub: '' }
  const firstName = user?.full_name?.split(' ')[0] || user?.username || 'Friend'

  useEffect(() => {
    const check = async () => {
      try { await healthApi.check(); setApiOnline(true) } catch { setApiOnline(false) }
    }
    check()
    const id = setInterval(check, 30000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const id = setInterval(() => setTimeStr(new Date().toLocaleTimeString()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-grid-pattern" style={{ background: 'var(--bg-0)' }}>
      {/* Grid overlay */}
      <div className="fixed inset-0 bg-grid-pattern pointer-events-none opacity-100" />

      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0 relative z-10">

        {/* ── Top bar ── */}
        <header
          className="flex-shrink-0 flex items-center justify-between px-6 py-3.5 border-b border-white/[0.05]"
          style={{ background: 'rgba(4,8,18,0.8)', backdropFilter: 'blur(20px)' }}
        >
          {/* Page title */}
          <div>
            <h1 className="text-sm font-black text-white leading-tight">{page.title}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              {apiOnline
                ? <Wifi className="w-3 h-3 text-emerald-400" />
                : <WifiOff className="w-3 h-3 text-red-400" />}
              <span className="text-[10px] text-slate-600">{apiOnline ? 'Protected' : 'Offline'}</span>
              <span className="text-slate-800">·</span>
              <span className="text-[10px] text-slate-700 font-mono">{timeStr}</span>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2.5">
            {/* Live badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black text-red-400"
                 style={{ background: 'rgba(255,51,102,0.1)', border: '1px solid rgba(255,51,102,0.2)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              LIVE
            </div>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-xl transition-all"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <Bell className="w-4 h-4 text-slate-400" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border border-[#040812]"
                      style={{ boxShadow: '0 0 6px rgba(255,51,102,0.8)' }} />
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 glass rounded-2xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] z-50 animate-fade-in overflow-hidden">
                  <div className="px-4 py-3 border-b border-white/5"
                       style={{ background: 'linear-gradient(135deg, rgba(79,124,255,0.08), rgba(0,212,255,0.04))' }}>
                    <p className="text-sm font-bold text-white">Security Alerts</p>
                    <p className="text-[10px] text-slate-500">3 items need your attention</p>
                  </div>
                  {ALERTS.map((n, i) => (
                    <div key={i} className="flex gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors cursor-pointer border-b border-white/[0.03] last:border-0">
                      <span className="text-base flex-shrink-0">{n.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-300 leading-relaxed">{n.msg}</p>
                        <p className="text-[10px] text-slate-600 mt-0.5">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* User chip */}
            <div className="flex items-center gap-2 pl-3 border-l border-white/[0.06]">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-bold text-slate-200 leading-tight">{firstName}</p>
                <p className="text-[10px] text-emerald-400 font-semibold">🛡️ Cyber Warrior</p>
              </div>
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #4f7cff, #00d4ff)', boxShadow: '0 0 14px rgba(79,124,255,0.4)' }}
              >
                {user?.username?.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* ── Page content ── */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto p-6">
            <Outlet />
          </div>
        </main>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(6,11,20,0.97)',
            color: '#d1d9e8',
            border: '1px solid rgba(79,124,255,0.22)',
            borderRadius: '14px',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
          },
          success: { iconTheme: { primary: '#00ff88', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ff3366', secondary: '#fff' } },
        }}
      />
    </div>
  )
}
