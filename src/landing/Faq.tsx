// Questions a beginner asks before trying (layout adapted from 21st.dev faq-1), as native disclosures.
import type { CSSProperties } from 'react'
import './faq.css'

const FAQ = [
  {
    q: '¿Qué es un CFD?',
    a: 'Un contrato por diferencia: ganas o pierdes según cómo se mueve el precio de un activo, sin comprarlo. Usa apalancamiento, así que con poco margen mueves montos grandes, para bien y para mal.',
  },
  {
    q: '¿Por qué pesos y no lotes?',
    a: 'Porque un lote mide tamaño, no riesgo. En Brújula pones tu límite en pesos y la app calcula el tamaño, el margen que se reserva y dónde se cierra la operación si el precio va en contra.',
  },
  {
    q: '¿Puedo perder más de lo que deposito?',
    a: 'Depende del país y de la entidad que te atiende: algunas reglas protegen contra el saldo negativo y otras no. Brújula lo muestra en «¿Con quién estoy operando?» antes de que deposites. Un stop loss limita la pérdida en condiciones normales, pero si el precio salta puede ejecutarse peor.',
  },
  {
    q: '¿Esto es una app real?',
    a: 'No. Es un prototipo para el Capitaria App Challenge: los datos son simulados y ninguna orden se envía a un mercado.',
  },
]

export default function Faq() {
  return (
    <section className="faq landing-wrap" aria-labelledby="faq-title">
      <div className="faq-intro" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <h2 id="faq-title" className="faq-title">Antes de probar</h2>
        <p className="faq-lead">Lo que suele preguntar quien recién parte. Si te queda una duda, el copiloto la responde con tus números.</p>
      </div>
      <div className="faq-list" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
        {FAQ.map((item) => (
          <details key={item.q} className="faq-item">
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
