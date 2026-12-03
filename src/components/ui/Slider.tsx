interface Props {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  disabled?: boolean
  onChange: (v: number) => void
  format?: (v: number) => string
}

export default function Slider({ label, value, min, max, step = 1, unit = '', disabled, onChange, format }: Props) {
  const pct = ((value - min) / (max - min)) * 100
  const id = `sl-${label.replace(/\W/g, '')}`
  return (
    <div className={disabled ? 'opacity-45' : ''}>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <label htmlFor={id} className="font-semibold text-ink">
          {label}
        </label>
        <span className="rounded-md bg-paper-2 px-2 py-0.5 font-mono text-xs font-semibold text-ink-soft">
          {format ? format(value) : Math.round(value)}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        className="slider"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        style={{ ['--pct' as string]: `${pct}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}
