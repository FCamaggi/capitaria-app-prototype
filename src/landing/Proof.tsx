import type { CSSProperties } from 'react'

const SOURCES = ['520 reseñas de MT5', 'ESMA', 'CMF', 'Plus500', 'eToro', 'XTB']

export default function Proof() {
  return (
    <section className="proof-section landing-wrap" aria-label="Fuentes del diseño">
      <div className="proof-row" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <p className="proof-lead">Diseñado a partir de</p>
        <ul className="proof-names">
          {SOURCES.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>

      <div className="world-band">
        <figure className="world-band-figure" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
          <img
            src="./landing/mediterranean-chart-fourteenth-century2.jpg"
            width={1920}
            height={1403}
            alt="Carta náutica portulana del siglo XIV con líneas de rumbo"
            className="world-drift"
            loading="lazy"
            decoding="async"
          />
          <figcaption>Carta portulana · trazar rumbos y límites antes de zarpar</figcaption>
        </figure>
        <figure className="world-band-figure" data-reveal style={{ '--stagger': 2 } as CSSProperties}>
          <img
            src="./landing/lascar-santiago-s-skyline-from-the-cerro.jpg"
            width={1920}
            height={1275}
            alt="Vista de Santiago de Chile desde el Cerro Santa Lucía"
            loading="lazy"
            decoding="async"
          />
          <figcaption>Santiago de Chile · donde parte el prototipo</figcaption>
        </figure>
      </div>
    </section>
  )
}
