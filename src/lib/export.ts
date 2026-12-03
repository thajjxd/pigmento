import type { DesignState, Product } from '../types'
import { canvasSize, renderMockup } from './mockups'

/** Renderiza o resultado final (sem guias) em alta resolução e baixa como PNG. */
export async function downloadMockup(product: Product, design: DesignState): Promise<void> {
  const { w, h } = canvasSize(product)
  const scale = 2
  const canvas = document.createElement('canvas')
  canvas.width = w * scale
  canvas.height = h * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas indisponível')
  ctx.fillStyle = '#F4EEE4'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.scale(scale, scale)
  // a vista plana não é uma simulação do produto: exporta a perspectiva
  const exportDesign = design.mugView === 'flat' ? { ...design, mugView: 'perspective' as const } : design
  renderMockup(ctx, { product, design: exportDesign, ui: false })

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Não foi possível gerar a imagem.')
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `pigmento-${product.slug}.png`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
