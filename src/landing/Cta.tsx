import { useState, type CSSProperties, type FormEvent } from 'react'
import { Chevron } from '../shared/brand'

type CountryCode = 'cl' | 'mx' | 'pe' | 'uy'

const COUNTRIES: ReadonlyArray<{ code: CountryCode; label: string }> = [
  { code: 'cl', label: 'Chile' },
  { code: 'mx', label: 'México' },
  { code: 'pe', label: 'Perú' },
  { code: 'uy', label: 'Uruguay' },
]

export default function Cta() {
  const [name, setName] = useState('Camila')
  const [country, setCountry] = useState<CountryCode>('cl')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const cleanName = name.trim() || 'Camila'
    window.location.hash = `#/app?name=${encodeURIComponent(cleanName)}&country=${country}&screen=home`
  }

  return (
    <section className="cta-section landing-wrap" aria-labelledby="cta-heading">
      <div className="cta-left" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <h2 id="cta-heading" className="cta-headline">
          <span>Parte</span>
          <span>practicando.</span>
        </h2>
        <p className="cta-sentence">
          El botón abre el prototipo con una cuenta de práctica de $500.000 simulados. No te pide datos reales.
        </p>
      </div>

      <div className="cta-right" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
        <form className="cta-dialog" data-ui onSubmit={handleSubmit}>
          <h3 className="cta-dialog-title">Crea tu cuenta de práctica</h3>

          <div className="cta-field">
            <label htmlFor="cta-name">¿Cómo te llamamos?</label>
            <input
              id="cta-name"
              type="text"
              className="cta-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="given-name"
            />
          </div>

          <div className="cta-field">
            <label id="cta-country-label">País</label>
            <div className="cta-segment" role="group" aria-labelledby="cta-country-label">
              {COUNTRIES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  className={country === item.code ? 'is-active' : ''}
                  onClick={() => setCountry(item.code)}
                  aria-pressed={country === item.code}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="cta-submit">
            Empezar a practicar
            <Chevron height={13} className="cta-chevron" />
          </button>
        </form>
      </div>
    </section>
  )
}
