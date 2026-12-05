// Price chart with a draggable stop-loss line (hypothesis P1: risk visible before confirming).
import { useMemo, useRef, type PointerEvent } from 'react'
import { formatNumber } from '../shared/format'
import { priceSeries, type Instrument, type Side } from '../shared/risk'

const W = 340
const H = 190
const PAD_R = 62
const PAD_Y = 14

interface Props {
  instrument: Instrument
  side: Side
  entry: number
  stopPrice: number
  /** Called with the new stop distance in CLP per unit. */
  onStopChange?: (distance: number) => void
  minStop?: number
  maxStop?: number
  live?: number
}

export function Chart({ instrument, side, entry, stopPrice, onStopChange, minStop = 1, maxStop = 12, live }: Props) {
  const series = useMemo(() => priceSeries(instrument, 64), [instrument])
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)

  const last = live ?? series[series.length - 1]
  const values = [...series, last]
  // Keep the stop and some room past it on screen without reserving space for the farthest possible stop.
  const room = instrument.suggestedStop * 0.6
  const lo = Math.min(...values, stopPrice - (side === 'buy' ? room : 0)) - instrument.spread
  const hi = Math.max(...values, stopPrice + (side === 'sell' ? room : 0), entry) + instrument.spread * 3
  const y = (v: number) => PAD_Y + ((hi - v) / (hi - lo)) * (H - PAD_Y * 2)
  const x = (i: number) => (i / (values.length - 1)) * (W - PAD_R)
  const path = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')

  const priceFromY = (py: number) => hi - ((py - PAD_Y) / (H - PAD_Y * 2)) * (hi - lo)

  const updateFromPointer = (e: PointerEvent) => {
    const svg = svgRef.current
    if (!svg || !onStopChange) return
    const rect = svg.getBoundingClientRect()
    const py = ((e.clientY - rect.top) / rect.height) * H
    const price = priceFromY(py)
    const distance = side === 'buy' ? entry - price : price - entry
    const clamped = Math.min(maxStop, Math.max(minStop, Math.round(distance * 2) / 2))
    onStopChange(clamped)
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
      aria-label={`Gráfico simulado de ${instrument.symbol}. Entrada ${formatNumber(entry, 2)}, stop loss ${formatNumber(stopPrice, 2)}.`}
      onPointerMove={(e) => dragging.current && updateFromPointer(e)}
      onPointerUp={() => (dragging.current = false)}
      onPointerLeave={() => (dragging.current = false)}
    >
      <rect x="0" y={zoneTop} width={W - PAD_R} height={zoneH} className="chart-risk" />
      <path d={path} className="chart-line" />
      <circle cx={x(values.length - 1)} cy={y(last)} r="3.5" className="chart-dot" />

      <line x1="0" x2={W - PAD_R} y1={yEntry} y2={yEntry} className="chart-entry" />
      <text x={W - PAD_R + 6} y={yEntry + 4} className="chart-tag">
        {formatNumber(entry, 2)}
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
        <rect x="0" y={yStop - 14} width={W} height="28" fill="transparent" />
        <line x1="0" x2={W - PAD_R} y1={yStop} y2={yStop} className="chart-stop-line" />
        <rect x={W - PAD_R + 2} y={yStop - 11} width={PAD_R - 4} height="22" rx="6" className="chart-stop-pill" />
        <text x={W - PAD_R / 2} y={yStop + 4} textAnchor="middle" className="chart-stop-text">
          SL {formatNumber(stopPrice, 1)}
        </text>
        {onStopChange && (
          <g transform={`translate(${(W - PAD_R) / 2}, ${yStop})`} className="chart-grip">
            <rect x="-18" y="-8" width="36" height="16" rx="8" />
            <path d="M-6 -2h12M-6 2h12" />
          </g>
        )}
      </g>
    </svg>
  )
}
