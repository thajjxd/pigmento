import type { Layer, PrintArea } from '../../types'
import { drawLayer } from '../geometry'
import { mix } from './shirt'

interface Options {
  side: 'front' | 'back'
  areas: PrintArea[]
  layers: Record<string, Layer | undefined>
  color: string
  guideArea?: PrintArea
}

/** Textura plana (800×900) da camiseta para o modelo 3D: cor, gola, estampas e guia. */
export function drawShirtTexture(ctx: CanvasRenderingContext2D, { side, areas, layers, color, guideArea }: Options) {
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 800, 900)

  // gola (ribana), centrada na borda da silhueta
  const luminous = (() => {
    const n = parseInt(color.slice(1), 16)
    return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  })()
  ctx.save()
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(320, 100)
  if (side === 'front') ctx.bezierCurveTo(340, 165, 460, 165, 480, 100)
  else ctx.bezierCurveTo(345, 124, 455, 124, 480, 100)
  ctx.strokeStyle = mix(color, luminous < 0.45 ? 255 : 0, luminous < 0.45 ? 0.12 : 0.14)
  ctx.lineWidth = 34
  ctx.stroke()
  ctx.restore()

  areas
    .filter((a) => a.side === side)
    .forEach((a) => {
      const layer = layers[a.id]
      if (!layer) return
      ctx.save()
      ctx.beginPath()
      ctx.rect(a.x, a.y, a.width, a.height)
      ctx.clip()
      ctx.translate(a.x, a.y)
      drawLayer(ctx, layer, a)
      ctx.restore()
    })

  if (guideArea) {
    ctx.save()
    ctx.setLineDash([9, 7])
    ctx.lineWidth = 2.5
    ctx.strokeStyle = 'rgba(255,92,57,0.95)'
    ctx.strokeRect(guideArea.x, guideArea.y, guideArea.width, guideArea.height)
    ctx.restore()
  }
}
