// Lots vs pesos: the app's core idea side by side (layout adapted from 21st.dev comparison-03).
import { useState, type CSSProperties } from 'react'
import { Check, X } from 'lucide-react'
import './versus.css'

const LOTS = ['Compras 0,11 lotes', 'El margen aparece después', 'La pérdida la calculas tú', 'El stop es un precio']
const PESOS = ['Pones tu límite: $20.000', 'Ves el margen antes de confirmar', 'Tu tope en pesos, en grande', 'Mueves el stop arrastrando']

export default function Versus() {
  const [side, setSide] = useState<'lots' | 'pesos'>('pesos')
  return (
    <section className="versus landing-wrap" aria-labelledby="versus-title">
      <div className="versus-head" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <h2 id="versus-title" className="versus-title">La misma orden, dicha de dos formas.</h2>
        <div className="versus-switch" role="group" aria-label="Comparar">
          <button type="button" aria-pressed={side === 'lots'} onClick={() => setSide('lots')}>Con lotes</button>
          <button type="button" aria-pressed={side === 'pesos'} onClick={() => setSide('pesos')}>Con Brújula</button>
        </div>
      </div>
      <div className="versus-grid" data-side={side} data-reveal style={{ '--stagger': 1 } as CSSProperties}>
        <div className="versus-col is-lots">
          <p className="versus-label">
            <X size={16} aria-hidden="true" /> Con lotes
          </p>
          <ul>
            {LOTS.map((t) => (
              <li key={t}>
                <span className="versus-mark" aria-hidden="true">—</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="versus-col is-pesos">
          <p className="versus-label">
            <Check size={16} aria-hidden="true" /> Con Brújula
          </p>
          <ul>
            {PESOS.map((t) => (
              <li key={t}>
                <Check size={16} className="versus-mark" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="versus-strip" data-reveal style={{ '--stagger': 2 } as CSSProperties}>
        <strong>520 reseñas de MT5</strong> piden lo mismo: saber cuánta plata está en juego antes de confirmar.
      </p>
    </section>
  )
}
