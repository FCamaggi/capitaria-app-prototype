import { useState, type CSSProperties } from 'react'
import { INSTRUMENTS, quoteFromRisk } from '../shared/risk'
import { formatClp, formatNumber } from '../shared/format'

const STAGE_NAMES = ['Practicar', 'Verificar', 'Depositar', 'Operar'] as const

const STAGE_CLAUSES = [
  'Primero practicas, sin papeles.',
  'Luego verificas, paso a paso.',
  'Ves dónde está tu plata.',
  'Y operas sabiendo cuánto arriesgas.',
] as const

const STAGE_QUOTE = quoteFromRisk(INSTRUMENTS[0], 20_000, 4, 'buy')

export default function HowItWorks() {
  const [stage, setStage] = useState(0)

  const progressPct = (stage / 3) * 100

  return (
    <section className="stages-section" aria-label="Cómo funciona">
      <div className="stages-left" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <h2 className="stages-clause">{STAGE_CLAUSES[stage]}</h2>
      </div>

      <div className="stages-right" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
        {stage === 0 && (
          <div className="stage-fragment" data-ui>
            <p className="stage-frag-title">Cuenta de práctica</p>
            <p className="stage-frag-big">$500.000</p>
            <p className="stage-frag-note">Saldo realista, no millones de fantasía</p>
            <div className="stage-frag-row">
              <span>Tu identidad: pendiente · puedes seguir practicando</span>
            </div>
          </div>
        )}

        {stage === 1 && (
          <div className="stage-fragment" data-ui>
            <p className="stage-frag-title">Paso 2 de 3 · Tu carnet</p>
            <div className="stage-progress-track" aria-hidden="true">
              <div className="stage-progress-fill" />
            </div>
            <div className="stage-scan-box">
              RUN 12.345.678-5 · Camila Rojas · vence 2031
            </div>
            <p className="stage-frag-note">
              Lo pedimos porque la ley obliga a conocer a cada cliente (KYC).
            </p>
          </div>
        )}

        {stage === 2 && (
          <div className="stage-fragment" data-ui>
            <p className="stage-frag-title">Seguimiento de depósito</p>
            <ul className="stage-steps">
              <li className="is-done">
                <span>Recibimos tu transferencia · 10:42</span>
                <span>Listo</span>
              </li>
              <li className="is-done">
                <span>La asociamos a tu cuenta · 10:58</span>
                <span>Listo</span>
              </li>
              <li className="is-current">
                <span>Disponible para operar</span>
                <span>en unos minutos</span>
              </li>
            </ul>
            <p className="stage-frag-note">
              Transferiste $300.000 desde tu banco a tu cuenta personal Brújula 0012-3456-78.
            </p>
          </div>
        )}

        {stage === 3 && (
          <div className="stage-fragment" data-ui>
            <p className="stage-frag-title">Resumen · Comprar USD/CLP</p>
            <div className="ui-kv-list">
              <div className="ui-kv-row">
                <span>Riesgo definido</span>
                <strong>$20.000</strong>
              </div>
              <div className="ui-kv-row">
                <span>Distancia del stop</span>
                <strong>$4,00 por dólar</strong>
              </div>
              <div className="ui-kv-row">
                <span>Tamaño</span>
                <strong>
                  {formatNumber(STAGE_QUOTE.lots, 2)} lotes ({formatNumber(STAGE_QUOTE.units)} dólares)
                </strong>
              </div>
              <div className="ui-kv-row">
                <span>Margen reservado</span>
                <strong>{formatClp(STAGE_QUOTE.margin)}</strong>
              </div>
              <div className="ui-kv-row">
                <span>Costo del spread</span>
                <strong>{formatClp(STAGE_QUOTE.spreadCost)}</strong>
              </div>
              <div className="ui-kv-row">
                <span>Pérdida máxima si toca el stop</span>
                <strong>{formatClp(STAGE_QUOTE.maxLoss)}</strong>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="stages-controls">
        <div className="stages-slider-wrap">
          <div className="stages-track" aria-hidden="true">
            <div className="stages-track-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <label htmlFor="stages-range" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
            Etapa del recorrido
          </label>
          <input
            id="stages-range"
            type="range"
            min={0}
            max={3}
            step={1}
            value={stage}
            onChange={(e) => setStage(Number(e.target.value))}
            className="stages-slider"
          />
        </div>
        <div className="stages-names">
          {STAGE_NAMES.map((name, idx) => (
            <button
              key={name}
              type="button"
              className={`stage-name-btn ${stage === idx ? 'is-active' : ''}`}
              onClick={() => setStage(idx)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
