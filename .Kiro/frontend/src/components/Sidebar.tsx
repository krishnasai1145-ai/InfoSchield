import { Link, useLocation } from 'react-router-dom'
import {
  Home, ScanLine, ShieldAlert, Star, Bot,
  MessageCircleWarning, TrendingUp, CreditCard,
  Shield, LogOut, ChevronLeft, ChevronRight, Settings,
} from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { useNavigate } from 'react-router-dom'
import clsx from 'clsx'

const NAV = [
  { path: '/home',             icon: Home,                 label: 'My Protection Hub', accent: '#4f7cff' },
  { path: '/ai-scan',          icon: ScanLine,             label: 'AI Security Scan',  accent: '#00d4ff' },
  { path: '/threat-detection', icon: ShieldAlert,          label: 'Threat Detection',  accent: '#ff3366' },
  { path: '/security-score',   icon: Star,                 label: 'Security Score',    accent: '#fbbf24' },
  { path: '/ai-advisor',       icon: Bot,                  label: 'AI Advisor',        accent: '#a855f7' },
  { path: '/phishing',         icon: MessageCircleWarning, label: 'Phishing Detection',accent: '#ff8c42' },
  { path: '/threat-predictor', icon: TrendingUp,           label: 'Threat Predictor',  accent: '#00ff88' },
  { path: '/plans',            icon: CreditCard,           label: 'Protection Plans',  accent: '#fbbf24' },
]

export function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, clearAuth } = useAuthStore()
  const [collapsed, setCollapsed] = useState(false)

  const logout = () => { clearAuth(); navigate('/login') }

  return (
    <aside
      className={clsx(
        'flex-shrink-0 flex flex-col h-full transition-all duration-300 relative',
        'border-r border-white/[0.05]',
        collapsed ? 'w-[68px]' : 'w-[240px]',
      )}
      style={{ background: 'rgba(4,8,18,0.92)', backdropFilter: 'blur(24px)' }}
    >
      {/* ── Logo ── */}
      <div className={clsx('flex items-center gap-3 px-4 py-5 border-b border-white/[0.05]', collapsed && 'justify-center px-3')}>
        <div className="relative flex-shrink-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #4f7cff, #00d4ff)', boxShadow: '0 0 20px rgba(79,124,255,0.5)' }}
          >
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2"
                style={{ borderColor: '#040812', boxShadow: '0 0 8px rgba(52,211,153,0.9)' }} />
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-black gradient-text leading-tight">InfoShield</p>
            <p className="text-[9px] text-slate-600 font-semibold uppercase tracking-wider mt-0.5">Your Cyber Guard</p>
          </div>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {!collapsed && (
          <p className="text-[9px] text-slate-700 uppercase tracking-widest font-bold px-3 py-2">Protection Tools</p>
        )}
        {NAV.map(({ path, icon: Icon, label, accent }) => {
          const active = location.pathname === path
          return (
            <Link
              key={path}
              to={path}
              title={collapsed ? label : undefined}
              className={clsx(active ? 'nav-item-active' : 'nav-item', collapsed && 'justify-center px-0 w-full')}
            >
              <Icon
                className="flex-shrink-0"
                style={{ width: 17, height: 17, color: active ? accent : undefined }}
              />
              {!collapsed && (
                <span className="text-[13px] flex-1">{label}</span>
              )}
            </Link>
          )
        })}

        {!collapsed && (
          <p className="text-[9px] text-slate-700 uppercase tracking-widest font-bold px-3 pt-4 pb-2">Account</p>
        )}
        <Link
          to="/settings"
          title={collapsed ? 'Settings' : undefined}
          className={clsx(location.pathname === '/settings' ? 'nav-item-active' : 'nav-item', collapsed && 'justify-center px-0 w-full')}
        >
          <Settings style={{ width: 17, height: 17 }} className="flex-shrink-0" />
          {!collapsed && <span className="text-[13px]">Settings</span>}
        </Link>
        <button
          onClick={logout}
          title={collapsed ? 'Sign Out' : undefined}
          className={clsx('nav-item w-full', 'text-red-500/50 hover:text-red-400 hover:bg-red-500/5', collapsed && 'justify-center px-0')}
        >
          <LogOut style={{ width: 17, height: 17 }} className="flex-shrink-0" />
          {!collapsed && <span className="text-[13px]">Sign Out</span>}
        </button>
      </nav>

      {/* ── User card ── */}
      {!collapsed && user && (
        <div className="p-3 border-t border-white/[0.05]">
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl"
               style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #4f7cff, #a855f7)' }}
            >
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-200 truncate">{user.full_name || user.username}</p>
              <p className="text-[10px] text-emerald-400 font-semibold">🛡️ Cyber Warrior</p>
            </div>
            <div className="w-2 h-2 rounded-full flex-shrink-0 bg-emerald-400"
                 style={{ boxShadow: '0 0 8px rgba(52,211,153,0.9)' }} />
          </div>
        </div>
      )}

      {/* ── Collapse toggle ── */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3.5 top-[72px] w-7 h-7 rounded-full flex items-center justify-center text-slate-500 hover:text-white transition-all z-20"
        style={{ background: 'rgba(10,16,32,0.9)', border: '1px solid rgba(79,124,255,0.2)', boxShadow: '0 2px 12px rgba(0,0,0,0.5)' }}
      >
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>
    </aside>
  )
}
