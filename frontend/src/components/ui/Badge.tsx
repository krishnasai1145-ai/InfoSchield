import clsx from 'clsx'

interface Props { level: string; size?: 'sm' | 'md'; dot?: boolean }

const MAP: Record<string, string> = {
  critical: 'badge-critical', high: 'badge-high', medium: 'badge-medium',
  low: 'badge-low', clean: 'badge-clean', info: 'badge-info',
  open: 'badge-high', investigating: 'badge-info', contained: 'badge-medium',
  resolved: 'badge-clean', closed: 'badge-low',
  pending: 'badge-low', running: 'badge-medium', completed: 'badge-clean', failed: 'badge-critical',
  in_progress: 'badge-medium', accepted_risk: 'badge-low',
  url: 'badge-info', ip: 'badge-info', domain: 'badge-info', file_hash: 'badge-info',
  threat: 'badge-critical', prediction: 'badge-medium', optimization: 'badge-info',
}

const DOT: Record<string, string> = {
  critical: 'dot-critical', high: 'dot-high', medium: 'dot-medium',
  low: 'dot-low', clean: 'dot-clean',
}

export function Badge({ level, size = 'md', dot = true }: Props) {
  const cls = MAP[level] ?? 'badge-low'
  const dotCls = DOT[level] ?? ''
  return (
    <span className={clsx(cls, size === 'sm' && 'text-[10px] px-2 py-0.5')}>
      {dot && dotCls && <span className={clsx(dotCls, 'animate-pulse')} />}
      {level.replace(/_/g, ' ')}
    </span>
  )
}
