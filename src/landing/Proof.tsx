import type { CSSProperties } from 'react'
import CompareSlider from './CompareSlider'
import './proof-compare.css'

const SOURCES = ['520 reseñas de MT5', 'ESMA', 'CMF', 'Plus500', 'eToro', 'XTB']

const EVIDENCE_CARDS = [
  {
    finding: '520 reseñas de MT5 en Google Play: la orden se expresa en lotes y no muestra cuánta plata arriesgas',
    fix: 'Orden en pesos con pérdida máxima antes de confirmar',
    image: './landing/shot-trade.png',
    alt: 'Pantalla de orden en Brújula mostrando riesgo en pesos y pérdida máxima',
  },
  {
    finding: 'Para depositar por transferencia hay que enviar el comprobante',
    fix: 'Cuenta propia para transferir, sin comprobante',
    image: './landing/shot-deposit.png',
    alt: 'Depósito en Brújula: cada etapa de la transferencia con su hora, sin enviar comprobante',
  },
  {
    finding: 'Entre 74% y 89% de las cuentas minoristas de CFD en Europa pierde dinero (ESMA)',
    fix: 'Alerta de margen y diario semanal',
    image: './landing/shot-alert.png',
    alt: 'Alerta de margen en Brújula con opciones para cerrar la mitad o revisar el stop loss',
  },
] as const

export default function Proof() {
  return (
    <section className="proof-section landing-wrap" aria-label="Evidencia y fuentes del diseño">
      <div className="proof-row" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <p className="proof-lead">Diseñado a partir de</p>
        {/* Marquee adapted from Magic UI (https://magicui.design/docs/components/marquee):
            two copies of the list scroll as one strip; the copy is hidden from assistive tech. */}
        <div className="proof-marquee">
          <ul className="proof-names">
            {SOURCES.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <ul className="proof-names" aria-hidden="true">
            {SOURCES.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="evidence-grid">
        {EVIDENCE_CARDS.map((card, idx) => (
          <article
            key={card.fix}
            className="evidence-card"
            data-reveal
            style={{ '--stagger': idx } as CSSProperties}
          >
            <div className="evidence-copy">
              <p className="evidence-finding">{card.finding}</p>
              <h3 className="evidence-fix">{card.fix}</h3>
            </div>
            {idx === 0 ? (
              <CompareSlider image={card.image} alt={card.alt} />
            ) : (
              <div className="evidence-shot-wrap">
                <div className="phone-crop is-evidence">
                  <img
                    src={card.image}
                    width={370}
                    height={824}
                    alt={card.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
