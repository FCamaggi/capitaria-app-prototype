import { useState, type CSSProperties } from 'react'
import { INSTRUMENTS, quoteFromRisk } from '../shared/risk'
import { formatClp, formatNumber, parseClp } from '../shared/format'

const USD_CLP = INSTRUMENTS[0]
const REPO_URL = 'https://github.com/FCamaggi/capitaria-app-prototype'

export default function Hero() {
  const [riskClp, setRiskClp] = useState(20_000)
  const [amountInput, setAmountInput] = useState(formatClp(20_000))
  const [stopDistance, setStopDistance] = useState(4)
  const [showProtoHint, setShowProtoHint] = useState(false)

  const quote = quoteFromRisk(USD_CLP, riskClp, stopDistance, 'buy')

  const handleAmountChange = (raw: string) => {
    setAmountInput(raw)
    setRiskClp(parseClp(raw))
  }

  const handleAmountBlur = () => {
    setAmountInput(formatClp(riskClp))
  }

  return (
    <header className="hero">
      <div className="hero-left">
        <a href="#/app" className="hero-brand" aria-label="Brújula, abrir el prototipo">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <polygon points="10,1 16,10 10,10 4,10" fill="var(--accent)" />
            <polygon points="4,10 16,10 10,19" fill="var(--night-muted)" />
          </svg>
          <span>Brújula</span>
        </a>

        <div className="hero-copy">
          <h1 className="hero-headline lines">
            <span className="line">
              <span data-line style={{ '--i': 0 } as CSSProperties}>
                Arriesga en pesos,
              </span>
            </span>
            <span className="line">
              <span data-line style={{ '--i': 1 } as CSSProperties}>
                no en lotes.
              </span>
            </span>
          </h1>
          <p className="hero-sentence" data-rise style={{ '--i': 1 } as CSSProperties}>
            Una app para quien recién parte en CFDs: antes de confirmar una operación ves, en pesos, cuánto puedes perder.
          </p>
          <a href="#/app" className="btn-action" data-rise style={{ '--i': 2 } as CSSProperties}>
            Abrir el prototipo
          </a>
        </div>
      </div>

      <div className="hero-right">
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="hero-repo-link text-link"
        >
          Ver el repositorio
        </a>

        <section className="ticket-fragment" data-ui aria-label="Calculadora de riesgo USD/CLP">
          <div className="ticket-head">
            <h2 className="ticket-title">Comprar USD/CLP</h2>
            <p className="ticket-price">Precio $948,60 · simulado</p>
          </div>

          <div className="ticket-field">
            <label htmlFor="hero-risk-amount" className="ticket-label">
              ¿Cuánto estás dispuesto a perder?
            </label>
            <input
              id="hero-risk-amount"
              type="text"
              inputMode="numeric"
              className="ticket-amount-input"
              value={amountInput}
              onChange={(e) => handleAmountChange(e.target.value)}
              onBlur={handleAmountBlur}
            />
          </div>

          <div className="ticket-field">
            <label htmlFor="hero-stop-range" className="ticket-label">
              <span>Distancia del stop loss</span>
              <strong>${formatNumber(stopDistance, 2)} por dólar</strong>
            </label>
            <input
              id="hero-stop-range"
              type="range"
              min={1}
              max={12}
              step={0.5}
              value={stopDistance}
              onChange={(e) => setStopDistance(Number(e.target.value))}
              className="ticket-range"
            />
          </div>

          <div className="ticket-rows">
            <div className="ticket-row">
              <span>Tamaño</span>
              <strong>
                {formatNumber(quote.lots, 2)} lotes ({formatNumber(quote.units)} dólares)
              </strong>
            </div>
            <div className="ticket-row">
              <span>Margen que queda reservado</span>
              <strong>{formatClp(quote.margin)}</strong>
            </div>
            <div className="ticket-row">
              <span>Costo del spread</span>
              <strong>{formatClp(quote.spreadCost)}</strong>
            </div>
            <div className="ticket-row is-emph">
              <span>Pérdida máxima si toca el stop</span>
              <strong>{formatClp(quote.maxLoss)}</strong>
            </div>
          </div>

          {quote.belowMinimum && (
            <p className="ticket-warn" role="status">
              Ese monto no alcanza para el lote mínimo (0,01)
            </p>
          )}

          <button
            type="button"
            className="ticket-confirm"
            aria-disabled="true"
            onClick={() => setShowProtoHint(true)}
          >
            Confirmar compra
          </button>

          {showProtoHint && (
            <p className="ticket-proto-note" role="status">
              Es un prototipo: la orden real vive en <a href="#/app">#/app</a>
            </p>
          )}
        </section>
      </div>
    </header>
  )
}
