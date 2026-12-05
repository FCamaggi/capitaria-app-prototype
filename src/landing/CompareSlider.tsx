import { useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'

type CompareSliderProps = {
  image: string
  alt: string
}

const HIGHLIGHTS = [
  'Tamaño calculado por ti',
  'Margen antes de confirmar',
  'Pérdida máxima en pesos',
] as const

const TICKET_FIELDS = [
  { label: 'Volumen', value: '0,11 lotes', isLot: true },
  { label: 'Precio', value: '948,75', isLot: false },
  { label: 'S/L', value: '944,75', isLot: false },
  { label: 'T/P', value: '—', isLot: false },
] as const

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, value))
}

/**
 * Before/after comparison slider adapted from reveal2 (https://21st.dev/@ziegfiroyt/components/reveal2).
 * Compares a generic lot-based order ticket against Brújula's peso-based order screen.
 */
export default function CompareSlider({ image, alt }: CompareSliderProps) {
  const [position, setPosition] = useState(50)
  const sliderRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)

  const updateFromClientX = (clientX: number) => {
    const el = sliderRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0) return
    const pct = ((clientX - rect.left) / rect.width) * 100
    setPosition(clampPercent(pct))
  }

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    draggingRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromClientX(e.clientX)
    handleRef.current?.focus({ preventScroll: true })
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    updateFromClientX(e.clientX)
  }

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null
    if (e.key === 'ArrowLeft') {
      next = clampPercent(Math.round(position) - 5)
    } else if (e.key === 'ArrowRight') {
      next = clampPercent(Math.round(position) + 5)
    } else if (e.key === 'Home') {
      next = 0
    } else if (e.key === 'End') {
      next = 100
    }

    if (next !== null) {
      e.preventDefault()
      setPosition(next)
    }
  }

  return (
    <div className="compare-block">
      <div className="compare-labels" aria-hidden="true">
        <span className="compare-label-before">Antes: en lotes</span>
        <span className="compare-label-after">Brújula: en pesos</span>
      </div>

      <div
        ref={sliderRef}
        className="compare-slider"
        style={{ '--compare-pos': `${position}%` } as CSSProperties}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div className="phone-crop is-evidence compare-layer compare-layer-after">
          <img
            src={image}
            width={370}
            height={824}
            alt={alt}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </div>

        <div
          className="phone-crop is-evidence compare-layer compare-layer-before"
          aria-hidden="true"
        >
          <div className="compare-ticket">
            <div className="compare-ticket-head">
              <span className="compare-ticket-kicker">Orden por mercado</span>
              <span className="compare-ticket-symbol">USD/CLP</span>
            </div>

            <div className="compare-ticket-fields">
              {TICKET_FIELDS.map((field) => (
                <div
                  key={field.label}
                  className={field.isLot ? 'compare-ticket-field is-lot' : 'compare-ticket-field'}
                >
                  <span className="compare-ticket-key">{field.label}</span>
                  <span className="compare-ticket-val">{field.value}</span>
                </div>
              ))}
            </div>

            <div className="compare-ticket-cta">Comprar</div>
          </div>
        </div>

        <div className="compare-divider-track" aria-hidden="true">
          <div className="compare-divider" />
        </div>

        <div
          ref={handleRef}
          role="slider"
          tabIndex={0}
          className="compare-handle"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          aria-label="Comparar orden en lotes y orden en pesos"
          onKeyDown={handleKeyDown}
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <ul className="compare-highlights">
        {HIGHLIGHTS.map((item) => (
          <li key={item}>
            <svg
              className="compare-highlight-icon"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3.5 8.5 6.5 11.5 12.5 4.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
