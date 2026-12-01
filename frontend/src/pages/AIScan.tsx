import { useState } from 'react'
import { ScanLine, Upload, Loader2, CheckCircle, AlertTriangle, XCircle, FileText, Smartphone, Settings2 } from 'lucide-react'
import { deviceApps, deviceSettings } from '../data/consumerData'
import clsx from 'clsx'

type ScanMode = 'apps' | 'file' | 'settings'
type ScanState = 'idle' | 'scanning' | 'done'

const STEPS_APPS = [
  'Loading installed apps list…',
  'Checking app permissions…',
  'Analysing background activity…',
  'Cross-referencing threat database…',
  'Generating AI recommendations…',
  'Scan complete!',
]

const RISK_ICON: Record<string, React.ReactNode> = {
  critical: <XCircle className="w-5 h-5 text-red-400" />,
  high:     <AlertTriangle className="w-5 h-5 text-orange-400" />,
  low:      <CheckCircle className="w-5 h-5 text-blue-400" />,
  clean:    <CheckCircle className="w-5 h-5 text-emerald-400" />,
}

const RISK_COLOR: Record<string, string> = {
  critical: 'border-red-500/20 bg-red-500/5',
  high:     'border-orange-500/20 bg-orange-500/5',
  low:      'border-blue-500/20 bg-blue-500/5',
  clean:    'border-emerald-500/20 bg-emerald-500/5',
}

const RISK_LABEL: Record<string, string> = {
  critical: '🚨 Dangerous',
  high:     '⚠️ Risky',
  low:      '🔵 Minor Issue',
  clean:    '✅ Safe',
}

export default function AIScan() {
  const [mode, setMode]       = useState<ScanMode>('apps')
  const [state, setState]     = useState<ScanState>('idle')
  const [step, setStep]       = useState(0)
  const [fileName, setFileName] = useState('')
  const [expanded, setExpanded] = useState<number | null>(null)

  const startScan = () => {
    setState('scanning')
    setStep(0)
    const steps = STEPS_APPS
    let i = 0
    const timer = setInterval(() => {
      i++
      setStep(i)
      if (i >= steps.length - 1) {
        clearInterval(timer)
        setState('done')
      }
    }, 700)
  }

  const riskyApps   = deviceApps.filter(a => a.riskLevel !== 'clean')
  const safeApps    = deviceApps.filter(a => a.riskLevel === 'clean')
  const badSettings = deviceSettings.filter(s => !s.status && s.importance === 'critical')
    .concat(deviceSettings.filter(s => s.status && (s.setting.includes('Unknown') || s.setting.includes('Auto-connect'))))

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">🔍 AI Security Scan</h1>
        <p className="text-slate-400 text-sm">Scan your apps, files, and device settings for anything suspicious. We'll explain everything in plain language.</p>
      </div>

      {/* Mode selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {([
          { id: 'apps',     icon: Smartphone,  label: 'Scan My Apps',           desc: 'Check all installed apps for suspicious permissions and behaviour' },
          { id: 'file',     icon: FileText,    label: 'Scan a File / APK',      desc: 'Upload an APK, PDF, or document to check if it is safe' },
          { id: 'settings', icon: Settings2,   label: 'Scan Device Settings',   desc: 'Check if your phone settings are secure' },
        ] as const).map(m => (
          <button
            key={m.id}
            onClick={() => { setMode(m.id); setState('idle'); setStep(0) }}
            className={clsx('glass-sm p-4 text-left transition-all', mode === m.id && 'border-blue-500/40 bg-blue-500/5')}
          >
            <m.icon className={clsx('w-6 h-6 mb-2', mode === m.id ? 'text-neon-blue' : 'text-slate-500')} />
            <p className={clsx('text-sm font-bold', mode === m.id ? 'text-white' : 'text-slate-300')}>{m.label}</p>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{m.desc}</p>
          </button>
        ))}
      </div>

      {/* File upload (only for file mode) */}
      {mode === 'file' && state === 'idle' && (
        <div className="glass p-8 flex flex-col items-center gap-4 border-dashed border-2 border-white/10 hover:border-blue-500/40 transition-all cursor-pointer">
          <Upload className="w-10 h-10 text-slate-500" />
          <p className="text-sm text-slate-300 font-semibold">Drag & drop a file here, or click to upload</p>
          <p className="text-xs text-slate-500">Supports APK, PDF, DOCX, XLSX, ZIP — max 50 MB</p>
          <label className="btn-secondary text-sm cursor-pointer">
            Choose File
            <input type="file" className="hidden" onChange={e => setFileName(e.target.files?.[0]?.name ?? '')} />
          </label>
          {fileName && <p className="text-xs text-emerald-400">📄 {fileName} — ready to scan</p>}
        </div>
      )}

      {/* Scan button */}
      {state !== 'done' && (
        <button
          onClick={startScan}
          disabled={state === 'scanning' || (mode === 'file' && !fileName)}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          {state === 'scanning'
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Scanning…</>
            : <><ScanLine className="w-4 h-4" /> Start AI Scan</>}
        </button>
      )}

      {/* Scanning progress */}
      {state === 'scanning' && (
        <div className="glass p-6 space-y-4">
          <p className="text-sm font-bold text-white">🤖 AI is scanning your device…</p>
          <div className="space-y-2">
            {STEPS_APPS.map((s, i) => (
              <div key={i} className={clsx('flex items-center gap-2 text-sm transition-all', i <= step ? 'text-white' : 'text-slate-700')}>
                {i < step
                  ? <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  : i === step
                  ? <Loader2 className="w-4 h-4 animate-spin text-blue-400 flex-shrink-0" />
                  : <div className="w-4 h-4 rounded-full border border-slate-700 flex-shrink-0" />}
                {s}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {state === 'done' && mode === 'apps' && (
        <div className="space-y-5 animate-fade-in">
          {/* Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Apps Scanned',    val: deviceApps.length, color: '#4f7cff' },
              { label: 'Dangerous',       val: deviceApps.filter(a => a.riskLevel === 'critical').length, color: '#ff3366' },
              { label: 'Risky',           val: deviceApps.filter(a => a.riskLevel === 'high').length, color: '#ff8c42' },
              { label: 'Safe',            val: safeApps.length, color: '#00ff88' },
            ].map(x => (
              <div key={x.label} className="glass-sm p-4 text-center">
                <p className="text-2xl font-black" style={{ color: x.color }}>{x.val}</p>
                <p className="text-xs text-slate-500">{x.label}</p>
              </div>
            ))}
          </div>

          {/* App results */}
          <div>
            <h2 className="text-base font-bold text-white mb-3">📋 Scan Results — {deviceApps.length} Apps</h2>
            <div className="space-y-3">
              {deviceApps.map(app => (
                <div
                  key={app.id}
                  className={clsx('rounded-xl border p-4 cursor-pointer transition-all', RISK_COLOR[app.riskLevel])}
                  onClick={() => setExpanded(expanded === app.id ? null : app.id)}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl flex-shrink-0">{app.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-white">{app.name}</p>
                        <span className="text-xs text-slate-500">{app.category}</span>
                        {app.runningInBackground && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/20 font-bold">
                            Running in background
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{RISK_LABEL[app.riskLevel]}</p>
                    </div>
                    {RISK_ICON[app.riskLevel]}
                    <span className="text-slate-500 text-sm">{expanded === app.id ? '▲' : '▼'}</span>
                  </div>

                  {/* Expanded details */}
                  {expanded === app.id && (
                    <div className="mt-4 space-y-3 border-t border-white/5 pt-4">
                      {app.risky.length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-red-400 mb-1.5">🚨 Suspicious Permissions:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {app.risky.map(p => (
                              <span key={p} className="text-xs px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/20">{p}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {app.necessary.length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-emerald-400 mb-1.5">✅ Normal Permissions:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {app.necessary.map(p => (
                              <span key={p} className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{p}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                        <p className="text-xs font-bold text-white mb-1">🤖 What AI found:</p>
                        <p className="text-xs text-slate-300 leading-relaxed">{app.finding}</p>
                      </div>
                      <div className="p-3 rounded-lg border" style={{ background: 'rgba(79,124,255,0.05)', borderColor: 'rgba(79,124,255,0.2)' }}>
                        <p className="text-xs font-bold text-blue-400 mb-1">✅ What to do:</p>
                        <p className="text-xs text-slate-300 leading-relaxed">{app.action}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button onClick={() => setState('idle')} className="btn-secondary text-sm">
            🔄 Scan Again
          </button>
        </div>
      )}

      {state === 'done' && mode === 'settings' && (
        <div className="space-y-4 animate-fade-in">
          <h2 className="text-base font-bold text-white">📋 Device Settings Review</h2>
          <div className="space-y-3">
            {deviceSettings.map(s => (
              <div key={s.id} className={clsx('p-4 rounded-xl border flex items-start gap-3', s.status && (s.setting.includes('Unknown') || s.setting.includes('Auto-connect')) ? 'border-red-500/20 bg-red-500/5' : !s.status && s.importance === 'critical' ? 'border-orange-500/20 bg-orange-500/5' : 'border-emerald-500/20 bg-emerald-500/5')}>
                <span className="text-xl flex-shrink-0">
                  {s.status && (s.setting.includes('Unknown') || s.setting.includes('Auto-connect')) ? '🚨'
                    : !s.status && s.importance === 'critical' ? '⚠️'
                    : '✅'}
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{s.setting}</p>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{s.tip}</p>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => setState('idle')} className="btn-secondary text-sm">🔄 Scan Again</button>
        </div>
      )}

      {state === 'done' && mode === 'file' && (
        <div className="glass p-6 space-y-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-emerald-400" />
            <div>
              <p className="text-base font-bold text-white">File Analysis Complete</p>
              <p className="text-sm text-emerald-400">📄 {fileName || 'uploaded file'} — No threats detected</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[{ l: 'Virus Engines', v: '72' }, { l: 'Malicious', v: '0' }, { l: 'Suspicious', v: '0' }, { l: 'Result', v: '✅ Safe' }].map(x => (
              <div key={x.l} className="glass-sm p-3 text-center">
                <p className="text-lg font-black text-white">{x.v}</p>
                <p className="text-[10px] text-slate-500">{x.l}</p>
              </div>
            ))}
          </div>
          <button onClick={() => { setState('idle'); setFileName('') }} className="btn-secondary text-sm">🔄 Scan Another File</button>
        </div>
      )}
    </div>
  )
}
