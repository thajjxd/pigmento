export type ProductId = 'mug' | 'shirt'

/** Região de impressão. Para a camiseta, x/y/width/height são coordenadas do mockup; para a caneca, é a área planificada. */
export interface PrintArea {
  id: string
  label: string
  description: string
  x: number
  y: number
  width: number
  height: number
  side: 'front' | 'back'
}

export interface ColorOption {
  id: string
  label: string
  hex: string
}

export interface Product {
  id: ProductId
  slug: string
  name: string
  short: string
  tagline: string
  description: string
  price: number
  highlights: string[]
  specs: { label: string; value: string }[]
  areas: PrintArea[]
  colors: ColorOption[]
}

export interface Transform {
  /** posição do centro da arte, em unidades da área de impressão */
  x: number
  y: number
  /** multiplicador sobre o tamanho "ajustado" (1 = arte ocupa ~80% da área) */
  scale: number
  /** graus */
  rotation: number
}

export interface Artwork {
  id: string
  name: string
  source: CanvasImageSource
  width: number
  height: number
  previewUrl: string
  /** true quando previewUrl é um object URL que deve ser revogado */
  revocable?: boolean
  isSample?: boolean
}

export interface Layer {
  artwork: Artwork
  transform: Transform
}

export type MugView = 'flat' | 'front' | 'perspective'

export interface DesignState {
  layers: Record<string, Layer | undefined>
  activeArea: string
  mugView: MugView
  color: string
}

export interface Point {
  x: number
  y: number
}
