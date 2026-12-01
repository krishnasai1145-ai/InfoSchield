import { useState } from 'react'
import {
  Search, Globe, FileText, Network, Hash, Loader2,
  ShieldAlert, ShieldCheck, AlertTriangle, CheckCircle,
  Clock, Trash2, ChevronRight, Zap, Info,
} from 'lucide-react'
import { scansApi } from '../services/api'
import { Badge } from '../components/ui/Badge'
import { ScoreRing } from '../components/ui/ScoreRing'
import type { Scan, ScanType } from '../types'
import { scanHistory } from '../data/mockData'
import { format, parseISO } from 'date-fns'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const SCAN_MODES = [
  { id: 'url',       label: 'URL Scanner',     icon: Globe,       desc: 'Phishing, malware, reputation', placeholder: 'https://suspicious-site.com', color: 'blue' },
  { id: 'ip',        label: 'IP Reputation',   icon: Network,     desc: 'Threat intel, geolocation, ASN', placeholder: '192.168.1.1 or 8.8.8.8', color: 'cyan' },
  { id: 'domain',    label: 'Domain Analysis', icon: Search,      desc: 'DNS, WHOIS, SSL, reputation', placeholder: 'malicious-domain.com', color: 'purple' },
  { id: 'file_hash', label: 'File Hash Scan',  icon: Hash,        desc: 'MD5, SHA1, SHA256 lookup', placeholder: 'e.g. d41d8cd98f00b204e980...', color: 'orange' },
]

const HIST_COLOR: Record<string, string> = { critical: '#ff3366', high: '#ff8c42', medium: '#fbbf24', low: '#4f7cff', clean: '#00ff88' }

export default function Scans() {
  const [mode, setMode]       = useState<ScanType>('url')
  const [target, setTarget]   = useState('')
  const [scanning, setScanning] = useState(false)
  const [result, setResult]   = useState<Scan | null>(null)
  const [history, setHistory] = useState<Scan[]>([])
  const [selected, setSelected] = useState<Scan | null>(null)

  const modeConf = SCAN_MODES.find(m => m.id === mode)!

  const runScan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!target.trim()) { toast.error('Enter a target'); return }
    setScanning(true); setResult(null)
    try {
      const { data } = await scansApi.create({ scan_type: mode, target: target.trim() })
      setResult(data)
      setHistory(prev => [data, ...prev.slice(0, 19)])
      setSelected(data)
      toast.success('Scan complete!')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Scan failed'
      toast.error(msg)
    } finally {
      setScanning(false)
    }
  }

  const scoreColor = (s?: number) => !s ? '#4f7cff' : s >= 75 ? '#ff3366' : s >= 50 ? '#ff8c42' : s >= 25 ? '#fbbf24' : '#00ff88'

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-white mb-1">Threat Intelligence Scanner</h1>
        <p className="text-sm text-slate-400">Multi-vector scanning powered by VirusTotal, AbuseIPDB, and AI analysis</p>
      </div>

      {/* Mode selector */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {SCAN_MODES.map(m => (
          <button
            key={m.id}
            onClick={() => { setMode(m.id as ScanType); setTarget(''); setResult(null) }}
            className={clsx(
              'glass-sm p-4 text-left transition-all duration-200 hover:border-blue-500/30',
              mode === m.id && 'border-blue-500/40 bg-blue-500/5'
            )}
          >
            <m.icon className={clsx('w-5 h-5 mb-2', mode === m.id ? 'text-neon-blue' : 'text-slate-500')} />
            <p className={clsx('text-sm font-bold', mode === m.id ? 'text-white' : 'text-slate-300')}>{m.label}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">{m.desc}</p>
          </button>
        ))}
      </div>

      {/* Scan form */}
      <div className="glass p-6">
        <form onSubmit={runScan} className="flex gap-3">
          <div className="relative flex-1">
            <modeConf.icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              className="input pl-10 font-mono"
              placeholder={modeConf.placeholder}
              value={target}
              onChange={e => setTarget(e.target.value)}
            />
          </div>
          <button type="submit" disabled={scanning} className="btn-primary flex items-center gap-2 px-8 flex-shrink-0">
            {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            {scanning ? 'Analyzing...' : 'Scan Now'}
          </button>
        </form>
        {scanning && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-3 h-3 animate-spin text-blue-400" />
              Querying threat intelligence databases...
            </div>
            <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full rounded-full animate-pulse" style={{ width: '60%', background: 'linear-gradient(90deg, #4f7cff, #00d4ff)' }} />
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* History */}
        <div className="col-span-12 lg:col-span-5 glass p-5">
          <h2 className="section-header mb-4"><Clock className="w-5 h-5 text-neon-blue" /> Scan History</h2>
          <div className="space-y-1.5 max-h-[480px] overflow-y-auto pr-1">
            {/* Mock history */}
            {scanHistory.map(s => (
              <div
                key={s.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] cursor-pointer transition-all"
              >
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: HIST_COLOR[s.risk] ?? '#4f7cff', boxShadow: `0 0 6px ${HIST_COLOR[s.risk] ?? '#4f7cff'}80` }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono text-slate-300 truncate">{s.target}</p>
                  <p className="text-[10px] text-slate-600 capitalize">{s.type.replace('_',' ')} · {s.time}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs font-bold" style={{ color: HIST_COLOR[s.risk] ?? '#4f7cff' }}>{s.score}</span>
                  <Badge level={s.risk} size="sm" dot={false} />
                </div>
              </div>
            ))}
            {/* Real scans */}
            {history.map(s => (
              <div
                key={s.id}
                onClick={() => setSelected(s)}
                className={clsx('flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all', selected?.id === s.id ? 'bg-blue-500/5 border-blue-500/30' : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04]')}
              >
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: HIST_COLOR[s.risk_level ?? 'low'] ?? '#4f7cff' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono text-slate-300 truncate">{s.target}</p>
                  <p className="text-[10px] text-slate-600 capitalize">{s.scan_type.replace('_',' ')}</p>
                </div>
                {s.risk_level && <Badge level={s.risk_level} size="sm" dot={false} />}
              </div>
            ))}
          </div>
        </div>

        {/* Result panel */}
        <div className="col-span-12 lg:col-span-7 glass p-5">
          <h2 className="section-header mb-4"><ShieldAlert className="w-5 h-5 text-neon-blue" /> Scan Analysis</h2>
          {result || selected ? (
            <ScanResult scan={(result ?? selected)!} />
          ) : (
            <div className="flex flex-col items-center justify-center h-80 text-slate-600">
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-full border-2 border-dashed border-slate-800 flex items-center justify-center">
                  <Search className="w-8 h-8 opacity-30" />
                </div>
                <div className="absolute inset-0 rounded-full border border-slate-700 animate-ping opacity-10" />
              </div>
              <p className="text-sm font-semibold text-slate-500">No scan results yet</p>
              <p className="text-xs text-slate-700 mt-1">Enter a target above and click Scan Now</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ScanResult({ scan }: { scan: Scan }) {
  const sc = scan.risk_score ?? 0
  const color = sc >= 75 ? '#ff3366' : sc >= 50 ? '#ff8c42' : sc >= 25 ? '#fbbf24' : '#00ff88'
  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-start gap-6">
        <ScoreRing score={sc} size={120} label="Threat Score" />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="font-mono text-sm text-slate-200 break-all">{scan.target}</span>
            {scan.risk_level && <Badge level={scan.risk_level} />}
            <Badge level={scan.status} />
          </div>
          <p className="text-xs text-slate-400 capitalize mb-3">Type: {scan.scan_type.replace('_',' ')} · Scan #{scan.id}</p>
          {scan.ai_analysis && (
            <div className="p-3 rounded-xl border text-xs text-slate-300 leading-relaxed" style={{ background: 'rgba(79,124,255,0.05)', borderColor: 'rgba(79,124,255,0.2)' }}>
              <span className="text-blue-400 font-bold text-[10px] uppercase tracking-wider">AI Analysis · </span>
              {scan.ai_analysis}
            </div>
          )}
        </div>
      </div>

      {/* Threat indicators */}
      {scan.scan_results && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Malicious',  val: (scan.scan_results as Record<string,number>).malicious  ?? 0, col: '#ff3366' },
            { label: 'Suspicious', val: (scan.scan_results as Record<string,number>).suspicious ?? 0, col: '#ff8c42' },
            { label: 'Harmless',   val: (scan.scan_results as Record<string,number>).harmless   ?? 0, col: '#00ff88' },
            { label: 'Engines',    val: (scan.scan_results as Record<string,number>).total_engines ?? 0, col: '#4f7cff' },
          ].map(x => (
            <div key={x.label} className="glass-sm p-3 text-center">
              <p className="text-2xl font-black" style={{ color: x.col }}>{x.val}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">{x.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Recommendations */}
      {scan.ai_recommendations && scan.ai_recommendations.length > 0 && (
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Recommended Actions</p>
          <div className="space-y-2">
            {scan.ai_recommendations.map((r, i) => (
              <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-white/[0.02] border border-white/5 text-xs text-slate-300">
                <span className="text-blue-400 font-bold flex-shrink-0">{i + 1}.</span>{r}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Raw results */}
      {scan.scan_results && (
        <details>
          <summary className="text-xs text-slate-500 cursor-pointer hover:text-slate-300 select-none">Raw scan data ↓</summary>
          <pre className="mt-2 p-3 rounded-xl bg-navy-900 text-[10px] text-slate-400 overflow-x-auto leading-relaxed">
            {JSON.stringify(scan.scan_results, null, 2)}
          </pre>
        </details>
      )}
    </div>
  )
}
