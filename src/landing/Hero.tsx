import { useState, type CSSProperties } from 'react'
import { INSTRUMENTS, quoteFromRisk } from '../shared/risk'
import { formatClp, formatNumber, parseClp } from '../shared/format'
import { Chevron, Lockup } from '../shared/brand'

const USD_CLP = INSTRUMENTS[0]
const REPO_URL = 'https://github.com/FCamaggi/capitaria-app-prototype'

// The four promises of the product; each one jumps to the part of the page that proves it.
const PILLARS = [
  { href: '#riesgo', title: 'Tu riesgo en pesos.', text: 'Antes de confirmar, no en lotes.' },
  { href: '#copiloto', title: 'Un copiloto con IA.', text: 'Responde con los números de tu cuenta.' },
  { href: '#cuidados', title: 'Avisos a tiempo.', text: 'Antes del margin call, con salidas claras.' },
  { href: '#recorrido', title: 'Tu plata a la vista.', text: 'Depósitos y retiros por etapas.' },
] as const

export default function Hero() {
  const [riskClp, setRiskClp] = useState(20_000)
  const [amountInput, setAmountInput] = useState(formatClp(20_000))
  const [stopDistance, setStopDistance] = useState(4)

  const quote = quoteFromRisk(USD_CLP, riskClp, stopDistance, 'buy')
  const tradeHref = `#/app?screen=trade&risk=${Math.max(0, Math.round(riskClp))}&stop=${stopDistance}`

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
          <Lockup />
        </a>

        <div className="hero-copy">
          <h1 className="hero-headline lines">
            <span className="line">
              <span data-line style={{ '--i': 0 } as CSSProperties}>
                Opera sabiendo
              </span>
            </span>
            <span className="line">
              <span data-line style={{ '--i': 1 } as CSSProperties}>
                dónde estás.
              </span>
            </span>
          </h1>
          <p className="hero-sentence" data-rise style={{ '--i': 1 } as CSSProperties}>
            Brújula te orienta en cada paso de tu cuenta de CFDs, desde la primera práctica hasta el retiro de tu plata.
          </p>
          <ul className="hero-pillars" data-rise style={{ '--i': 2 } as CSSProperties}>
            {PILLARS.map((p) => (
              <li key={p.href}>
                <a href={p.href} className="hero-pillar">
                  <Chevron height={14} className="cta-chevron" />
                  <span>
                    <strong>{p.title}</strong> {p.text}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <a href="#/app" className="btn-action" data-rise style={{ '--i': 3 } as CSSProperties}>
            Abrir el prototipo
            <Chevron height={13} className="cta-chevron" />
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

        <p className="hero-try" id="riesgo">
          Pruébalo: escribe cuánto arriesgarías y mira tu pérdida máxima en pesos.
        </p>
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

          <a
            href={tradeHref}
            className="ticket-confirm"
          >
            Confirmar compra
            <Chevron height={13} className="cta-chevron" />
          </a>
        </section>
      </div>
    </header>
  )
}
