import { useState, type CSSProperties } from 'react'

type CountryKey = 'Chile' | 'México' | 'Perú' | 'Uruguay'

const REGULATORS: Record<CountryKey, { entity: string; regulator: string; execution: string }> = {
  Chile: {
    entity: 'Entidad local (dato de ejemplo)',
    regulator: 'CMF · autorización en trámite (a confirmar)',
    execution: 'Se informa si la empresa es tu contraparte',
  },
  México: {
    entity: 'Entidad local México (dato de ejemplo)',
    regulator: 'CNBV (a confirmar)',
    execution: 'Se informa si la empresa es tu contraparte',
  },
  Perú: {
    entity: 'Entidad local Perú (dato de ejemplo)',
    regulator: 'SMV (a confirmar)',
    execution: 'Se informa si la empresa es tu contraparte',
  },
  Uruguay: {
    entity: 'Entidad local Uruguay (dato de ejemplo)',
    regulator: 'BCU (a confirmar)',
    execution: 'Se informa si la empresa es tu contraparte',
  },
}

const COUNTRIES: CountryKey[] = ['Chile', 'México', 'Perú', 'Uruguay']

export default function Features() {
  const [marginAction, setMarginAction] = useState<'half' | 'stop' | null>(null)
  const [country, setCountry] = useState<CountryKey>('Chile')
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    setCopied(true)
    if (navigator.clipboard) {
      navigator.clipboard.writeText('0012-3456-78').catch(() => {})
    }
    window.setTimeout(() => setCopied(false), 2000)
  }

  const reg = REGULATORS[country]

  return (
    <section className="features-section landing-wrap" aria-labelledby="features-heading">
      <h2 id="features-heading" className="features-heading" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        Lo que cuida al cliente
      </h2>

      <div className="features-grid">
        {/* 1. Text top, fragment bottom */}
        <article className="feature-cell" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
          <div className="feature-text">
            <h3 className="feature-title">Alerta antes del margin call</h3>
            <p className="feature-desc">
              Cuando tu cuenta se acerca al límite, te avisamos con dos salidas claras.
            </p>
          </div>
          <div className="feature-ui-dock">
            <div className="feature-ui-card" data-ui>
              <p className="ui-card-title">Tu nivel de margen bajó a 130%</p>
              <div className="ui-btn-row">
                <button
                  type="button"
                  className={`ui-chip-btn ${marginAction === 'half' ? 'is-selected' : ''}`}
                  onClick={() => setMarginAction('half')}
                >
                  Cerrar la mitad
                </button>
                <button
                  type="button"
                  className={`ui-chip-btn ${marginAction === 'stop' ? 'is-selected' : ''}`}
                  onClick={() => setMarginAction('stop')}
                >
                  Revisar mi stop loss
                </button>
              </div>
              {marginAction && (
                <p className="ui-note" role="status">
                  {marginAction === 'half'
                    ? 'Simulado: al cerrar la mitad, tu nivel de margen sube a 260%.'
                    : 'Simulado: ves cuánto pierdes si el precio toca tu stop.'}
                </p>
              )}
            </div>
          </div>
        </article>

        {/* 2. Reversed: fragment top, text bottom */}
        <article className="feature-cell is-reversed" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
          <div className="feature-text">
            <h3 className="feature-title">Un diario sin sermones</h3>
            <p className="feature-desc">
              Cada semana ves tus hábitos con números, sin juicios.
            </p>
          </div>
          <div className="feature-ui-dock">
            <div className="feature-ui-card" data-ui>
              <p className="ui-card-title">Esta semana</p>
              <div className="ui-kv-list">
                <div className="ui-kv-row">
                  <span>Tiempo promedio en pérdida</span>
                  <strong>3 h 24 min</strong>
                </div>
                <div className="ui-kv-row">
                  <span>Tiempo promedio en ganancia</span>
                  <strong>41 min</strong>
                </div>
                <div className="ui-kv-row">
                  <span>Spread pagado</span>
                  <strong>$4.320</strong>
                </div>
              </div>
              <p className="ui-note">Aguantas las pérdidas 5 veces más que las ganancias.</p>
            </div>
          </div>
        </article>

        {/* 3. Text top, fragment bottom */}
        <article className="feature-cell" data-reveal style={{ '--stagger': 2 } as CSSProperties}>
          <div className="feature-text">
            <h3 className="feature-title">¿Con quién estoy operando?</h3>
            <p className="feature-desc">
              La entidad, su regulador y cómo se ejecuta tu orden, según tu país.
            </p>
          </div>
          <div className="feature-ui-dock">
            <div className="feature-ui-card" data-ui>
              <div className="ui-btn-row" role="tablist" aria-label="País">
                {COUNTRIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={country === c}
                    className={`ui-chip-btn ${country === c ? 'is-selected' : ''}`}
                    onClick={() => setCountry(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="ui-kv-list">
                <div className="ui-kv-row">
                  <span>Entidad que te atiende</span>
                  <strong>{reg.entity}</strong>
                </div>
                <div className="ui-kv-row">
                  <span>Regulador</span>
                  <strong>{reg.regulator}</strong>
                </div>
                <div className="ui-kv-row">
                  <span>Cómo se ejecuta tu orden</span>
                  <strong>{reg.execution}</strong>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* 4. Reversed: fragment top, text bottom */}
        <article className="feature-cell is-reversed" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
          <div className="feature-text">
            <h3 className="feature-title">Tu retiro, hora a hora</h3>
            <p className="feature-desc">
              Sabes en qué etapa va tu plata y cuándo llega.
            </p>
          </div>
          <div className="feature-ui-dock">
            <div className="feature-ui-card" data-ui>
              <div className="ui-kv-list">
                <div className="ui-kv-row">
                  <span>Solicitado</span>
                  <strong>10:02</strong>
                </div>
                <div className="ui-kv-row">
                  <span>Aprobado</span>
                  <strong>10:41</strong>
                </div>
                <div className="ui-kv-row">
                  <span>Enviado a tu banco</span>
                  <strong>11:15</strong>
                </div>
                <div className="ui-kv-row">
                  <span>Llega aprox.</span>
                  <strong>13:00</strong>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* 5. Text top, fragment bottom */}
        <article className="feature-cell" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
          <div className="feature-text">
            <h3 className="feature-title">Del copiloto a una persona</h3>
            <p className="feature-desc">
              Si hace falta, tu ejecutiva recibe el contexto y no te hace repetir nada.
            </p>
          </div>
          <div className="feature-ui-dock">
            <div className="feature-ui-card" data-ui>
              <p className="ui-card-title">Resumen para Daniela, tu ejecutiva</p>
              <ul className="ui-bullets">
                <li>Preguntó dos veces por margen libre</li>
                <li>1 operación abierta en USD/CLP</li>
                <li>Riesgo: 4% del saldo</li>
              </ul>
            </div>
          </div>
        </article>

        {/* 6. Reversed: fragment top, text bottom */}
        <article className="feature-cell is-reversed" data-reveal style={{ '--stagger': 2 } as CSSProperties}>
          <div className="feature-text">
            <h3 className="feature-title">Depositar sin enviar comprobantes</h3>
            <p className="feature-desc">
              Cada cliente tiene su propia cuenta para transferir y la plata se asocia sola.
            </p>
          </div>
          <div className="feature-ui-dock">
            <div className="feature-ui-card" data-ui>
              <p className="ui-card-title">Tu cuenta para transferir</p>
              <p className="feature-desc" style={{ color: 'var(--night-muted)' }}>
                Banco de ejemplo · Cuenta corriente 0012-3456-78 · A nombre de Camila Rojas
              </p>
              <div>
                <button type="button" className="ui-chip-btn" onClick={handleCopy}>
                  {copied ? 'Copiado' : 'Copiar'}
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
