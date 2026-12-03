import type { DesignState, Layer, Point, Product } from '../../types'
import { dist, layerSize, rotatePoint, toRad } from '../geometry'
import { MUG_CANVAS, drawMug, mugViewport } from './mug'
import { SHIRT_CANVAS, drawShirt, shirtViewport } from './shirt'
import type { Viewport } from './types'

export function canvasSize(product: Product) {
  return product.id === 'mug' ? MUG_CANVAS : SHIRT_CANVAS
}

export function getViewport(product: Product, design: DesignState): Viewport {
  if (product.id === 'mug') return mugViewport(design.mugView)
  const area = product.areas.find((a) => a.id === design.activeArea) ?? product.areas[0]
  return shirtViewport(area)
}

export interface RenderOptions {
  product: Product
  design: DesignState
  ui?: boolean
  active?: boolean
}

/** Desenha o produto (coordenadas lógicas; o chamador aplica a escala do canvas). */
export function renderMockup(ctx: CanvasRenderingContext2D, { product, design, ui = false, active }: RenderOptions) {
  const area = product.areas.find((a) => a.id === design.activeArea) ?? product.areas[0]
  if (product.id === 'mug') {
    drawMug(ctx, { view: design.mugView, layer: design.layers[area.id], ui, active })
  } else {
    drawShirt(ctx, { area, allAreas: product.areas, layers: design.layers, color: design.color, ui, active })
  }
  if (ui) {
    const layer = design.layers[area.id]
    const vp = getViewport(product, design)
    if (layer && vp.linear && vp.fromArea) drawSelection(ctx, layer, area, vp)
  }
}

// ---------- Seleção e alças ----------

const HANDLE_R = 8
const ROTATE_OFFSET = 34

export type HandleKind = 'rotate' | 'scale'

export function selectionGeometry(layer: Layer, area: { width: number; height: number }, vp: Viewport) {
  const { w, h } = layerSize(layer, area)
  const k = vp.scale
  const center = vp.fromArea!({ x: layer.transform.x, y: layer.transform.y })
  const rot = layer.transform.rotation
  const place = (lx: number, ly: number): Point => {
    const r = rotatePoint({ x: lx * k, y: ly * k }, rot)
    return { x: center.x + r.x, y: center.y + r.y }
  }
  const corners = [place(-w / 2, -h / 2), place(w / 2, -h / 2), place(w / 2, h / 2), place(-w / 2, h / 2)]
  const rotateHandle = (() => {
    const r = rotatePoint({ x: 0, y: -(h / 2) * k - ROTATE_OFFSET }, rot)
    return { x: center.x + r.x, y: center.y + r.y }
  })()
  const topMid = place(0, -h / 2)
  return { center, corners, rotateHandle, topMid }
}

function drawSelection(ctx: CanvasRenderingContext2D, layer: Layer, area: { width: number; height: number }, vp: Viewport) {
  const g = selectionGeometry(layer, area, vp)
  ctx.save()
  ctx.strokeStyle = '#1D1B2F'
  ctx.lineWidth = 1.5
  ctx.setLineDash([])
  ctx.beginPath()
  g.corners.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y)))
  ctx.closePath()
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(g.topMid.x, g.topMid.y)
  ctx.lineTo(g.rotateHandle.x, g.rotateHandle.y)
  ctx.stroke()
  const dot = (p: Point, fill: string) => {
    ctx.beginPath()
    ctx.arc(p.x, p.y, HANDLE_R, 0, Math.PI * 2)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.stroke()
  }
  g.corners.forEach((c) => {
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.roundRect(c.x - 6, c.y - 6, 12, 12, 3)
    ctx.fill()
    ctx.stroke()
  })
  dot(g.rotateHandle, '#FFC53D')
  // ícone de rotação
  ctx.beginPath()
  ctx.arc(g.rotateHandle.x, g.rotateHandle.y, 3.2, toRad(-60), toRad(220))
  ctx.stroke()
  ctx.restore()
}

export function hitHandle(
  layer: Layer,
  area: { width: number; height: number },
  vp: Viewport,
  p: Point,
  tolerance: number,
): HandleKind | null {
  if (!vp.linear || !vp.fromArea) return null
  const g = selectionGeometry(layer, area, vp)
  if (dist(p, g.rotateHandle) <= HANDLE_R + tolerance) return 'rotate'
  if (g.corners.some((c) => dist(p, c) <= HANDLE_R + tolerance)) return 'scale'
  return null
}
