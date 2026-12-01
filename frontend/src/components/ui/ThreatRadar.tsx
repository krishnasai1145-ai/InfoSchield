import { useEffect, useRef } from 'react'

export function ThreatRadar({ size = 180, threats = 3 }: { size?: number; threats?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    canvas.width = size; canvas.height = size
    const cx = size / 2, cy = size / 2, maxR = size / 2 - 8
    let angle = 0
    let raf: number

    // Fixed blips
    const blips = Array.from({ length: threats }, (_, i) => ({
      angle: (Math.PI * 2 * i) / threats + 0.4,
      dist:  maxR * (0.4 + Math.random() * 0.45),
      alpha: 1,
    }))

    const draw = () => {
      ctx.clearRect(0, 0, size, size)

      // Rings
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath()
        ctx.arc(cx, cy, (maxR / 4) * i, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(79,124,255,${0.12 - i * 0.02})`
        ctx.lineWidth = 1
        ctx.stroke()
      }

      // Cross-hairs
      ctx.strokeStyle = 'rgba(79,124,255,0.1)'
      ctx.lineWidth = 0.8
      ;[-Math.PI/4, Math.PI/4, Math.PI*3/4, -Math.PI*3/4].forEach(a => {
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR)
        ctx.stroke()
      })

      // Sweep gradient
      const sweep = (() => {
            const g = ctx.createConicGradient(angle, cx, cy)
            g.addColorStop(0,    'rgba(0,212,255,0.0)')
            g.addColorStop(0.08, 'rgba(0,212,255,0.18)')
            g.addColorStop(0.12, 'rgba(79,124,255,0.1)')
            g.addColorStop(0.3,  'rgba(79,124,255,0.0)')
            return g
          })()

      if (sweep) {
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.arc(cx, cy, maxR, 0, Math.PI * 2)
        ctx.fillStyle = sweep
        ctx.fill()
      }

      // Sweep line
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR)
      ctx.strokeStyle = 'rgba(0,212,255,0.7)'
      ctx.lineWidth = 1.5
      ctx.shadowColor = '#00d4ff'
      ctx.shadowBlur = 6
      ctx.stroke()
      ctx.shadowBlur = 0

      // Blips
      blips.forEach(b => {
        const diff = ((angle - b.angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
        b.alpha = diff < 0.3 ? 1 : Math.max(0, 1 - (diff / (Math.PI * 2)) * 2.2)
        const bx = cx + Math.cos(b.angle) * b.dist
        const by = cy + Math.sin(b.angle) * b.dist
        ctx.beginPath()
        ctx.arc(bx, by, 3.5, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,51,102,${b.alpha * 0.9})`
        ctx.shadowColor = '#ff3366'
        ctx.shadowBlur = b.alpha * 10
        ctx.fill()
        ctx.shadowBlur = 0
      })

      // Center dot
      ctx.beginPath()
      ctx.arc(cx, cy, 3, 0, Math.PI * 2)
      ctx.fillStyle = '#00d4ff'
      ctx.shadowColor = '#00d4ff'
      ctx.shadowBlur = 10
      ctx.fill()
      ctx.shadowBlur = 0

      angle = (angle + 0.025) % (Math.PI * 2)
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [size, threats])

  return <canvas ref={canvasRef} style={{ width: size, height: size }} />
}
