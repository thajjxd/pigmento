import { useEffect, useState } from 'react'
import { SAMPLES, getSampleArtwork } from '../../lib/sampleArt'
import { MAX_SCALE } from '../../lib/geometry'
import type { Layer, PrintArea, Transform } from '../../types'
import Slider from '../ui/Slider'

interface Props {
  layer?: Layer
  area: PrintArea
  error: string | null
  busy: boolean
  onPickFile: () => void
  onSample: (id: string) => void
  onRemove: () => void
  onTransform: (patch: Partial<Transform>) => void
  onReset: () => void
  onDownload: () => void
  downloading: boolean
  anyArt: boolean
}

function SampleThumbs({ onSample }: { onSample: (id: string) => void }) {
  const [thumbs, setThumbs] = useState<Record<string, string>>({})
  useEffect(() => {
    let alive = true
    ;(async () => {
      for (const s of SAMPLES) {
        const a = await getSampleArtwork(s.id)
        if (!alive) return
        setThumbs((t) => ({ ...t, [s.id]: a.previewUrl }))
      }
    })()
    return () => {
      alive = false
    }
  }, [])
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-soft">Ou teste com um exemplo</p>
      <div className="grid grid-cols-6 gap-2">
        {SAMPLES.map((s) => (
          <button
            key={s.id}
            onClick={() => onSample(s.id)}
            title={s.name}
            aria-label={`Usar arte de exemplo: ${s.name}`}
            className="aspect-square overflow-hidden rounded-xl border border-line bg-white p-1 transition hover:-translate-y-0.5 hover:border-coral hover:shadow-md"
          >
            {thumbs[s.id] ? <img src={thumbs[s.id]} alt="" className="size-full object-contain" /> : <span className="block size-full animate-pulse rounded-lg bg-paper-2" />}
          </button>
        ))}
      </div>
    </div>
  )
}

const Section = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
  <section className="rounded-3xl border border-line bg-white p-5">
    <h3 className="mb-4 flex items-center gap-2.5 font-display text-lg font-semibold text-ink">
      <span className="grid size-6 place-items-center rounded-full bg-ink font-sans text-xs font-bold text-paper">{n}</span>
      {title}
    </h3>
    {children}
  </section>
)

const btn =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line'

export default function ToolPanel(p: Props) {
  const { layer, area } = p
  const t = layer?.transform
  return (
    <div className="space-y-4">
      <Section n={1} title="Sua arte">
        {!layer ? (
          <div className="space-y-4">
            <button
              onClick={p.onPickFile}
              disabled={p.busy}
              className="group flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line bg-paper px-4 py-6 text-center transition hover:border-coral hover:bg-coral/5"
            >
              <span className="grid size-11 place-items-center rounded-full bg-coral/10 text-coral transition group-hover:scale-110">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
                </svg>
              </span>
              <span className="font-bold text-ink">Enviar imagem</span>
              <span className="text-xs text-ink-soft">PNG, JPG ou WEBP · até 20 MB · também vale arrastar e soltar</span>
            </button>
            <SampleThumbs onSample={p.onSample} />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl bg-paper p-3">
              <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-line bg-[conic-gradient(#eee_25%,#fff_0_50%,#eee_0_75%,#fff_0)] bg-[length:12px_12px]">
                <img src={layer.artwork.previewUrl} alt="Prévia da arte enviada" className="size-full object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink" title={layer.artwork.name}>
                  {layer.artwork.name}
                </p>
                <p className="text-xs text-ink-soft">
                  {layer.artwork.width} × {layer.artwork.height} px
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button className={btn} onClick={p.onPickFile} disabled={p.busy}>
                Substituir
              </button>
              <button className={`${btn} hover:!border-coral hover:text-coral-dark`} onClick={p.onRemove}>
                Remover arte
              </button>
            </div>
            <SampleThumbs onSample={p.onSample} />
          </div>
        )}
        {p.error && (
          <p role="alert" className="mt-4 rounded-xl border border-coral/30 bg-coral/10 px-3 py-2.5 text-sm font-medium text-coral-dark">
            {p.error}
          </p>
        )}
      </Section>

      <Section n={2} title="Ajustes">
        {!layer && <p className="mb-4 rounded-xl bg-paper px-3 py-2 text-xs text-ink-soft">Envie uma arte para liberar os controles.</p>}
        <div className="space-y-4">
          <Slider
            label="Tamanho"
            value={Math.round((t?.scale ?? 1) * 100)}
            min={5}
            max={MAX_SCALE * 60}
            unit="%"
            disabled={!layer}
            onChange={(v) => p.onTransform({ scale: v / 100 })}
          />
          <Slider label="Rotação" value={t?.rotation ?? 0} min={-180} max={180} unit="°" disabled={!layer} onChange={(v) => p.onTransform({ rotation: v })} />
          <div className="grid grid-cols-2 gap-4">
            <Slider
              label="Horizontal"
              value={((t?.x ?? area.width / 2) / area.width) * 100}
              min={0}
              max={100}
              unit="%"
              disabled={!layer}
              onChange={(v) => p.onTransform({ x: (v / 100) * area.width })}
            />
            <Slider
              label="Vertical"
              value={((t?.y ?? area.height / 2) / area.height) * 100}
              min={0}
              max={100}
              unit="%"
              disabled={!layer}
              onChange={(v) => p.onTransform({ y: (v / 100) * area.height })}
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button className={btn} disabled={!layer} onClick={() => p.onTransform({ x: area.width / 2, y: area.height / 2 })}>
              Centralizar
            </button>
            <button className={btn} disabled={!layer} onClick={() => p.onTransform({ rotation: (t?.rotation ?? 0) + 90 })}>
              Girar 90°
            </button>
            <button className={btn} disabled={!layer} onClick={p.onReset}>
              Redefinir
            </button>
          </div>
          <p className="text-xs leading-relaxed text-ink-soft">
            Dica: arraste a arte, use as alças para redimensionar e girar, ou a roda do mouse / gesto de pinça para o zoom.
          </p>
        </div>
      </Section>

      <Section n={3} title="Resultado">
        <button
          onClick={p.onDownload}
          disabled={!p.anyArt || p.downloading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-coral px-5 py-3.5 font-bold text-white shadow-lg shadow-coral/30 transition hover:-translate-y-0.5 hover:bg-coral-dark disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-y-0"
        >
          {p.downloading ? (
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 4v12M7 11l5 5 5-5M5 20h14" />
            </svg>
          )}
          Baixar imagem (PNG)
        </button>
        <p className="mt-3 text-xs text-ink-soft">
          {p.anyArt ? 'Gera uma imagem em alta resolução da simulação, sem as guias do editor.' : 'Aplique uma arte para poder baixar o resultado.'}
        </p>
      </Section>
    </div>
  )
}
