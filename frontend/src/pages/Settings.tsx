import { useState } from 'react'
import { Settings as SettingsIcon, Key, User, Shield, Eye, EyeOff, Loader2, CheckCircle, ExternalLink, Bell, Palette, Database } from 'lucide-react'
import { authApi } from '../services/api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const TABS = ['Account','Security','API Keys','Notifications','Platform'] as const
type Tab = typeof TABS[number]

const API_SERVICES = [
  { name: 'Google Gemini AI',  key: 'GEMINI_API_KEY',       url: 'https://aistudio.google.com/app/apikey', desc: 'AI threat analysis and copilot', tier: 'Free', icon: '🤖' },
  { name: 'VirusTotal',        key: 'VIRUSTOTAL_API_KEY',    url: 'https://www.virustotal.com/gui/join-us', desc: 'URL, IP, file hash scanning',   tier: '500/day free', icon: '🔍' },
  { name: 'AbuseIPDB',         key: 'ABUSEIPDB_API_KEY',     url: 'https://www.abuseipdb.com/register',    desc: 'IP reputation database',         tier: '1,000/day free', icon: '🌐' },
  { name: 'Shodan',            key: 'SHODAN_API_KEY',         url: 'https://account.shodan.io/',            desc: 'Internet device intelligence',   tier: 'Freemium', icon: '📡' },
]

export default function Settings() {
  const { user, clearAuth } = useAuthStore()
  const [tab, setTab] = useState<Tab>('Account')
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [pwLoading, setPwLoading] = useState(false)

  const changePw = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pwForm.newPw !== pwForm.confirm) { toast.error('Passwords do not match'); return }
    if (pwForm.newPw.length < 8) { toast.error('Min 8 characters'); return }
    setPwLoading(true)
    try {
      await authApi.changePassword({ current_password: pwForm.current, new_password: pwForm.newPw })
      toast.success('Password updated')
      setPwForm({ current: '', newPw: '', confirm: '' })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Failed'
      toast.error(msg)
    } finally { setPwLoading(false) }
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl font-black text-white mb-1 flex items-center gap-2"><SettingsIcon className="w-6 h-6 text-neon-blue" /> Platform Settings</h1>
        <p className="text-sm text-slate-400">Account management, API configuration, and platform preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/5 p-1 rounded-xl w-fit">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={clsx('text-xs px-4 py-2 rounded-lg font-semibold transition-all', tab === t ? 'bg-blue-500/20 text-blue-300' : 'text-slate-500 hover:text-slate-200')}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Account' && (
        <div className="glass p-6 space-y-5">
          <h2 className="section-header"><User className="w-5 h-5 text-neon-blue" /> Account Information</h2>
          <div className="flex items-center gap-5 p-4 rounded-xl bg-white/[0.03] border border-white/5">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black text-white" style={{ background: 'linear-gradient(135deg, #4f7cff, #a855f7)' }}>
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-lg font-bold text-white">{user?.full_name || user?.username}</p>
              <p className="text-sm text-slate-400">{user?.email}</p>
              <div className="flex gap-2 mt-2">
                <span className="text-xs px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/20 capitalize font-semibold">{user?.role}</span>
                <span className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 font-semibold">Active</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { l: 'Username',    v: user?.username },
              { l: 'Role',        v: user?.role },
              { l: 'Member Since', v: user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—' },
              { l: 'Last Login',  v: user?.last_login ? new Date(user.last_login).toLocaleString() : 'Now' },
              { l: 'Status',      v: 'Active' },
              { l: 'Account ID',  v: `#${user?.id ?? '—'}` },
            ].map(x => (
              <div key={x.l} className="glass-sm p-3">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">{x.l}</p>
                <p className="text-sm text-slate-200 font-semibold mt-0.5 capitalize">{x.v}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'Security' && (
        <div className="glass p-6 space-y-5">
          <h2 className="section-header"><Key className="w-5 h-5 text-neon-blue" /> Change Password</h2>
          <form onSubmit={changePw} className="space-y-4 max-w-md">
            {[{ key: 'current', label: 'Current Password' }, { key: 'newPw', label: 'New Password' }, { key: 'confirm', label: 'Confirm New Password' }].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{f.label}</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="input pr-10"
                    placeholder="••••••••"
                    value={pwForm[f.key as keyof typeof pwForm]}
                    onChange={e => setPwForm({ ...pwForm, [f.key]: e.target.value })}
                  />
                  {f.key === 'confirm' && (
                    <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200">
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <button type="submit" className="btn-primary flex items-center gap-2" disabled={pwLoading}>
              {pwLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
              {pwLoading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
          <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 max-w-md">
            <div className="flex gap-2 items-start">
              <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-slate-300 leading-relaxed">Your account is protected with bcrypt password hashing and JWT authentication. Enable Gemini AI to also get AI-powered anomaly detection on your login patterns.</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'API Keys' && (
        <div className="glass p-6 space-y-5">
          <h2 className="section-header"><Database className="w-5 h-5 text-neon-blue" /> External API Integrations</h2>
          <p className="text-sm text-slate-400">Add these keys to <code className="font-mono text-xs text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">backend/.env</code> and restart the server.</p>
          <div className="space-y-3">
            {API_SERVICES.map(s => (
              <div key={s.name} className="glass-sm p-4 flex items-start gap-4">
                <span className="text-2xl flex-shrink-0">{s.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-200">{s.name}</p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">{s.tier}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{s.desc}</p>
                  <code className="text-[10px] font-mono text-slate-500 mt-1 block">{s.key}=your_key_here</code>
                </div>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="btn-secondary text-xs flex items-center gap-1 flex-shrink-0 py-1.5 px-3">
                  Get Key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'Notifications' && (
        <div className="glass p-6 space-y-4">
          <h2 className="section-header"><Bell className="w-5 h-5 text-neon-blue" /> Alert Preferences</h2>
          {[
            { label: 'Critical threat detections', sub: 'Immediate alerts for CVSS 9.0+', def: true },
            { label: 'New incident created',        sub: 'When any team member opens an incident', def: true },
            { label: 'Scan completed',              sub: 'On-demand scan results', def: false },
            { label: 'Compliance score changes',    sub: 'When framework scores drop below threshold', def: true },
            { label: 'Weekly security digest',      sub: 'Summary report every Monday', def: true },
            { label: 'AI-generated insights',       sub: 'Proactive AI recommendations', def: false },
          ].map((n, i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div>
                <p className="text-sm font-semibold text-slate-200">{n.label}</p>
                <p className="text-xs text-slate-500">{n.sub}</p>
              </div>
              <div className={clsx('w-10 h-5 rounded-full relative cursor-pointer transition-all', n.def ? 'bg-blue-500' : 'bg-slate-700')}>
                <div className={clsx('w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all', n.def ? 'right-0.5' : 'left-0.5')} />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'Platform' && (
        <div className="glass p-6 space-y-5">
          <h2 className="section-header"><Palette className="w-5 h-5 text-neon-blue" /> Platform Configuration</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'Theme', options: ['Dark (Default)', 'High Contrast', 'Midnight Blue'] },
              { label: 'Data Retention', options: ['30 days', '90 days', '1 year', 'Forever'] },
              { label: 'Scan Timeout', options: ['15 seconds', '30 seconds', '60 seconds'] },
              { label: 'Auto-refresh', options: ['Off', '30 seconds', '1 minute', '5 minutes'] },
            ].map(x => (
              <div key={x.label}>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{x.label}</label>
                <select className="select text-sm">{x.options.map(o => <option key={o}>{o}</option>)}</select>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-white/5">
            <h3 className="text-sm font-bold text-red-400 mb-3">Danger Zone</h3>
            <button onClick={() => { clearAuth(); window.location.href = '/login' }} className="btn-danger text-sm">
              Sign Out All Sessions
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
