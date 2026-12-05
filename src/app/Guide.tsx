// Presenter guide: what each screen proves, a jump list and demo controls for the live presentation.
import { metaFor, SCREENS } from './screens'
import { useStore } from './store'
import { Icon } from './ui'

export function Guide({ onNavigate }: { onNavigate?: () => void }) {
  const { state, dispatch } = useStore()
  const current = metaFor(state.screen)

  const jump = (id: (typeof SCREENS)[number]['id']) => {
    dispatch({ type: 'patch', patch: { screen: id, history: id === 'welcome' || id === 'home' ? [] : ['home'], nav: 'tab' } })
    onNavigate?.()
  }

  const dropPrice = () => {
    if (!state.position || state.account !== 'real') dispatch({ type: 'preset', preset: 'real-open' })
    dispatch({ type: 'patch', patch: { priceShift: -3.2, alert: 'margin', alertSheet: false } })
    onNavigate?.()
  }

  return (
    <div className="guide">
      <div className="guide-head">
        <a className="guide-back" href="#/">
          <Icon name="back" size={18} /> Volver a la presentación
        </a>
        <h1 className="guide-title">Brújula, el prototipo</h1>
        <p className="guide-lead">Un camino completo, del registro a la primera operación, con las capas que lo sostienen. Todo es simulado.</p>
      </div>

      {current && (
        <section className="guide-now" aria-live="polite">
          <div className="guide-now-meta">
            <span className="guide-badge">{current.hypothesis}</span>
            <span>{current.stage}</span>
          </div>
          <h2 className="guide-now-title">{current.title}</h2>
          <p>{current.proves}</p>
          <p className="guide-frictions">Fricciones que ataca: {current.frictions}</p>
        </section>
      )}

      <section className="guide-section">
        <h2 className="guide-h">Controles de la demo</h2>
        <div className="guide-controls">
          <button className="guide-btn" onClick={dropPrice}>
            El precio cae: alerta de margen
          </button>
          <button
            className="guide-btn"
            onClick={() => {
              dispatch({ type: 'patch', patch: { identity: 'approved' } })
              onNavigate?.()
            }}
          >
            Aprobar la identidad
          </button>
          <button
            className="guide-btn"
            onClick={() => {
              dispatch({ type: 'preset', preset: 'practice-open' })
              onNavigate?.()
            }}
          >
            Cuenta de práctica con operación
          </button>
          <button
            className="guide-btn"
            onClick={() => {
              dispatch({ type: 'preset', preset: 'real-open' })
              onNavigate?.()
            }}
          >
            Cuenta real con operación
          </button>
          <button
            className="guide-btn guide-btn-quiet"
            onClick={() => {
              dispatch({ type: 'preset', preset: 'start' })
              onNavigate?.()
            }}
          >
            Reiniciar desde cero
          </button>
        </div>
      </section>

      <section className="guide-section">
        <h2 className="guide-h">Pantallas</h2>
        <ul className="guide-list">
          {SCREENS.map((s) => (
            <li key={s.id}>
              <button className={`guide-item${state.screen === s.id ? ' is-on' : ''}`} onClick={() => jump(s.id)}>
                <span className="guide-item-title">{s.title}</span>
                <span className="guide-item-meta">{s.hypothesis}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <p className="guide-fine">
        Concepto de un equipo para el Capitaria App Challenge 2026. No es un producto de Capitaria ni está afiliado a la empresa. Los CFD son productos
        apalancados y la mayoría de las cuentas minoristas pierde dinero.
      </p>
    </div>
  )
}
