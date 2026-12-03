import type { Layer, PrintArea } from '../../types'
import { drawLayer } from '../geometry'
import type { Viewport } from './types'

export const SHIRT_CANVAS = { w: 800, h: 900 }

export const FRONT = new Path2D(
  'M320 100 C340 165 460 165 480 100 L602 135 L738 292 L662 364 L566 300 L566 796 Q400 832 234 796 L234 300 L138 364 L62 292 L198 135 Z',
)
export const BACK = new Path2D(
  'M320 100 C345 124 455 124 480 100 L602 135 L738 292 L662 364 L566 300 L566 796 Q400 832 234 796 L234 300 L138 364 L62 292 L198 135 Z',
)

export function mix(hex: string, target: number, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (target - c) * amount))
  return `rgb(${ch[0]},${ch[1]},${ch[2]})`
}

const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
}

export function shirtViewport(area: PrintArea): Viewport {
  return {
    linear: true,
    scale: 1,
    toArea: (p) => ({ x: p.x - area.x, y: p.y - area.y }),
    fromArea: (p) => ({ x: p.x + area.x, y: p.y + area.y }),
  }
}

interface Options {
  area: PrintArea
  allAreas: PrintArea[]
  layers: Record<string, Layer | undefined>
  color: string
  ui: boolean
  active?: boolean
}

export function drawShirt(ctx: CanvasRenderingContext2D, { area, allAreas, layers, color, ui, active }: Options) {
  const back = area.side === 'back'
  const path = back ? BACK : FRONT
  const dark = luminance(color) < 0.45

  // sombra no chão
  ctx.save()
  ctx.translate(400, 842)
  ctx.scale(1, 0.1)
  const sh = ctx.createRadialGradient(0, 0, 0, 0, 0, 300)
  sh.addColorStop(0, 'rgba(29,27,47,0.3)')
  sh.addColorStop(1, 'rgba(29,27,47,0)')
  ctx.fillStyle = sh
  ctx.beginPath()
  ctx.arc(0, 0, 300, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.clip(path)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, SHIRT_CANVAS.w, SHIRT_CANVAS.h)

  // gola interna (parte de trás visível na frente)
  if (!back) {
    ctx.beginPath()
    ctx.moveTo(320, 100)
    ctx.bezierCurveTo(350, 118, 450, 118, 480, 100)
    ctx.bezierCurveTo(460, 165, 340, 165, 320, 100)
    ctx.fillStyle = mix(color, 0, 0.35)
    ctx.fill()
  }

  // estampas (da região atual e das outras da mesma face)
  allAreas
    .filter((a) => a.side === area.side)
    .forEach((a) => {
      const layer = layers[a.id]
      if (!layer) return
      ctx.save()
      ctx.beginPath()
      ctx.rect(a.x, a.y, a.width, a.height)
      ctx.clip()
      ctx.translate(a.x, a.y)
      ctx.globalAlpha = 0.97
      drawLayer(ctx, layer, a)
      ctx.restore()
    })

  // costuras das mangas
  ctx.save()
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.10)' : 'rgba(20,18,40,0.10)'
  ctx.lineWidth = 2
  ctx.setLineDash([5, 4])
  ctx.beginPath()
  ctx.moveTo(198, 135)
  ctx.quadraticCurveTo(240, 230, 234, 300)
  ctx.moveTo(602, 135)
  ctx.quadraticCurveTo(560, 230, 566, 300)
  ctx.moveTo(234, 780)
  ctx.quadraticCurveTo(400, 816, 566, 780)
  ctx.stroke()
  ctx.restore()

  // luz e sombra no tecido
  const side = ctx.createLinearGradient(62, 0, 738, 0)
  side.addColorStop(0, 'rgba(20,18,40,0.22)')
  side.addColorStop(0.14, 'rgba(20,18,40,0.08)')
  side.addColorStop(0.3, 'rgba(20,18,40,0.14)')
  side.addColorStop(0.36, 'rgba(20,18,40,0.02)')
  side.addColorStop(0.5, 'rgba(255,255,255,0.0)')
  side.addColorStop(0.64, 'rgba(20,18,40,0.03)')
  side.addColorStop(0.7, 'rgba(20,18,40,0.14)')
  side.addColorStop(0.86, 'rgba(20,18,40,0.08)')
  side.addColorStop(1, 'rgba(20,18,40,0.24)')
  ctx.fillStyle = side
  ctx.fillRect(0, 0, SHIRT_CANVAS.w, SHIRT_CANVAS.h)

  const vert = ctx.createLinearGradient(0, 100, 0, 830)
  vert.addColorStop(0, 'rgba(255,255,255,0.12)')
  vert.addColorStop(0.45, 'rgba(255,255,255,0)')
  vert.addColorStop(1, 'rgba(20,18,40,0.16)')
  ctx.fillStyle = vert
  ctx.fillRect(0, 0, SHIRT_CANVAS.w, SHIRT_CANVAS.h)

  // dobras suaves
  const folds: [number, number, number, number][] = [
    [330, 640, 60, 0.07],
    [460, 700, 80, 0.06],
    [160, 330, 50, 0.08],
    [640, 330, 50, 0.08],
  ]
  folds.forEach(([fx, fy, fr, a]) => {
    const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, fr * 2.4)
    g.addColorStop(0, `rgba(20,18,40,${a})`)
    g.addColorStop(1, 'rgba(20,18,40,0)')
    ctx.fillStyle = g
    ctx.fillRect(fx - fr * 2.4, fy - fr * 2.4, fr * 4.8, fr * 4.8)
  })
  if (dark) {
    const hl = ctx.createRadialGradient(400, 300, 0, 400, 300, 320)
    hl.addColorStop(0, 'rgba(255,255,255,0.10)')
    hl.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = hl
    ctx.fillRect(0, 0, SHIRT_CANVAS.w, SHIRT_CANVAS.h)
  }
  ctx.restore()

  // gola (ribana)
  ctx.save()
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(320, 100)
  if (back) ctx.bezierCurveTo(345, 124, 455, 124, 480, 100)
  else ctx.bezierCurveTo(340, 165, 460, 165, 480, 100)
  ctx.strokeStyle = mix(color, dark ? 255 : 0, dark ? 0.1 : 0.16)
  ctx.lineWidth = 16
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'
  ctx.lineWidth = 2
  ctx.translate(0, back ? -5 : -6)
  ctx.stroke()
  ctx.restore()

  // contorno suave
  ctx.save()
  ctx.strokeStyle = 'rgba(20,18,40,0.22)'
  ctx.lineWidth = 1.5
  ctx.stroke(path)
  ctx.restore()

  if (ui) {
    const layer = layers[area.id]
    ctx.save()
    ctx.setLineDash([7, 6])
    ctx.lineWidth = 1.8
    ctx.strokeStyle = layer && !active ? 'rgba(255,92,57,0.4)' : 'rgba(255,92,57,0.95)'
    ctx.beginPath()
    ctx.roundRect(area.x, area.y, area.width, area.height, 6)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif'
    ctx.textAlign = 'left'
    const label = 'ÁREA DE IMPRESSÃO'
    const tw = ctx.measureText(label).width + 12
    if (area.width >= 140) {
      ctx.fillStyle = 'rgba(255,92,57,0.95)'
      ctx.beginPath()
      ctx.roundRect(area.x, area.y - 20, tw, 18, 4)
      ctx.fill()
      ctx.fillStyle = '#fff'
      ctx.fillText(label, area.x + 6, area.y - 7)
    }
    ctx.restore()
  }
}
