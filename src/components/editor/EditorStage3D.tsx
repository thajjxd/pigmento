import { lazy, Suspense, useState } from 'react'
import { canvasSize } from '../../lib/mockups'
import type { DesignState, Product, Transform } from '../../types'
import type { CaptureFn } from '../editor3d/Scene3D'

const Scene3D = lazy(() => import('../editor3d/Scene3D'))

interface Props {
  product: Product
  design: DesignState
  onTransform: (patch: Partial<Transform>) => void
  onFile: (file: File) => void
  onPickFile: () => void
  onSample: () => void
  busy: boolean
  captureRef: React.MutableRefObject<CaptureFn | null>
}

export default function EditorStage3D({ product, design, onTransform, onFile, onPickFile, onSample, busy, captureRef }: Props) {
  const [mode, setMode] = useState<'edit' | 'orbit'>('edit')
  const [dropHover, setDropHover] = useState(false)
  const { w, h } = canvasSize(product)
  const area = product.areas.find((a) => a.id === design.activeArea) ?? product.areas[0]
  const layer = design.layers[area.id]

  const tab = (m: 'edit' | 'orbit', label: string) => (
    <button
      role="tab"
      aria-selected={mode === m}
      onClick={() => setMode(m)}
      className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${mode === m ? 'bg-ink text-paper shadow' : 'text-ink-soft hover:text-ink'}`}
    >
      {label}
    </button>
  )

  return (
    <div
      className={`relative w-full min-w-0 max-w-full select-none overflow-hidden rounded-[2rem] border transition-colors [&_canvas]:!touch-none ${dropHover ? 'border-coral bg-coral/10' : 'border-line bg-paper-2'}`}
      style={{ aspectRatio: `${w} / ${h}`, backgroundImage: 'radial-gradient(circle at 50% 38%, rgba(255,255,255,0.95), rgba(243,236,225,0) 72%)' }}
      onDragOver={(e) => {
        e.preventDefault()
        setDropHover(true)
      }}
      onDragLeave={() => setDropHover(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDropHover(false)
        const f = e.dataTransfer.files?.[0]
        if (f) onFile(f)
      }}
    >
      <Suspense
        fallback={
          <div className="absolute inset-0 grid place-items-center" role="status">
            <div className="flex items-center gap-3 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper shadow-xl">
              <span className="size-4 animate-spin rounded-full border-2 border-paper/30 border-t-sun" />
              Carregando visualização 3D…
            </div>
          </div>
        }
      >
        <Scene3D key={product.id} product={product} design={design} mode={mode} onTransform={onTransform} captureRef={captureRef} />
      </Suspense>

      <div role="tablist" aria-label="Modo de interação 3D" className="absolute left-3 top-3 inline-flex rounded-full border border-line bg-white/90 p-1 backdrop-blur">
        {tab('edit', 'Editar arte')}
        {tab('orbit', 'Girar produto')}
      </div>
      <p className="pointer-events-none absolute right-3 top-3 hidden max-w-[16rem] rounded-2xl bg-white/80 px-3 py-2 text-xs font-medium text-ink-soft backdrop-blur sm:block">
        {mode === 'edit' ? 'Arraste a arte sobre o produto · roda do mouse = zoom da arte' : 'Arraste para girar · roda do mouse = aproximar'}
      </p>

      {dropHover && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-paper/70 backdrop-blur-[2px]">
          <p className="rounded-full bg-coral px-6 py-3 font-semibold text-white shadow-lg">Solte a imagem para aplicar</p>
        </div>
      )}
      {busy && (
        <div className="absolute inset-0 grid place-items-center bg-paper/70 backdrop-blur-sm" role="status">
          <div className="flex items-center gap-3 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper shadow-xl">
            <span className="size-4 animate-spin rounded-full border-2 border-paper/30 border-t-sun" />
            Preparando sua arte…
          </div>
        </div>
      )}
      {!layer && !busy && (
        <div className="absolute inset-x-3 bottom-3 flex animate-rise flex-col items-center gap-3 rounded-3xl bg-ink/95 p-4 text-paper shadow-2xl sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:flex-row sm:rounded-full sm:py-3 sm:pl-6 sm:pr-3">
          <p className="text-center text-sm font-medium">
            <span className="text-sun">Comece aqui:</span> envie sua arte ou arraste um arquivo até aqui.
          </p>
          <div className="flex gap-2">
            <button onClick={onPickFile} className="rounded-full bg-coral px-4 py-2 text-sm font-bold text-white transition hover:bg-coral-dark">
              Escolher imagem
            </button>
            <button onClick={onSample} className="rounded-full bg-paper/10 px-4 py-2 text-sm font-semibold transition hover:bg-paper/20">
              Usar exemplo
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
