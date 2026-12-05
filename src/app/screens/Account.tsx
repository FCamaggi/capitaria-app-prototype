// Account hub, and the executive's view that receives the copilot hand-off (P3) and alerts (P4).
import { formatClp } from '../../shared/format'
import { accountView, countryName, useStore, type ScreenId } from '../store'
import { Icon, Row, SimTag, TopBar, type IconName } from '../ui'

export function Account() {
  const { state, dispatch } = useStore()
  const items: { screen: ScreenId; icon: IconName; title: string; detail: string }[] = [
    {
      screen: 'verify',
      icon: 'id',
      title: 'Identidad',
      detail: state.identity === 'approved' ? 'Verificada' : state.identity === 'review' ? 'En revisión' : 'Pendiente',
    },
    { screen: 'deposit', icon: 'arrowIn', title: 'Depositar', detail: 'Transferencia sin comprobante' },
    { screen: 'withdraw', icon: 'arrowOut', title: 'Retirar', detail: 'Seguimiento hora a hora' },
    { screen: 'journal', icon: 'journal', title: 'Tu semana', detail: 'Tus hábitos, en números' },
    { screen: 'trust', icon: 'shield', title: '¿Con quién estoy operando?', detail: `Entidad y regulador en ${countryName(state.country)}` },
  ]
  return (
    <div className="screen screen-tabbed">
      <header className="screen-pad home-head">
        <div>
          <h1 className="title">{state.name} Rojas</h1>
          <p className="body-muted">
            {countryName(state.country)} · ejecutiva: Daniela
          </p>
        </div>
      </header>
      <ul className="menu screen-pad">
        {items.map((it) => (
          <li key={it.screen}>
            <button className="menu-item" onClick={() => dispatch({ type: 'go', screen: it.screen })}>
              <span className="menu-icon">
                <Icon name={it.icon} size={20} />
              </span>
              <span className="path-text">
                <span className="path-title">{it.title}</span>
                <span className="path-detail">{it.detail}</span>
              </span>
              <Icon name="chevron" size={18} />
            </button>
          </li>
        ))}
      </ul>
      <p className="fineprint screen-pad">
        Brújula es un prototipo conceptual para el Capitaria App Challenge 2026. No es un producto de Capitaria. Los CFD son productos apalancados y la
        mayoría de las cuentas minoristas pierde dinero.
      </p>
    </div>
  )
}

export function Executive() {
  const { state } = useStore()
  const view = accountView(state)
  const questions = state.chat.filter((m) => m.from === 'user').map((m) => m.text)
  return (
    <div className="screen">
      <TopBar title="Vista de la ejecutiva" action={<SimTag />} />
      <div className="screen-pad stack-lg">
        <p className="body-muted">Lo que ve Daniela cuando el copiloto le pasa un cliente. Así no le pide que repita nada.</p>
        <div className="card stack-sm">
          <span className="card-title">
            {state.name} Rojas · {countryName(state.country)}
          </span>
          <div className="quote">
            <Row label="Etapa" value={state.deposit === 'available' ? 'Cliente con depósito' : state.identity === 'approved' ? 'Verificado, sin depósito' : 'Practicando'} />
            <Row label="Cuenta en uso" value={state.account === 'practice' ? 'Práctica' : 'Real'} />
            <Row label="Saldo" value={formatClp(view.equity)} />
            <Row label="Operación abierta" value={state.position ? `${state.position.symbol} · pérdida máx. ${formatClp(state.position.maxLoss)}` : 'Ninguna'} />
            <Row
              label="Nivel de margen"
              value={Number.isFinite(view.marginLevel) ? `${Math.round(view.marginLevel)}%` : '—'}
              tone={view.marginLevel < 150 ? 'warn' : undefined}
            />
          </div>
        </div>
        <div className="stack-sm">
          <h2 className="section-title">Resumen del copiloto</h2>
          {questions.length > 0 ? (
            <ul className="bullets">
              {questions.slice(-4).map((q, i) => (
                <li key={i}>Preguntó: «{q}»</li>
              ))}
              {state.handoff && <li>Pidió hablar con una persona</li>}
            </ul>
          ) : (
            <p className="body-muted">Aún no hay conversación. Pregúntale algo al copiloto y vuelve aquí.</p>
          )}
        </div>
        {state.alert === 'margin' && (
          <div className="card card-warn stack-sm">
            <span className="card-title">
              <Icon name="bell" size={18} /> Alerta de margen activa
            </span>
            <p>El cliente recibió la alerta. Sugerencia: llamarlo si no reacciona en 15 minutos.</p>
          </div>
        )}
      </div>
    </div>
  )
}
