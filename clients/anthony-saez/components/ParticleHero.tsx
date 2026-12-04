'use client'
import { useEffect, useRef } from 'react'

/**
 * Portrait en particules (canvas 2D, sans bibliothèque) :
 * - les points viennent d'une petite image de masque (`mask`) : alpha = silhouette, rouge = luminosité, bleu = reflet doré ;
 * - ils se rassemblent à l'ouverture, frémissent, fuient la souris et se dispersent quand on défile ;
 * - repli léger : peu de points sur mobile, image fixe si « réduire les animations » ou économiseur de données.
 * Écrit la progression du défilement (0 à 1) dans la variable CSS `--p` de la section parente.
 */
export default function ParticleHero({ mask, alt }: { mask: string; alt: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const section = canvas?.closest('section') as HTMLElement | null
    const stage = (canvas?.closest('.hero-stage') ?? section) as HTMLElement | null
    if (!canvas || !section || !stage) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const saver = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData
    const animated = !reduce && !saver
    let small = window.innerWidth < 820
    let dpr = 1, size = 0, W = 0, H = 0
    let raf = 0, visible = true, ready = false, disposed = false
    let p = 0, lastP = -1
    const mouse = { x: -9999, y: -9999 }
    const t0 = performance.now()

    // données des particules
    let n = 0
    let hx = new Float32Array(0), hy = new Float32Array(0)
    let x = new Float32Array(0), y = new Float32Array(0)
    let vx = new Float32Array(0), vy = new Float32Array(0)
    let sx = new Float32Array(0), sy = new Float32Array(0), ph = new Float32Array(0)
    const bucketStart: number[] = []
    const LEVELS = 12
    const colors: string[] = []
    for (let a = 0; a < 2; a++) for (let l = 0; l < LEVELS; l++) {
      const k = 0.2 + 0.8 * (l / (LEVELS - 1))
      colors.push(a ? `rgb(${Math.round(240 * k)},${Math.round(186 * k)},${Math.round(72 * k)})` : `rgb(${Math.round(244 * k)},${Math.round(240 * k)},${Math.round(232 * k)})`)
    }

    function layout() {
      W = stage!.clientWidth; H = stage!.clientHeight
      small = W < 820
      dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2)
      size = small ? Math.min(W * 1.9, H * 0.9) : Math.min(H * 0.98, W * 0.9)
      canvas!.style.marginBottom = small ? '' : '-2%'
      canvas!.style.marginTop = small ? Math.round(H * 0.2) + 'px' : ''
      canvas!.style.width = size + 'px'; canvas!.style.height = size + 'px'
      canvas!.width = Math.round(size * dpr); canvas!.height = Math.round(size * dpr)
    }

    function build(img: HTMLImageElement) {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
      const cx = c.getContext('2d', { willReadFrequently: true })!
      cx.drawImage(img, 0, 0)
      const d = cx.getImageData(0, 0, c.width, c.height).data
      const target = small ? 7500 : 18000
      const cand: number[] = []
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) cand.push(i)
      let sumW = 0
      for (const i of cand) sumW += d[i + 1] / 255
      const keep = target / sumW
      const items: { hx: number; hy: number; b: number }[] = []
      for (const i of cand) {
        const lum = d[i] / 255
        if (Math.random() > keep * (d[i + 1] / 255)) continue
        const px = (i / 4) % c.width, py = Math.floor(i / 4 / c.width)
        const lvl = Math.min(LEVELS - 1, Math.floor(lum * LEVELS))
        items.push({ hx: (px + Math.random()) / c.width, hy: (py + Math.random()) / c.height, b: (d[i + 2] > 128 ? LEVELS : 0) + lvl })
      }
      items.sort((a, b) => a.b - b.b)
      n = items.length
      hx = new Float32Array(n); hy = new Float32Array(n); x = new Float32Array(n); y = new Float32Array(n)
      vx = new Float32Array(n); vy = new Float32Array(n); sx = new Float32Array(n); sy = new Float32Array(n); ph = new Float32Array(n)
      bucketStart.length = 0
      let last = -1
      items.forEach((it, i) => {
        while (last < it.b) { last++; bucketStart[last] = i }
        hx[i] = it.hx; hy[i] = it.hy
        ph[i] = Math.random() * Math.PI * 2
        const ang = Math.random() * Math.PI * 2, mag = 0.25 + Math.random() * 0.75
        sx[i] = Math.cos(ang) * mag * 0.5
        sy[i] = 0.2 + Math.random() * 1.1
        // départ : nuage éparpillé
        x[i] = (0.5 + (Math.random() - 0.5) * 1.8) * size
        y[i] = (0.5 + (Math.random() - 0.5) * 1.8) * size
      })
      while (last < LEVELS * 2) { last++; bucketStart[last] = n }
    }

    function frame(now: number) {
      raf = 0
      if (disposed || !ready) return
      const t = (now - t0) / 1000
      const intro = animated ? Math.min(1, t / 2.4) : 1
      const sm = (a: number, b: number) => { const k = Math.min(1, Math.max(0, (p - a) / (b - a))); return k * k * (3 - 2 * k) }
      const e = sm(0.66, 1)
      const zz = animated ? 1 + 1.35 * sm(0.1, 0.55) : 1
      const zx = size * 0.5, zy = size * 0.3
      const dot = Math.max(1.1, size / (small ? 340 : 440)) * (1 + (zz - 1) * 0.3)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx!.clearRect(0, 0, size, size)
      ctx!.globalAlpha = Math.max(0, (1 - 0.65 * sm(0.66, 0.85)) * (1 - sm(0.88, 1)))
      const R = size * 0.11, R2 = R * R
      const spring = animated ? 0.05 + 0.04 * intro : 1
      for (let b = 0; b < LEVELS * 2; b++) {
        const a = bucketStart[b], z = bucketStart[b + 1]
        if (a === z) continue
        ctx!.fillStyle = colors[b]
        for (let i = a; i < z; i++) {
          let tx = hx[i] * size, ty = hy[i] * size
          if (animated) { tx += Math.sin(t * 0.9 + ph[i]) * dot * 0.9; ty += Math.cos(t * 0.8 + ph[i] * 1.3) * dot * 0.9 }
          tx = zx + (tx - zx) * zz; ty = zy + (ty - zy) * zz
          tx += sx[i] * e * size * 0.6; ty += sy[i] * e * size * 0.9
          if (animated) {
            const dx = x[i] - mouse.x, dy = y[i] - mouse.y, d2 = dx * dx + dy * dy
            if (d2 < R2 && d2 > 0.01) { const f = (1 - d2 / R2) * 3.2; const d = Math.sqrt(d2); vx[i] += dx / d * f; vy[i] += dy / d * f }
            vx[i] = (vx[i] + (tx - x[i]) * spring * 0.5) * 0.84
            vy[i] = (vy[i] + (ty - y[i]) * spring * 0.5) * 0.84
            x[i] += vx[i]; y[i] += vy[i]
          } else { x[i] = tx; y[i] = ty }
          ctx!.fillRect(x[i], y[i], dot, dot)
        }
      }
      if (animated && visible) raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf && ready && !disposed) raf = requestAnimationFrame(frame) }

    function onScroll() {
      const r = section!.getBoundingClientRect()
      const range = r.height - window.innerHeight
      const np = animated && range > 50 ? Math.min(1, Math.max(0, -r.top / range)) : 0
      p = np
      if (Math.abs(np - lastP) > 0.002) { lastP = np; section!.style.setProperty('--p', np.toFixed(3)) }
      if (animated) kick(); else kick()
    }
    function onMove(ev: PointerEvent) {
      if (ev.pointerType !== 'mouse') return
      const r = canvas!.getBoundingClientRect()
      mouse.x = ev.clientX - r.left; mouse.y = ev.clientY - r.top
    }
    let resizeW = window.innerWidth
    function onResize() {
      if (window.innerWidth === resizeW) return
      resizeW = window.innerWidth
      const wasSmall = small
      layout()
      if (wasSmall !== small && img.complete) build(img)
      onScroll(); kick()
    }

    const img = new Image()
    img.onload = () => {
      if (disposed) return
      layout(); build(img); ready = true; onScroll(); kick()
    }
    img.src = mask

    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick() }, { threshold: 0 })
    io.observe(section)
    const onVis = () => { visible = !document.hidden; if (visible) kick() }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', onVis)
    return () => {
      disposed = true; cancelAnimationFrame(raf); io.disconnect()
      window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis)
    }
  }, [mask])

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 top-0 z-[5] flex items-start justify-center overflow-hidden">
      <canvas ref={canvasRef} aria-hidden className="block shrink-0" />
      <span className="sr-only">{alt}</span>
    </div>
  )
}
