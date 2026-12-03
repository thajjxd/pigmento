import type { Layer, MugView, Point } from '../../types'
import { MUG_AREA } from '../../data/products'
import { clamp, drawLayer } from '../geometry'
import type { Viewport } from './types'

export const MUG_CANVAS = { w: 900, h: 760 }

// Geometria do cilindro
const CX = 385
const R = 230
const TOP = 150
const BOTTOM = 610
const WRAP = (280 * Math.PI) / 180 // a arte cobre ~280° da circunferência
const SS = 2 // supersampling do canvas de impressão
const VISIBLE_HALF = (Math.PI / 2 / WRAP) * MUG_AREA.width // metade (em unid. de arte) visível de frente
const PRINT_K = (R * WRAP) / MUG_AREA.width // px de tela por unidade de arte (no centro)
const PRINT_H = MUG_AREA.height * PRINT_K
const MARGIN_Y = (BOTTOM - TOP - PRINT_H) / 2

// Vista plana
const FLAT = (() => {
  const w = 820
  const s = w / MUG_AREA.width
  const h = MUG_AREA.height * s
  return { x: (MUG_CANVAS.w - w) / 2, y: (MUG_CANVAS.h - h) / 2, s, w, h }
})()

let printCanvas: HTMLCanvasElement | null = null
const getPrintCanvas = () => {
  if (!printCanvas) {
    printCanvas = document.createElement('canvas')
    printCanvas.width = MUG_AREA.width * SS
    printCanvas.height = MUG_AREA.height * SS
  }
  return printCanvas
}

const ryFor = (view: MugView) => (view === 'perspective' ? 48 : 0)

export function mugViewport(view: MugView): Viewport {
  if (view === 'flat') {
    return {
      linear: true,
      toArea: (p) => ({ x: (p.x - FLAT.x) / FLAT.s, y: (p.y - FLAT.y) / FLAT.s }),
      fromArea: (p) => ({ x: FLAT.x + p.x * FLAT.s, y: FLAT.y + p.y * FLAT.s }),
      scale: FLAT.s,
    }
  }
  const ry = ryFor(view)
  return {
    linear: false,
    scale: PRINT_K,
    toArea: (p: Point) => {
      const s = clamp((p.x - CX) / R, -0.98, 0.98)
      const th = Math.asin(s)
      const yoff = ry * Math.sqrt(1 - s * s)
      return {
        x: MUG_AREA.width / 2 + (th / WRAP) * MUG_AREA.width,
        y: (p.y - (TOP + yoff + MARGIN_Y)) / PRINT_K,
      }
    },
  }
}

interface Options {
  view: MugView
  layer?: Layer
  ui: boolean
  active?: boolean
}

export function drawMug(ctx: CanvasRenderingContext2D, { view, layer, ui, active }: Options) {
  if (view === 'flat') return drawFlat(ctx, layer, ui, active)
  const ry = ryFor(view)

  // sombra no chão
  ctx.save()
  ctx.translate(CX + 40, BOTTOM + ry + 14)
  ctx.scale(1, 0.13)
  const sh = ctx.createRadialGradient(0, 0, 0, 0, 0, R + 150)
  sh.addColorStop(0, 'rgba(29,27,47,0.28)')
  sh.addColorStop(0.6, 'rgba(29,27,47,0.10)')
  sh.addColorStop(1, 'rgba(29,27,47,0)')
  ctx.fillStyle = sh
  ctx.beginPath()
  ctx.arc(0, 0, R + 150, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // alça
  const hx = CX + R - 10
  const handle = new Path2D()
  handle.moveTo(hx, TOP + 80)
  handle.bezierCurveTo(hx + 170, TOP + 55, hx + 170, BOTTOM - 55, hx, BOTTOM - 85)
  ctx.save()
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#CFC9C0'
  ctx.lineWidth = 46
  ctx.stroke(handle)
  const hg = ctx.createLinearGradient(hx, 0, hx + 150, 0)
  hg.addColorStop(0, '#F3F0EB')
  hg.addColorStop(0.5, '#FFFFFF')
  hg.addColorStop(1, '#D9D4CC')
  ctx.strokeStyle = hg
  ctx.lineWidth = 40
  ctx.stroke(handle)
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth = 8
  ctx.translate(-6, 0)
  ctx.stroke(handle)
  ctx.restore()

  // corpo
  const body = new Path2D()
  body.moveTo(CX - R, TOP)
  body.lineTo(CX - R, BOTTOM)
  body.ellipse(CX, BOTTOM, R, ry, 0, Math.PI, 0, true)
  body.lineTo(CX + R, TOP)
  body.ellipse(CX, TOP, R, ry, 0, 0, Math.PI, false)
  body.closePath()

  ctx.save()
  ctx.clip(body)
  const base = ctx.createLinearGradient(CX - R, 0, CX + R, 0)
  base.addColorStop(0, '#D4CFC8')
  base.addColorStop(0.1, '#EEEAE4')
  base.addColorStop(0.32, '#FFFFFF')
  base.addColorStop(0.6, '#F7F5F1')
  base.addColorStop(0.88, '#E0DBD3')
  base.addColorStop(1, '#BDB7AE')
  ctx.fillStyle = base
  ctx.fillRect(CX - R - 2, TOP - ry - 2, R * 2 + 4, BOTTOM - TOP + 2 * ry + 4)

  // arte aplicada na superfície curva
  if (layer) {
    const pc = getPrintCanvas()
    const pctx = pc.getContext('2d')!
    pctx.clearRect(0, 0, pc.width, pc.height)
    pctx.save()
    pctx.scale(SS, SS)
    drawLayer(pctx, layer, MUG_AREA)
    pctx.restore()
    const colW = 1.3
    for (let xs = Math.floor(CX - R); xs < CX + R; xs++) {
      const s = (xs + 0.5 - CX) / R
      if (Math.abs(s) > 0.9985) continue
      const root = Math.sqrt(1 - s * s)
      const th = Math.asin(s)
      const xd = MUG_AREA.width / 2 + (th / WRAP) * MUG_AREA.width
      if (xd < 0 || xd > MUG_AREA.width) continue
      const sw = Math.min(40, Math.max(1, (1 / (R * root) / WRAP) * MUG_AREA.width * SS))
      const sx = clamp(xd * SS - sw / 2, 0, pc.width - sw)
      ctx.drawImage(pc, sx, 0, sw, pc.height, xs, TOP + ry * root + MARGIN_Y, colW, PRINT_H)
    }
  }

  // sombreamento do cilindro
  const shade = ctx.createLinearGradient(CX - R, 0, CX + R, 0)
  shade.addColorStop(0, 'rgba(20,18,40,0.42)')
  shade.addColorStop(0.08, 'rgba(20,18,40,0.20)')
  shade.addColorStop(0.28, 'rgba(20,18,40,0)')
  shade.addColorStop(0.62, 'rgba(20,18,40,0.03)')
  shade.addColorStop(0.86, 'rgba(20,18,40,0.20)')
  shade.addColorStop(1, 'rgba(20,18,40,0.48)')
  ctx.fillStyle = shade
  ctx.fillRect(CX - R - 2, TOP - ry - 2, R * 2 + 4, BOTTOM - TOP + 2 * ry + 4)
  const spec = ctx.createLinearGradient(CX - R * 0.62, 0, CX - R * 0.34, 0)
  spec.addColorStop(0, 'rgba(255,255,255,0)')
  spec.addColorStop(0.45, 'rgba(255,255,255,0.5)')
  spec.addColorStop(0.6, 'rgba(255,255,255,0.12)')
  spec.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = spec
  ctx.fillRect(CX - R * 0.62, TOP - ry, R * 0.28, BOTTOM - TOP + 2 * ry)
  if (ry > 0) {
    const vs = ctx.createLinearGradient(0, BOTTOM - 70, 0, BOTTOM + ry)
    vs.addColorStop(0, 'rgba(20,18,40,0)')
    vs.addColorStop(1, 'rgba(20,18,40,0.22)')
    ctx.fillStyle = vs
    ctx.fillRect(CX - R, BOTTOM - 70, R * 2, 70 + ry)
  }
  ctx.restore()

  // borda de cima
  if (ry > 0) {
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(CX, TOP, R, ry, 0, 0, Math.PI * 2)
    const rim = ctx.createLinearGradient(CX - R, 0, CX + R, 0)
    rim.addColorStop(0, '#CFC9C0')
    rim.addColorStop(0.4, '#FFFFFF')
    rim.addColorStop(1, '#CFC9C0')
    ctx.fillStyle = rim
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(CX, TOP + 2, R - 11, ry - 8, 0, 0, Math.PI * 2)
    const inner = ctx.createLinearGradient(0, TOP - ry, 0, TOP + ry)
    inner.addColorStop(0, '#B9B3AA')
    inner.addColorStop(0.6, '#E4E0DA')
    inner.addColorStop(1, '#F6F4F0')
    ctx.fillStyle = inner
    ctx.fill()
    ctx.restore()
  } else {
    ctx.save()
    ctx.fillStyle = 'rgba(20,18,40,0.18)'
    ctx.fillRect(CX - R, TOP, R * 2, 3)
    ctx.restore()
  }

  if (ui) {
    // guias da área de impressão
    ctx.save()
    ctx.setLineDash([7, 6])
    ctx.lineWidth = 1.6
    ctx.strokeStyle = layer && !active ? 'rgba(255,92,57,0.35)' : 'rgba(255,92,57,0.95)'
    const guide = (yBase: number) => {
      ctx.beginPath()
      for (let xs = CX - R + 1; xs <= CX + R - 1; xs += 2) {
        const s = (xs - CX) / R
        const y = TOP + ry * Math.sqrt(1 - s * s) + yBase
        if (xs === CX - R + 1) ctx.moveTo(xs, y)
        else ctx.lineTo(xs, y)
      }
      ctx.stroke()
    }
    guide(MARGIN_Y)
    guide(MARGIN_Y + PRINT_H)
    ctx.restore()
  }
}

function drawFlat(ctx: CanvasRenderingContext2D, layer: Layer | undefined, ui: boolean, active?: boolean) {
  const { x, y, w, h, s } = FLAT
  ctx.save()
  ctx.shadowColor = 'rgba(29,27,47,0.18)'
  ctx.shadowBlur = 30
  ctx.shadowOffsetY = 12
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 10)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 10)
  ctx.clip()
  // zonas
  const vz0 = x + (MUG_AREA.width / 2 - VISIBLE_HALF) * s
  const vz1 = x + (MUG_AREA.width / 2 + VISIBLE_HALF) * s
  ctx.fillStyle = 'rgba(29,27,47,0.05)'
  ctx.fillRect(x, y, vz0 - x, h)
  ctx.fillRect(vz1, y, x + w - vz1, h)
  if (layer) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    drawLayer(ctx, layer, MUG_AREA)
    ctx.restore()
  }
  ctx.restore()

  if (ui) {
    ctx.save()
    ctx.setLineDash([6, 5])
    ctx.strokeStyle = 'rgba(29,27,47,0.35)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(vz0, y)
    ctx.lineTo(vz0, y + h)
    ctx.moveTo(vz1, y)
    ctx.lineTo(vz1, y + h)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = 'rgba(29,27,47,0.55)'
    ctx.fillText('VISÍVEL DE FRENTE', (vz0 + vz1) / 2, y - 14)
    ctx.fillText('LADO', (x + vz0) / 2, y + h + 22)
    ctx.fillText('LADO DA ALÇA', (vz1 + x + w) / 2, y + h + 22)
    ctx.strokeStyle = layer && !active ? 'rgba(255,92,57,0.4)' : 'rgba(255,92,57,0.95)'
    ctx.lineWidth = 2
    ctx.strokeRect(x, y, w, h)
    ctx.restore()
  }
}
