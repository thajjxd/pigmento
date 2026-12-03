import { useCallback, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import EditorStage from '../components/editor/EditorStage'
import EditorStage3D from '../components/editor/EditorStage3D'
import type { CaptureFn } from '../components/editor3d/Scene3D'
import { webglSupported } from '../lib/webgl'
import ToolPanel from '../components/editor/ToolPanel'
import { useToast } from '../components/ui/Toast'
import { formatPrice, getProductBySlug } from '../data/products'
import { downloadMockup } from '../lib/export'
import { ACCEPTED_TYPES, ArtworkError, loadArtwork } from '../lib/image'
import { getSampleArtwork } from '../lib/sampleArt'
import { useEditor } from '../state/EditorContext'
import type { MugView, Transform } from '../types'

const VIEWS: { id: MugView; label: string; hint: string }[] = [
  { id: 'perspective', label: 'Perspectiva', hint: 'Vista de cima, com a borda da caneca' },
  { id: 'front', label: 'Frontal', hint: 'Vista de frente, sem inclinação' },
  { id: 'flat', label: 'Plano', hint: 'Arte planificada com alças de edição' },
]

export default function EditorPage() {
  const { slug } = useParams()
  const product = getProductBySlug(slug)
  const ed = useEditor()
  const toast = useToast()
  const fileInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const can3d = webglSupported()
  const [view, setView] = useState<'3d' | '2d'>(can3d ? '3d' : '2d')
  const captureRef = useRef<CaptureFn | null>(null)

  const productId = product?.id
  const design = productId ? ed.designs[productId] : undefined
  const area = product && design ? product.areas.find((a) => a.id === design.activeArea) ?? product.areas[0] : undefined

  const applyFile = useCallback(
    async (file: File) => {
      if (!product || !area) return
      setBusy(true)
      setError(null)
      try {
        const art = await loadArtwork(file)
        ed.setArtwork(product.id, area.id, art)
        toast.push('success', 'Arte aplicada! Arraste, gire e ajuste do seu jeito.')
      } catch (e) {
        const msg = e instanceof ArtworkError ? e.message : 'Não foi possível carregar essa imagem. Tente novamente.'
        setError(msg)
        toast.push('error', msg)
      } finally {
        setBusy(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [product, area, ed.setArtwork],
  )

  if (!product || !design || !area) return <Navigate to="/produtos" replace />

  const layer = design.layers[area.id]
  const anyArt = Object.values(design.layers).some(Boolean)

  const onSample = async (id: string) => {
    setError(null)
    ed.setArtwork(product.id, area.id, await getSampleArtwork(id))
  }

  const onDownload = async () => {
    setDownloading(true)
    try {
      const blob = view === '3d' ? await captureRef.current?.() : null
      if (blob) {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `pigmento-${product.slug}.png`
        document.body.appendChild(a)
        a.click()
        a.remove()
        setTimeout(() => URL.revokeObjectURL(url), 2000)
      } else {
        await downloadMockup(product, design)
      }
      toast.push('success', 'Imagem baixada!')
    } catch {
      toast.push('error', 'Não foi possível gerar a imagem. Tente novamente.')
    } finally {
      setDownloading(false)
    }
  }

  const transform = (patch: Partial<Transform>) => ed.transform(product.id, area.id, patch)

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <input
        ref={fileInput}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="sr-only"
        aria-label="Escolher imagem"
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) void applyFile(f)
        }}
      />

      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <nav className="mb-1 text-sm text-ink-soft" aria-label="Você está em">
            <Link to="/produtos" className="hover:text-coral">
              Produtos
            </Link>{' '}
            /{' '}
            <Link to={`/produtos/${product.slug}`} className="hover:text-coral">
              {product.name}
            </Link>
          </nav>
          <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Editor · {product.name}</h1>
        </div>
        <p className="rounded-full bg-sun/30 px-4 py-1.5 text-sm font-semibold text-ink">A partir de {formatPrice(product.price)}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-3">
          {/* barra de opções do produto */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {can3d && (
              <div role="tablist" aria-label="Tipo de visualização" className="inline-flex rounded-full border border-line bg-white p-1">
                {([['3d', 'Visualização 3D'], ['2d', 'Prévia 2D']] as const).map(([id, label]) => (
                  <button
                    key={id}
                    role="tab"
                    aria-selected={view === id}
                    onClick={() => setView(id)}
                    className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${view === id ? 'bg-coral text-white shadow' : 'text-ink-soft hover:text-ink'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {product.id === 'mug' ? (
              view === '2d' && <div role="tablist" aria-label="Modo de visualização" className="inline-flex rounded-full border border-line bg-white p-1">
                {VIEWS.map((v) => (
                  <button
                    key={v.id}
                    role="tab"
                    aria-selected={design.mugView === v.id}
                    title={v.hint}
                    onClick={() => ed.setMugView(v.id)}
                    className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                      design.mugView === v.id ? 'bg-ink text-paper shadow' : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div role="tablist" aria-label="Região de impressão" className="inline-flex max-w-full overflow-x-auto rounded-full border border-line bg-white p-1">
                  {product.areas.map((a) => (
                    <button
                      key={a.id}
                      role="tab"
                      aria-selected={design.activeArea === a.id}
                      title={a.description}
                      onClick={() => ed.setArea(product.id, a.id)}
                      className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                        design.activeArea === a.id ? 'bg-ink text-paper shadow' : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      {a.label}
                      {design.layers[a.id] && <span className="ml-1.5 inline-block size-1.5 rounded-full bg-coral align-middle" aria-label="com arte" />}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2" role="radiogroup" aria-label="Cor da camiseta">
                  <span className="text-sm font-semibold text-ink-soft">Cor</span>
                  {product.colors.map((c) => (
                    <button
                      key={c.id}
                      role="radio"
                      aria-checked={design.color === c.hex}
                      aria-label={c.label}
                      title={c.label}
                      onClick={() => ed.setShirtColor(c.hex)}
                      className={`size-7 rounded-full border border-ink/15 transition hover:scale-110 ${
                        design.color === c.hex ? 'ring-2 ring-coral ring-offset-2 ring-offset-paper' : ''
                      }`}
                      style={{ background: c.hex }}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {view === '3d' ? (
            <EditorStage3D
              product={product}
              design={design}
              onTransform={transform}
              onFile={(f) => void applyFile(f)}
              onPickFile={() => fileInput.current?.click()}
              onSample={() => void onSample('sol')}
              busy={busy}
              captureRef={captureRef}
            />
          ) : (
            <EditorStage
              product={product}
              design={design}
              onTransform={transform}
              onFile={(f) => void applyFile(f)}
              onPickFile={() => fileInput.current?.click()}
              onSample={() => void onSample('sol')}
              busy={busy}
            />
          )}          <p className="px-2 text-center text-sm text-ink-soft" aria-live="polite">
            {area.description} <span className="hidden sm:inline">· Simulação ilustrativa: o resultado final pode variar levemente.</span>
          </p>
        </div>

        <aside aria-label="Ferramentas de personalização" className="lg:sticky lg:top-24 lg:self-start">
          <ToolPanel
            layer={layer}
            area={area}
            error={error}
            busy={busy}
            anyArt={anyArt}
            downloading={downloading}
            onPickFile={() => fileInput.current?.click()}
            onSample={(id) => void onSample(id)}
            onRemove={() => {
              ed.removeArtwork(product.id, area.id)
              toast.push('info', 'Arte removida.')
            }}
            onTransform={transform}
            onReset={() => {
              ed.reset(product.id, area.id)
              toast.push('info', 'Posição, tamanho e rotação redefinidos.')
            }}
            onDownload={() => void onDownload()}
          />
        </aside>
      </div>
    </div>
  )
}
