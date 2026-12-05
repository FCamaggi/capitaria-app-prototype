// Price chart with a draggable stop-loss line (hypothesis P1: risk visible before confirming).
// A simulated move bends the last points into a believable leg instead of a vertical cliff.
import { useMemo, useRef, type PointerEvent } from 'react'
import { formatNumber } from '../shared/format'
import { decimalsOf, priceSeries, TIMEFRAMES, type Instrument, type Side, type Timeframe } from '../shared/risk'

const W = 340
const H = 156
const PAD_R = 66
const PAD_Y = 12
const LEG = 10

interface Props {
  instrument: Instrument
  side: Side
  entry: number
  stopPrice: number
  /** Called with the new stop distance in price units. */
  onStopChange?: (distance: number) => void
  timeframe?: Timeframe
  /** Current live price; the last points bend toward it. */
  live?: number
  /** Smallest allowed stop distance, so an open position's stop never crosses the live price. */
  minDistance?: number
}

export function Chart({ instrument, side, entry, stopPrice, onStopChange, timeframe = '1D', live, minDistance = 0 }: Props) {
  const tf = TIMEFRAMES[timeframe]
  const base = useMemo(() => priceSeries(instrument, 64, tf.seed, tf.range), [instrument, tf.seed, tf.range])
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const decimals = decimalsOf(instrument)
  const minStop = Math.max(instrument.suggestedStop / 4, minDistance)
  const maxStop = instrument.suggestedStop * 3

  // Bend the tail toward the live price with an ease, so a drop reads as a market leg.
  const values = useMemo(() => {
    const last = base[base.length - 1]
    const delta = (live ?? last) - last
    return base.map((v, i) => {
      const t = (i - (base.length - LEG)) / (LEG - 1)
      if (t <= 0) return v
      const eased = t * t * (3 - 2 * t)
      return v + delta * eased
    })
  }, [base, live])

  const room = instrument.suggestedStop * 0.5
  const lo = Math.min(...values, stopPrice - (side === 'buy' ? room : 0)) - instrument.spread
  const hi = Math.max(...values, stopPrice + (side === 'sell' ? room : 0), entry) + instrument.spread * 3
  const y = (v: number) => PAD_Y + ((hi - v) / (hi - lo)) * (H - PAD_Y * 2)
  const x = (i: number) => (i / (values.length - 1)) * (W - PAD_R)
  const path = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const area = `${path} L${x(values.length - 1).toFixed(1)},${H} L0,${H} Z`
  const lastValue = values[values.length - 1]
  const rising = lastValue >= values[0]

  const priceFromY = (py: number) => hi - ((py - PAD_Y) / (H - PAD_Y * 2)) * (hi - lo)

  const updateFromPointer = (e: PointerEvent) => {
    const svg = svgRef.current
    if (!svg || !onStopChange) return
    const rect = svg.getBoundingClientRect()
    const py = ((e.clientY - rect.top) / rect.height) * H
    const price = priceFromY(py)
    const distance = side === 'buy' ? entry - price : price - entry
    const step = instrument.suggestedStop / 8
    const clamped = Math.min(maxStop, Math.max(minStop, Math.round(distance / step) * step))
    if (clamped === minStop && minDistance > 0) {
      onStopChange(Math.ceil(minStop * 100) / 100)
      return
    }
    onStopChange(Math.round(clamped * 100) / 100)
  }

  const yEntry = y(entry)
  const yStop = y(stopPrice)
  const zoneTop = Math.min(yEntry, yStop)
  const zoneH = Math.abs(yStop - yEntry)

  return (
    <svg
      ref={svgRef}
      className="chart"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Gráfico simulado de ${instrument.symbol} (${tf.label}). Entrada ${formatNumber(entry, decimals)}, stop loss ${formatNumber(stopPrice, decimals)}.`}
      onPointerMove={(e) => dragging.current && updateFromPointer(e)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onPointerLeave={() => (dragging.current = false)}
    >
      <defs>
        <linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={rising ? 'var(--gain)' : 'var(--loss)'} stopOpacity="0.16" />
          <stop offset="100%" stopColor={rising ? 'var(--gain)' : 'var(--loss)'} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#chart-fill)" />
      <rect x="0" y={zoneTop} width={W - PAD_R} height={zoneH} className="chart-risk" />
      <path d={path} className="chart-line" />
      <circle cx={x(values.length - 1)} cy={y(lastValue)} r="7" className="chart-pulse" />
      <circle cx={x(values.length - 1)} cy={y(lastValue)} r="3.5" className="chart-dot" />

      <line x1="0" x2={W - PAD_R} y1={yEntry} y2={yEntry} className="chart-entry" />
      <text x={W - PAD_R + 6} y={yEntry + 4} className="chart-tag">
        {formatNumber(entry, decimals)}
      </text>

      <g
        className={`chart-stop${onStopChange ? ' is-draggable' : ''}`}
        onPointerDown={(e) => {
          if (!onStopChange) return
          dragging.current = true
          ;(e.currentTarget.ownerSVGElement as SVGSVGElement).setPointerCapture?.(e.pointerId)
          updateFromPointer(e)
        }}
      >
        <rect x="0" y={yStop - 16} width={W} height="32" fill="transparent" />
        <line x1="0" x2={W - PAD_R} y1={yStop} y2={yStop} className="chart-stop-line" />
        <rect x={W - PAD_R + 2} y={yStop - 11} width={PAD_R - 4} height="22" rx="11" className="chart-stop-pill" />
        <text x={W - PAD_R / 2 + 1} y={yStop + 4} textAnchor="middle" className="chart-stop-text">
          {formatNumber(stopPrice, decimals)}
        </text>
        {onStopChange && (
          <g transform={`translate(${(W - PAD_R) / 2}, ${yStop})`} className="chart-grip">
            <rect x="-20" y="-9" width="40" height="18" rx="9" />
            <path d="M-7 -2.5h14M-7 2.5h14" />
          </g>
        )}
      </g>
    </svg>
  )
}
