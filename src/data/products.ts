import type { Product, ProductId } from '../types'

export const BRAND = {
  name: 'pigmento',
  tagline: 'estampas que são suas',
}

export const MUG_AREA = { width: 1200, height: 400 }

export const products: Product[] = [
  {
    id: 'mug',
    slug: 'caneca-personalizada',
    name: 'Caneca Personalizada',
    short: 'Canecas',
    tagline: 'Seu café, sua arte.',
    description:
      'Caneca de cerâmica branca de 325 ml com alça clássica e impressão que envolve toda a lateral. Resistente a lava-louças e micro-ondas, com acabamento brilhante que deixa as cores vivas.',
    price: 39.9,
    highlights: ['Cerâmica branca premium', 'Impressão em volta da caneca', 'Vai ao micro-ondas e à lava-louças'],
    specs: [
      { label: 'Capacidade', value: '325 ml' },
      { label: 'Material', value: 'Cerâmica com acabamento brilhante' },
      { label: 'Área de impressão', value: '20 × 8,5 cm' },
      { label: 'Prazo ilustrativo', value: '5 a 7 dias úteis' },
    ],
    areas: [
      {
        id: 'wrap',
        label: 'Lateral',
        description: 'A arte envolve a caneca. Use o modo plano para ver tudo.',
        x: 0,
        y: 0,
        ...MUG_AREA,
        side: 'front',
      },
    ],
    colors: [],
  },
  {
    id: 'shirt',
    slug: 'camiseta-personalizada',
    name: 'Camiseta Personalizada',
    short: 'Camisetas',
    tagline: 'Vista o que você criou.',
    description:
      'Camiseta de algodão penteado, corte unissex e toque macio. Estampa em alta definição que acompanha o tecido, com opções de peito, peito esquerdo e costas.',
    price: 69.9,
    highlights: ['100% algodão penteado 30.1', 'Estampa em frente e costas', 'Cores para escolher'],
    specs: [
      { label: 'Tecido', value: 'Algodão penteado 30.1' },
      { label: 'Corte', value: 'Unissex, P ao GG' },
      { label: 'Área de impressão', value: 'Até 30 × 40 cm' },
      { label: 'Prazo ilustrativo', value: '5 a 8 dias úteis' },
    ],
    areas: [
      { id: 'chest', label: 'Centro do peito', description: 'Posição clássica, bem no centro.', x: 285, y: 190, width: 230, height: 300, side: 'front' },
      { id: 'left', label: 'Peito esquerdo', description: 'Pequena e discreta, estilo logotipo.', x: 425, y: 185, width: 100, height: 100, side: 'front' },
      { id: 'back', label: 'Costas', description: 'Área grande para artes de impacto.', x: 270, y: 170, width: 260, height: 360, side: 'back' },
    ],
    colors: [
      { id: 'white', label: 'Branca', hex: '#F7F5F1' },
      { id: 'black', label: 'Preta', hex: '#1E1E24' },
      { id: 'navy', label: 'Azul-marinho', hex: '#233A5E' },
      { id: 'sage', label: 'Verde-sálvia', hex: '#9DB39A' },
      { id: 'terracotta', label: 'Terracota', hex: '#C9694A' },
      { id: 'heather', label: 'Cinza mescla', hex: '#B9B8BC' },
    ],
  },
]

export const getProductBySlug = (slug?: string) => products.find((p) => p.slug === slug)
export const getProduct = (id: ProductId) => products.find((p) => p.id === id)!

export const formatPrice = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
