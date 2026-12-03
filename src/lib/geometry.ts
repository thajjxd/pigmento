import type { Artwork, Layer, Point, PrintArea, Transform } from '../types'

export const MIN_SCALE = 0.05
export const MAX_SCALE = 5

export const toRad = (deg: number) => (deg * Math.PI) / 180
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export const normalizeAngle = (deg: number) => {
  let a = ((deg + 180) % 360 + 360) % 360 - 180
  if (a === -180) a = 180
  return a
}

/** Fator que faz a arte caber (~80%) na área quando scale = 1 */
export const fitFactor = (art: Pick<Artwork, 'width' | 'height'>, area: Pick<PrintArea, 'width' | 'height'>) =>
  Math.min(area.width / art.width, area.height / art.height) * 0.8

export const layerSize = (layer: Layer, area: Pick<PrintArea, 'width' | 'height'>) => {
  const f = fitFactor(layer.artwork, area) * layer.transform.scale
  return { w: layer.artwork.width * f, h: layer.artwork.height * f }
}

export const defaultTransform = (area: Pick<PrintArea, 'width' | 'height'>): Transform => ({
  x: area.width / 2,
  y: area.height / 2,
  scale: 1,
  rotation: 0,
})

/** Desenha a camada no sistema de coordenadas da área de impressão. */
export function drawLayer(ctx: CanvasRenderingContext2D, layer: Layer, area: Pick<PrintArea, 'width' | 'height'>) {
  const { w, h } = layerSize(layer, area)
  const t = layer.transform
  ctx.save()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.translate(t.x, t.y)
  ctx.rotate(toRad(t.rotation))
  ctx.drawImage(layer.artwork.source, -w / 2, -h / 2, w, h)
  ctx.restore()
}

/** Gira um ponto em torno da origem */
export const rotatePoint = (p: Point, deg: number): Point => {
  const r = toRad(deg)
  const c = Math.cos(r)
  const s = Math.sin(r)
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c }
}

export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
