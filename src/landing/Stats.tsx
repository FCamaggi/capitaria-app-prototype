// One sourced figure, large (layout adapted from 21st.dev stats-bold); the compass needle replaces the image block.
import type { CSSProperties } from 'react'
import { Chevron } from '../shared/brand'
import './stats.css'

export default function Stats() {
  return (
    <section className="stats landing-wrap" aria-labelledby="stats-figure">
      <div className="stats-top" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <p id="stats-figure" className="stats-figure">74–89%</p>
        <p className="stats-caption">
          de las cuentas minoristas de CFD en Europa pierde dinero, según ESMA. Por eso Brújula pone el riesgo en pesos antes de cada orden.
        </p>
        <div className="stats-dial" aria-hidden="true">
          <span className="stats-ring" />
          <Chevron height={120} className="stats-needle" />
        </div>
      </div>
      <dl className="stats-row" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
        <div>
          <dt>Reseñas de MT5 analizadas</dt>
          <dd>520</dd>
        </div>
        <div>
          <dt>Fuentes revisadas</dt>
          <dd>6</dd>
        </div>
        <div>
          <dt>Países del prototipo</dt>
          <dd>4</dd>
        </div>
      </dl>
    </section>
  )
}
