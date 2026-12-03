import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react'
import { products } from '../data/products'
import { clamp, defaultTransform, MAX_SCALE, MIN_SCALE, normalizeAngle } from '../lib/geometry'
import type { Artwork, DesignState, MugView, ProductId, Transform } from '../types'

type State = Record<ProductId, DesignState>

type Action =
  | { type: 'setArtwork'; product: ProductId; area: string; artwork: Artwork }
  | { type: 'removeArtwork'; product: ProductId; area: string }
  | { type: 'transform'; product: ProductId; area: string; patch: Partial<Transform> }
  | { type: 'reset'; product: ProductId; area: string }
  | { type: 'setArea'; product: ProductId; area: string }
  | { type: 'setView'; view: MugView }
  | { type: 'setColor'; color: string }

const initial = (): State => ({
  mug: { layers: {}, activeArea: 'wrap', mugView: 'perspective', color: '#FFFFFF' },
  shirt: { layers: {}, activeArea: 'chest', mugView: 'perspective', color: products[1].colors[0].hex },
})

const areaOf = (product: ProductId, area: string) => {
  const p = products.find((x) => x.id === product)!
  return p.areas.find((a) => a.id === area) ?? p.areas[0]
}

function releaseArtwork(art?: Artwork, state?: State) {
  if (!art?.revocable) return
  // só revoga se nenhuma outra camada usa a mesma imagem
  const used = state && Object.values(state).some((d) => Object.values(d.layers).some((l) => l?.artwork.id === art.id))
  if (!used) URL.revokeObjectURL(art.previewUrl)
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'setArtwork': {
      const d = state[action.product]
      const prev = d.layers[action.area]
      const area = areaOf(action.product, action.area)
      const base = defaultTransform(area)
      const transform = prev ? { ...prev.transform, scale: 1 } : base
      const next = { ...state, [action.product]: { ...d, layers: { ...d.layers, [action.area]: { artwork: action.artwork, transform } } } }
      releaseArtwork(prev?.artwork, next)
      return next
    }
    case 'removeArtwork': {
      const d = state[action.product]
      const prev = d.layers[action.area]
      const next = { ...state, [action.product]: { ...d, layers: { ...d.layers, [action.area]: undefined } } }
      releaseArtwork(prev?.artwork, next)
      return next
    }
    case 'transform': {
      const d = state[action.product]
      const layer = d.layers[action.area]
      if (!layer) return state
      const area = areaOf(action.product, action.area)
      const t = { ...layer.transform, ...action.patch }
      t.scale = clamp(t.scale, MIN_SCALE, MAX_SCALE)
      t.rotation = normalizeAngle(t.rotation)
      t.x = clamp(t.x, 0, area.width)
      t.y = clamp(t.y, 0, area.height)
      return { ...state, [action.product]: { ...d, layers: { ...d.layers, [action.area]: { ...layer, transform: t } } } }
    }
    case 'reset': {
      const d = state[action.product]
      const layer = d.layers[action.area]
      if (!layer) return state
      const area = areaOf(action.product, action.area)
      return { ...state, [action.product]: { ...d, layers: { ...d.layers, [action.area]: { ...layer, transform: defaultTransform(area) } } } }
    }
    case 'setArea':
      return { ...state, [action.product]: { ...state[action.product], activeArea: action.area } }
    case 'setView':
      return { ...state, mug: { ...state.mug, mugView: action.view } }
    case 'setColor':
      return { ...state, shirt: { ...state.shirt, color: action.color } }
  }
}

interface EditorApi {
  designs: State
  setArtwork: (p: ProductId, area: string, a: Artwork) => void
  removeArtwork: (p: ProductId, area: string) => void
  transform: (p: ProductId, area: string, patch: Partial<Transform>) => void
  reset: (p: ProductId, area: string) => void
  setArea: (p: ProductId, area: string) => void
  setMugView: (v: MugView) => void
  setShirtColor: (c: string) => void
}

const Ctx = createContext<EditorApi | null>(null)

/** Mantém as personalizações em memória enquanto a aplicação estiver aberta. */
export function EditorProvider({ children }: { children: ReactNode }) {
  const [designs, dispatch] = useReducer(reducer, undefined, initial)
  const api = useMemo<EditorApi>(
    () => ({
      designs,
      setArtwork: (product, area, artwork) => dispatch({ type: 'setArtwork', product, area, artwork }),
      removeArtwork: (product, area) => dispatch({ type: 'removeArtwork', product, area }),
      transform: (product, area, patch) => dispatch({ type: 'transform', product, area, patch }),
      reset: (product, area) => dispatch({ type: 'reset', product, area }),
      setArea: (product, area) => dispatch({ type: 'setArea', product, area }),
      setMugView: (view) => dispatch({ type: 'setView', view }),
      setShirtColor: (color) => dispatch({ type: 'setColor', color }),
    }),
    [designs],
  )
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useEditor() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useEditor precisa estar dentro de EditorProvider')
  return c
}
