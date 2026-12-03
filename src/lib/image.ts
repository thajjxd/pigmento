import type { Artwork } from '../types'

export const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp']
export const MAX_FILE_BYTES = 20 * 1024 * 1024
const MAX_DIMENSION = 2400

export class ArtworkError extends Error {}

/** Confere a assinatura real do arquivo (evita .txt renomeado para .png) */
async function sniffType(file: File): Promise<string | null> {
  const buf = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const hex = (i: number, n: number) => Array.from(buf.slice(i, i + n)).map((b) => b.toString(16).padStart(2, '0')).join('')
  if (hex(0, 8) === '89504e470d0a1a0a') return 'image/png'
  if (hex(0, 3) === 'ffd8ff') return 'image/jpeg'
  const ascii = (i: number, n: number) => String.fromCharCode(...buf.slice(i, i + n))
  if (ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') return 'image/webp'
  return null
}

export async function validateFile(file: File): Promise<void> {
  if (file.size === 0) throw new ArtworkError('Esse arquivo está vazio. Tente escolher outra imagem.')
  const byExt = /\.(png|jpe?g|webp)$/i.test(file.name)
  if (!ACCEPTED_TYPES.includes(file.type) && !byExt) {
    throw new ArtworkError('Formato não suportado. Envie uma imagem PNG, JPG ou WEBP.')
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new ArtworkError(`A imagem tem ${(file.size / 1024 / 1024).toFixed(1)} MB. O limite é ${MAX_FILE_BYTES / 1024 / 1024} MB.`)
  }
  const real = await sniffType(file)
  if (!real) throw new ArtworkError('Não conseguimos reconhecer esse arquivo como imagem. Ele pode estar corrompido ou ter outro formato.')
}

function decode(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new ArtworkError('Não foi possível abrir a imagem. O arquivo pode estar corrompido.'))
    img.src = url
  })
}

/** Valida, decodifica e (se muito grande) reduz a imagem para manter o editor fluido. */
export async function loadArtwork(file: File): Promise<Artwork> {
  await validateFile(file)
  const url = URL.createObjectURL(file)
  try {
    const img = await decode(url)
    if (!img.naturalWidth || !img.naturalHeight) throw new ArtworkError('A imagem não tem dimensões válidas.')
    let source: CanvasImageSource = img
    let width = img.naturalWidth
    let height = img.naturalHeight
    const longest = Math.max(width, height)
    if (longest > MAX_DIMENSION) {
      const k = MAX_DIMENSION / longest
      const c = document.createElement('canvas')
      c.width = Math.round(width * k)
      c.height = Math.round(height * k)
      const ctx = c.getContext('2d')
      if (!ctx) throw new ArtworkError('Seu navegador não conseguiu processar a imagem.')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, c.width, c.height)
      source = c
      width = c.width
      height = c.height
    }
    return { id: crypto.randomUUID(), name: file.name, source, width, height, previewUrl: url, revocable: true }
  } catch (e) {
    URL.revokeObjectURL(url)
    throw e instanceof ArtworkError ? e : new ArtworkError('Algo deu errado ao carregar a imagem.')
  }
}
