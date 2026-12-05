import { useState, type CSSProperties } from 'react'

interface CopilotResponse {
  text: string
  showHandoff: boolean
}

const EXAMPLES = [
  '¿compro dólares hoy?',
  '¿por qué me cerraron la operación?',
  '¿cuándo llega mi depósito?',
]

function normalizeQuery(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function answerForQuery(raw: string): CopilotResponse {
  const q = normalizeQuery(raw)
  if (q.includes('margen')) {
    return {
      text: 'El margen es la parte de tu saldo que queda reservada mientras tu operación sigue abierta. Hoy tienes $218.178 reservados de tus $500.000 de práctica: te quedan $281.822 libres.',
      showHandoff: false,
    }
  }
  if (q.includes('compro') || q.includes('comprar') || q.includes('conviene')) {
    return {
      text: 'No puedo decirte qué comprar ni cuándo: eso sería asesoría de inversión. Sí puedo mostrarte cuánto arriesgas con cada monto antes de que confirmes.',
      showHandoff: true,
    }
  }
  if (q.includes('cerraron') || q.includes('cerro') || q.includes('stop')) {
    return {
      text: 'Tu operación se cerró porque el precio tocó tu stop loss en $944,75. Perdiste $19.780, menos de los $20.000 que habías definido como máximo.',
      showHandoff: false,
    }
  }
  if (q.includes('deposito') || q.includes('plata') || q.includes('transferencia')) {
    return {
      text: 'Recibimos tu transferencia a las 10:42 y la estamos asociando a tu cuenta. Normalmente toma menos de 30 minutos. No necesitas enviar comprobante.',
      showHandoff: false,
    }
  }
  return {
    text: 'Esa no la sé responder bien todavía. Te paso con tu ejecutiva con un resumen de esta conversación, para que no tengas que repetir nada.',
    showHandoff: true,
  }
}

export default function Showcase() {
  const [question, setQuestion] = useState('¿qué es el margen?')
  const [handoffClicked, setHandoffClicked] = useState(false)

  const response = answerForQuery(question)

  const handleQuestionChange = (next: string) => {
    setQuestion(next)
    setHandoffClicked(false)
  }

  return (
    <section className="showcase landing-wrap" aria-label="Copiloto financiero">
      <div className="showcase-input-wrap" data-ui data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <label htmlFor="copilot-headline-input" className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
          Pregúntale al copiloto
        </label>
        <input
          id="copilot-headline-input"
          type="text"
          className="showcase-input"
          value={question}
          onChange={(e) => handleQuestionChange(e.target.value)}
          spellCheck={false}
          autoComplete="off"
        />
      </div>

      <div className="showcase-grid">
        <div className="showcase-main" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
          <div className="copilot-bubble" data-ui>
            <span className="copilot-meta">Copiloto · usa los datos de tu cuenta de práctica</span>
            <p className="copilot-reply">{response.text}</p>
            {response.showHandoff && (
              <>
                <button
                  type="button"
                  className="copilot-handoff"
                  onClick={() => setHandoffClicked(true)}
                >
                  Hablar con mi ejecutiva
                </button>
                {handoffClicked && (
                  <p className="copilot-handoff-note" role="status">
                    En el prototipo (<a href="#/app" className="text-link">#/app</a>) se abre la conversación con Daniela con este resumen.
                  </p>
                )}
              </>
            )}
          </div>

          <div className="showcase-examples">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                className="showcase-example-btn"
                onClick={() => handleQuestionChange(ex)}
              >
                {ex}
              </button>
            ))}
          </div>

          <p className="showcase-statement">
            El copiloto explica con tus propios números y nunca te dice qué comprar.
          </p>
        </div>

        <aside className="showcase-world" data-reveal style={{ '--stagger': 2 } as CSSProperties} aria-label="Referencias del mundo de Brújula">
          <figure className="world-plate">
            <img
              src="./landing/antique-gold-compass-unsplash.jpg"
              width={1920}
              height={1267}
              alt="Brújula dorada antigua sobre tela azul y blanca"
              loading="lazy"
              decoding="async"
            />
            <figcaption>Brújula de bolsillo · orientar antes de entrar</figcaption>
          </figure>
          <figure className="world-plate">
            <img
              src="./landing/20-mil-pesos.jpg"
              width={1920}
              height={1280}
              alt="Billete chileno de veinte mil pesos"
              loading="lazy"
              decoding="async"
            />
            <figcaption>Veinte mil pesos · riesgo definido en moneda local</figcaption>
          </figure>
        </aside>
      </div>
    </section>
  )
}
