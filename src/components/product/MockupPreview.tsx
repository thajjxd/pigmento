import { useEffect, useRef, useState } from 'react'
import { getProduct } from '../../data/products'
import { defaultTransform } from '../../lib/geometry'
import { canvasSize, renderMockup } from '../../lib/mockups'
import { getSampleArtwork } from '../../lib/sampleArt'
import type { Artwork, DesignState, MugView, ProductId } from '../../types'

interface Props {
  product: ProductId
  art?: string
  color?: string
  view?: MugView
  area?: string
  scale?: number
  rotation?: number
  className?: string
  label?: string
}

/** Renderiza uma miniatura estática do produto usando o mesmo motor do editor. */
export default function MockupPreview({ product: pid, art, color, view = 'perspective', area: areaId, scale = 1, rotation = 0, className = '', label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [artwork, setArtwork] = useState<Artwork | null>(null)
  const [fontsTick, setFontsTick] = useState(0)
  const product = getProduct(pid)
  const { w, h } = canvasSize(product)

  useEffect(() => {
    let alive = true
    if (!art) {
      setArtwork(null)
      return
    }
    getSampleArtwork(art).then((a) => alive && setArtwork(a))
    return () => {
      alive = false
    }
  }, [art])

  useEffect(() => {
    document.fonts?.ready.then(() => setFontsTick((n) => n + 1))
  }, [])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const q = Math.min(2, Math.max(1, window.devicePixelRatio || 1))
    canvas.width = w * q
    canvas.height = h * q
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const area = product.areas.find((a) => a.id === areaId) ?? product.areas[0]
    const design: DesignState = {
      layers: artwork ? { [area.id]: { artwork, transform: { ...defaultTransform(area), scale, rotation } } } : {},
      activeArea: area.id,
      mugView: view,
      color: color ?? product.colors[0]?.hex ?? '#FFFFFF',
    }
    ctx.setTransform(q, 0, 0, q, 0, 0)
    renderMockup(ctx, { product, design, ui: false })
  }, [artwork, product, areaId, color, view, scale, rotation, w, h, fontsTick])

  return <canvas ref={ref} role="img" aria-label={label ?? product.name} className={`block h-auto w-full ${className}`} style={{ aspectRatio: `${w} / ${h}` }} />
}
