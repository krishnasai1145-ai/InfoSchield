import { useState, FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Shield, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Toaster } from 'react-hot-toast'
import { authApi } from '../services/api'
import { useAuthStore } from '../store/authStore'
import type { TokenResponse } from '../types'

export default function Register() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '', full_name: '' })
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return }
    if (form.password.length < 8) { toast.error('Min 8 characters'); return }
    setLoading(true)
    try {
      const { data } = await authApi.register({ username: form.username, email: form.email, password: form.password, full_name: form.full_name })
      const res = data as TokenResponse
      setAuth(res.user, res.access_token)
      toast.success('Account created! Welcome to InfoShield.')
      navigate('/dashboard')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Registration failed'
      toast.error(msg)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-navy-950 bg-grid-pattern flex items-center justify-center p-6">
      <Toaster position="top-right" toastOptions={{ style: { background: 'rgba(10,15,30,0.95)', color: '#e2e8f0', border: '1px solid rgba(79,124,255,0.2)', borderRadius: '12px' } }} />

      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4" style={{ background: 'linear-gradient(135deg, #4f7cff, #00d4ff)', boxShadow: '0 0 30px rgba(79,124,255,0.4)' }}>
            <Shield className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-black gradient-text">InfoShield</h1>
          <p className="text-slate-400 text-sm mt-1">Create your security account</p>
        </div>

        <div className="glass p-8">
          <form onSubmit={submit} className="space-y-4">
            {[
              { key: 'full_name', label: 'Full Name', type: 'text', placeholder: 'Jane Doe' },
              { key: 'username',  label: 'Username',  type: 'text', placeholder: 'analyst_01' },
              { key: 'email',     label: 'Email',     type: 'email', placeholder: 'you@company.com' },
              { key: 'password',  label: 'Password',  type: 'password', placeholder: 'Min. 8 characters' },
              { key: 'confirm',   label: 'Confirm Password', type: 'password', placeholder: 'Repeat password' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">{f.label}</label>
                <input type={f.type} className="input" placeholder={f.placeholder} value={form[f.key as keyof typeof form]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
              </div>
            ))}
            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-sm text-center text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
