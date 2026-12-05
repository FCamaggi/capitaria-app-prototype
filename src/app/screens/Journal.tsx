// Stage 7: weekly habits journal, numbers without judgement (hypothesis P4).
import { motion } from 'motion/react'
import { useState } from 'react'
import { formatClp } from '../../shared/format'
import { Icon, Row, SimTag, TopBar } from '../ui'

const LOSS_MIN = 204 // 3 h 24 min
const GAIN_MIN = 41

export function Journal() {
  const [score, setScore] = useState<number | null>(null)
  const max = Math.max(LOSS_MIN, GAIN_MIN)
  return (
    <div className="screen">
      <TopBar title="Tu semana" action={<SimTag />} />
      <div className="screen-pad stack-lg">
        <div className="stack-sm">
          <h2 className="title">Del lunes 30 al viernes 4</h2>
          <p className="body-muted">7 operaciones · 4 con ganancia · 3 con pérdida</p>
        </div>

        <div className="stack-md">
          <h3 className="section-title">Cuánto tiempo mantienes cada operación</h3>
          <div className="hbar">
            <div className="hbar-head">
              <span>En pérdida</span>
              <span>3 h 24 min</span>
            </div>
            <div className="hbar-track">
              <motion.div className="hbar-fill is-loss" initial={{ scaleX: 0 }} animate={{ scaleX: LOSS_MIN / max }} transition={{ duration: 0.6, delay: 0.15, ease: [0.23, 1, 0.32, 1] }} />
            </div>
          </div>
          <div className="hbar">
            <div className="hbar-head">
              <span>En ganancia</span>
              <span>41 min</span>
            </div>
            <div className="hbar-track">
              <motion.div className="hbar-fill is-gain" initial={{ scaleX: 0 }} animate={{ scaleX: GAIN_MIN / max }} transition={{ duration: 0.6, delay: 0.15, ease: [0.23, 1, 0.32, 1] }} />
            </div>
          </div>
          <p className="note">
            Mantienes las pérdidas unas 5 veces más que las ganancias. Le pasa a casi todos: se llama efecto disposición. Un stop loss fijo lo
            corta.
          </p>
        </div>

        <div className="quote">
          <Row label="Resultado de la semana" value={formatClp(-6_840)} tone="loss" />
          <Row label="Spread pagado" value={formatClp(4_320)} />
          <Row label="Operaciones con stop loss" value="7 de 7" tone="gain" />
        </div>

        <div className="card stack-sm">
          <span className="card-title">
            <Icon name="sparkles" size={18} /> Un patrón para mirar
          </span>
          <p>El martes a las 14:20 duplicaste el tamaño justo después de una pérdida. No es bueno ni malo: solo para que lo veas.</p>
        </div>

        <div className="stack-sm">
          <h3 className="section-title">¿Te sirve este resumen?</h3>
          <div className="scale" role="radiogroup" aria-label="Del 1 (nada) al 7 (mucho)">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button key={n} role="radio" aria-checked={score === n} className={`scale-item${score === n ? ' is-on' : ''}`} onClick={() => setScore(n)}>
                {n}
              </button>
            ))}
          </div>
          <div className="scale-legend body-muted">
            <span>Nada</span>
            <span>Mucho</span>
          </div>
          {score !== null && <p className="note">Gracias, usaremos esto para ajustar tu próximo resumen.</p>}
        </div>
      </div>
    </div>
  )
}
