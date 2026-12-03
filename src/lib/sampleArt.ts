import type { Artwork } from '../types'

export interface SampleDef {
  id: string
  name: string
  draw: (ctx: CanvasRenderingContext2D, s: number) => void
}

const DISPLAY = '"Fraunces", Georgia, serif'
const SANS = '"Plus Jakarta Sans", system-ui, sans-serif'

const circle = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) => {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

export const SAMPLES: SampleDef[] = [
  {
    id: 'sol',
    name: 'Sol de verão',
    draw: (ctx, s) => {
      const c = s / 2
      const cols = ['#FF5C39', '#FF8A3D', '#FFC53D', '#FFE08A']
      cols.forEach((col, i) => circle(ctx, c, c * 0.95, s * (0.4 - i * 0.07), col))
      ctx.fillStyle = '#1D1B2F'
      for (let i = 0; i < 5; i++) ctx.fillRect(s * 0.1, c * 1.05 + i * s * 0.045, s * 0.8, s * 0.02 + i * 3)
      ctx.fillStyle = '#1D1B2F'
      ctx.textAlign = 'center'
      ctx.font = `800 ${s * 0.12}px ${DISPLAY}`
      ctx.fillText('VERÃO', c, s * 0.96)
    },
  },
  {
    id: 'cafe',
    name: 'Selo café',
    draw: (ctx, s) => {
      const c = s / 2
      circle(ctx, c, c, s * 0.46, '#1D1B2F')
      circle(ctx, c, c, s * 0.42, '#FFC53D')
      circle(ctx, c, c, s * 0.38, '#1D1B2F')
      ctx.fillStyle = '#FBF7F1'
      ctx.textAlign = 'center'
      ctx.font = `italic 600 ${s * 0.13}px ${DISPLAY}`
      ctx.fillText('mais um', c, c - s * 0.08)
      ctx.fillStyle = '#FF5C39'
      ctx.font = `800 ${s * 0.2}px ${DISPLAY}`
      ctx.fillText('café', c, c + s * 0.11)
      ctx.fillStyle = '#FBF7F1'
      ctx.font = `700 ${s * 0.045}px ${SANS}`
      ctx.fillText('★ ★ ★', c, c + s * 0.23)
    },
  },
  {
    id: 'montanhas',
    name: 'Montanhas',
    draw: (ctx, s) => {
      circle(ctx, s * 0.68, s * 0.3, s * 0.11, '#FF5C39')
      const tri = (x: number, y: number, w: number, h: number, fill: string) => {
        ctx.fillStyle = fill
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + w / 2, y - h)
        ctx.lineTo(x + w, y)
        ctx.closePath()
        ctx.fill()
      }
      tri(s * 0.05, s * 0.78, s * 0.6, s * 0.46, '#1E8C7E')
      tri(s * 0.35, s * 0.78, s * 0.6, s * 0.36, '#14655B')
      tri(s * 0.22, s * 0.78, s * 0.3, s * 0.2, '#FBF7F1')
      ctx.fillStyle = '#FBF7F1'
      ctx.fillRect(s * 0.05, s * 0.8, s * 0.9, s * 0.012)
      ctx.textAlign = 'center'
      ctx.font = `700 ${s * 0.07}px ${SANS}`
      ctx.fillText('AVENTURA ESPERA', s / 2, s * 0.9)
    },
  },
  {
    id: 'flor',
    name: 'Flor',
    draw: (ctx, s) => {
      const c = s / 2
      const petals = ['#FF5C39', '#FF8FB1', '#B9A8F5', '#FFC53D', '#FF5C39', '#FF8FB1', '#B9A8F5', '#FFC53D']
      petals.forEach((col, i) => {
        const a = (i / petals.length) * Math.PI * 2
        circle(ctx, c + Math.cos(a) * s * 0.22, c + Math.sin(a) * s * 0.22, s * 0.16, col)
      })
      circle(ctx, c, c, s * 0.14, '#1D1B2F')
      circle(ctx, c, c, s * 0.07, '#FFC53D')
    },
  },
  {
    id: 'arco',
    name: 'Arco-íris retrô',
    draw: (ctx, s) => {
      const cols = ['#FF5C39', '#FF8A3D', '#FFC53D', '#1E8C7E', '#4B7BEC', '#B9A8F5']
      ctx.lineWidth = s * 0.065
      cols.forEach((col, i) => {
        ctx.strokeStyle = col
        ctx.beginPath()
        ctx.arc(s / 2, s * 0.72, s * (0.4 - i * 0.063), Math.PI, 0)
        ctx.stroke()
      })
      ctx.fillStyle = '#1D1B2F'
      ctx.textAlign = 'center'
      ctx.font = `italic 800 ${s * 0.12}px ${DISPLAY}`
      ctx.fillText('good vibes', s / 2, s * 0.92)
    },
  },
  {
    id: 'geo',
    name: 'Geométrica',
    draw: (ctx, s) => {
      const n = 4
      const cell = (s * 0.84) / n
      const off = s * 0.08
      const cols = ['#FF5C39', '#FFC53D', '#1E8C7E', '#1D1B2F']
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const x = off + i * cell
          const y = off + j * cell
          ctx.fillStyle = cols[(i + j * 2) % 4]
          const k = (i * 3 + j) % 3
          ctx.beginPath()
          if (k === 0) ctx.arc(x + cell / 2, y + cell / 2, cell * 0.44, 0, Math.PI * 2)
          else if (k === 1) ctx.rect(x + cell * 0.08, y + cell * 0.08, cell * 0.84, cell * 0.84)
          else {
            ctx.moveTo(x + cell * 0.08, y + cell * 0.92)
            ctx.arc(x + cell * 0.08, y + cell * 0.92, cell * 0.84, -Math.PI / 2, 0)
          }
          ctx.fill()
        }
    },
  },
]

const cache = new Map<string, Promise<Artwork>>()

/** Gera uma arte de exemplo (aguarda as fontes para o texto sair certo). */
export function getSampleArtwork(id: string): Promise<Artwork> {
  let p = cache.get(id)
  if (!p) {
    const def = SAMPLES.find((s) => s.id === id) ?? SAMPLES[0]
    p = (async () => {
      try {
        await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))])
        await Promise.all([
          document.fonts.load(`800 40px ${DISPLAY}`),
          document.fonts.load(`italic 600 40px ${DISPLAY}`),
          document.fonts.load(`700 40px ${SANS}`),
        ]).catch(() => undefined)
      } catch {
        /* segue com fontes de fallback */
      }
      const size = 800
      const c = document.createElement('canvas')
      c.width = c.height = size
      const ctx = c.getContext('2d')!
      def.draw(ctx, size)
      return {
        id: `sample-${def.id}`,
        name: `${def.name} (exemplo)`,
        source: c,
        width: size,
        height: size,
        previewUrl: c.toDataURL('image/png'),
        isSample: true,
      }
    })()
    cache.set(id, p)
  }
  return p
}
