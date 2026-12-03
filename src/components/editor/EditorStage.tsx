import { useCallback, useEffect, useRef, useState } from 'react'
import { canvasSize, getViewport, hitHandle, renderMockup } from '../../lib/mockups'
import { dist, MAX_SCALE, MIN_SCALE, clamp } from '../../lib/geometry'
import type { DesignState, Point, Product, Transform } from '../../types'

interface Props {
  product: Product
  design: DesignState
  onTransform: (patch: Partial<Transform>) => void
  onFile: (file: File) => void
  onPickFile: () => void
  onSample: () => void
  busy: boolean
}

type Gesture =
  | { mode: 'move'; startArea: Point; start: Transform }
  | { mode: 'scale'; center: Point; startDist: number; start: Transform }
  | { mode: 'rotate'; center: Point; startAngle: number; start: Transform }
  | { mode: 'pinch'; startDist: number; startAngle: number; start: Transform }

const quality = () => Math.max(1, Math.min(2, window.devicePixelRatio || 1))

export default function EditorStage({ product, design, onTransform, onFile, onPickFile, onSample, busy }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { w, h } = canvasSize(product)
  const area = product.areas.find((a) => a.id === design.activeArea) ?? product.areas[0]
  const layer = design.layers[area.id]

  const [dragging, setDragging] = useState(false)
  const [dropHover, setDropHover] = useState(false)
  const [cursor, setCursor] = useState('default')

  // refs com o valor mais recente (handlers nativos não ficam desatualizados)
  const latest = useRef({ product, design, layer, area, onTransform })
  latest.current = { product, design, layer, area, onTransform }
  const pointers = useRef(new Map<number, Point>())
  const gesture = useRef<Gesture | null>(null)

  // desenho
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const q = quality()
    canvas.width = Math.round(w * q)
    canvas.height = Math.round(h * q)
    const raf = requestAnimationFrame(() => {
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.setTransform(q, 0, 0, q, 0, 0)
      ctx.clearRect(0, 0, w, h)
      renderMockup(ctx, { product, design, ui: true, active: dragging })
    })
    return () => cancelAnimationFrame(raf)
  }, [product, design, dragging, w, h])

  // redesenha quando as fontes terminam de carregar (rótulos do canvas)
  const [, force] = useState(0)
  useEffect(() => {
    document.fonts?.ready.then(() => force((n) => n + 1))
  }, [])

  const toLogical = useCallback((e: { clientX: number; clientY: number }): Point => {
    const rect = canvasRef.current!.getBoundingClientRect()
    return { x: ((e.clientX - rect.left) * w) / rect.width, y: ((e.clientY - rect.top) * h) / rect.height }
  }, [w, h])

  const pxRatio = () => {
    const rect = canvasRef.current!.getBoundingClientRect()
    return w / rect.width
  }

  const onPointerDown = (e: React.PointerEvent) => {
    const { layer, product, design, area } = latest.current
    if (!layer) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = toLogical(e)
    pointers.current.set(e.pointerId, p)
    const vp = getViewport(product, design)
    const t = layer.transform

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      gesture.current = { mode: 'pinch', startDist: dist(a, b), startAngle: Math.atan2(b.y - a.y, b.x - a.x), start: t }
      setDragging(true)
      return
    }
    const tol = (e.pointerType === 'touch' ? 14 : 6) * pxRatio()
    const handle = hitHandle(layer, area, vp, p, tol)
    if (handle && vp.fromArea) {
      const center = vp.fromArea({ x: t.x, y: t.y })
      gesture.current =
        handle === 'scale'
          ? { mode: 'scale', center, startDist: Math.max(1, dist(p, center)), start: t }
          : { mode: 'rotate', center, startAngle: Math.atan2(p.y - center.y, p.x - center.x), start: t }
    } else {
      gesture.current = { mode: 'move', startArea: vp.toArea(p), start: t }
      setCursor('grabbing')
    }
    setDragging(true)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const { layer, product, design, area, onTransform } = latest.current
    if (!layer) return
    const p = toLogical(e)
    const g = gesture.current
    if (!g || !pointers.current.has(e.pointerId)) {
      // hover: só atualiza o cursor
      const vp = getViewport(product, design)
      const handle = hitHandle(layer, area, vp, p, 6 * pxRatio())
      setCursor(handle === 'rotate' ? 'alias' : handle === 'scale' ? 'nwse-resize' : 'grab')
      return
    }
    pointers.current.set(e.pointerId, p)
    const vp = getViewport(product, design)
    if (g.mode === 'move') {
      const cur = vp.toArea(p)
      onTransform({ x: g.start.x + (cur.x - g.startArea.x), y: g.start.y + (cur.y - g.startArea.y) })
    } else if (g.mode === 'scale') {
      onTransform({ scale: g.start.scale * (dist(p, g.center) / g.startDist) })
    } else if (g.mode === 'rotate') {
      const ang = Math.atan2(p.y - g.center.y, p.x - g.center.x)
      let rot = g.start.rotation + ((ang - g.startAngle) * 180) / Math.PI
      const nearest = Math.round(rot / 45) * 45
      if (Math.abs(rot - nearest) < 3) rot = nearest // encaixe suave em 0°, 45°, 90°...
      onTransform({ rotation: rot })
    } else if (g.mode === 'pinch' && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()]
      const ang = Math.atan2(b.y - a.y, b.x - a.x)
      onTransform({
        scale: g.start.scale * (dist(a, b) / Math.max(1, g.startDist)),
        rotation: g.start.rotation + ((ang - g.startAngle) * 180) / Math.PI,
      })
    }
  }

  const endPointer = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size === 0) {
      gesture.current = null
      setDragging(false)
      setCursor('grab')
    } else if (pointers.current.size === 1) {
      // saiu do pinch: continua movendo com o dedo restante
      const { layer, product, design } = latest.current
      const [rest] = [...pointers.current.values()]
      if (layer) gesture.current = { mode: 'move', startArea: getViewport(product, design).toArea(rest), start: layer.transform }
    }
  }

  // roda do mouse = zoom (precisa de listener não passivo)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (e: WheelEvent) => {
      const { layer, onTransform } = latest.current
      if (!layer) return
      e.preventDefault()
      onTransform({ scale: clamp(layer.transform.scale * Math.exp(-e.deltaY * 0.0015), MIN_SCALE, MAX_SCALE) })
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [])

  const onKeyDown = (e: React.KeyboardEvent) => {
    const { layer, onTransform } = latest.current
    if (!layer) return
    const t = layer.transform
    const step = e.shiftKey ? 10 : 2
    const map: Record<string, () => void> = {
      ArrowLeft: () => onTransform({ x: t.x - step }),
      ArrowRight: () => onTransform({ x: t.x + step }),
      ArrowUp: () => onTransform({ y: t.y - step }),
      ArrowDown: () => onTransform({ y: t.y + step }),
      '+': () => onTransform({ scale: t.scale * 1.05 }),
      '=': () => onTransform({ scale: t.scale * 1.05 }),
      '-': () => onTransform({ scale: t.scale / 1.05 }),
      '[': () => onTransform({ rotation: t.rotation - 5 }),
      ']': () => onTransform({ rotation: t.rotation + 5 }),
    }
    const fn = map[e.key]
    if (fn) {
      e.preventDefault()
      fn()
    }
  }

  return (
    <div
      className={`relative overflow-hidden rounded-[2rem] border transition-colors ${
        dropHover ? 'border-coral bg-coral/10' : 'border-line bg-paper-2'
      }`}
      style={{ backgroundImage: 'radial-gradient(circle at 50% 38%, rgba(255,255,255,0.9), rgba(243,236,225,0) 70%)' }}
      onDragOver={(e) => {
        e.preventDefault()
        setDropHover(true)
      }}
      onDragLeave={() => setDropHover(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDropHover(false)
        const f = e.dataTransfer.files?.[0]
        if (f) onFile(f)
      }}
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label={`Pré-visualização de ${product.name}. Arraste para mover, role para ampliar. Use as setas para ajustar.`}
        className="block h-auto w-full touch-none select-none outline-none focus-visible:ring-4 focus-visible:ring-coral/30"
        style={{ aspectRatio: `${w} / ${h}`, cursor: layer ? cursor : 'default' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onKeyDown={onKeyDown}
      />

      {dropHover && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-paper/70 backdrop-blur-[2px]">
          <p className="rounded-full bg-coral px-6 py-3 font-semibold text-white shadow-lg">Solte a imagem para aplicar</p>
        </div>
      )}

      {busy && (
        <div className="absolute inset-0 grid place-items-center bg-paper/70 backdrop-blur-sm" role="status">
          <div className="flex items-center gap-3 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper shadow-xl">
            <span className="size-4 animate-spin rounded-full border-2 border-paper/30 border-t-sun" />
            Preparando sua arte…
          </div>
        </div>
      )}

      {!layer && !busy && (
        <div className="absolute inset-x-3 bottom-3 flex animate-rise flex-col items-center gap-3 rounded-3xl bg-ink/95 p-4 text-paper shadow-2xl sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:flex-row sm:rounded-full sm:py-3 sm:pl-6 sm:pr-3">
          <p className="text-center text-sm font-medium">
            <span className="text-sun">Comece aqui:</span> envie sua arte ou arraste um arquivo até aqui.
          </p>
          <div className="flex gap-2">
            <button onClick={onPickFile} className="rounded-full bg-coral px-4 py-2 text-sm font-bold text-white transition hover:bg-coral-dark">
              Escolher imagem
            </button>
            <button onClick={onSample} className="rounded-full bg-paper/10 px-4 py-2 text-sm font-semibold transition hover:bg-paper/20">
              Usar exemplo
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
