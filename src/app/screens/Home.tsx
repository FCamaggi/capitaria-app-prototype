// Home: the account, the path to the first deposit and the watchlist.
import { formatClp, formatNumber } from '../../shared/format'
import { INSTRUMENTS } from '../../shared/risk'
import { accountView, positionPnl, useStore, type ScreenId } from '../store'
import { Icon, SimTag } from '../ui'

const CHANGES = [0.42, -1.18, 0.63]

export function Home() {
  const { state, dispatch } = useStore()
  const view = accountView(state)
  const go = (screen: ScreenId) => dispatch({ type: 'go', screen })

  const steps = [
    {
      key: 'practice',
      title: 'Haz tu primera operación de práctica',
      detail: 'Sin riesgo, con precios simulados',
      done: state.practiceTrades > 0,
      action: () => go('trade'),
    },
    {
      key: 'verify',
      title: 'Verifica tu identidad',
      detail: state.identity === 'review' ? 'En revisión, te avisamos' : 'Tres pasos, unos 4 minutos',
      done: state.identity === 'approved',
      action: () => go('verify'),
    },
    {
      key: 'deposit',
      title: 'Haz tu primer depósito',
      detail: state.deposit !== 'none' && state.deposit !== 'available' ? 'Tu transferencia va en camino' : 'Transferencia sin enviar comprobante',
      done: state.deposit === 'available',
      action: () => go('deposit'),
    },
  ]
  const pathDone = steps.every((s) => s.done)

  return (
    <div className="screen screen-tabbed">
      <header className="home-head screen-pad">
        <div>
          <p className="body-muted">Hola, {state.name}</p>
          <div className="account-switch" role="radiogroup" aria-label="Cuenta">
            {(['practice', 'real'] as const).map((a) => (
              <button
                key={a}
                role="radio"
                aria-checked={state.account === a}
                className={`chip${state.account === a ? ' is-on' : ''}`}
                disabled={a === 'real' && state.deposit !== 'available'}
                onClick={() => dispatch({ type: 'patch', patch: { account: a } })}
              >
                {a === 'practice' ? 'Práctica' : 'Real'}
              </button>
            ))}
          </div>
        </div>
        <button className="icon-btn" aria-label="Diario semanal" onClick={() => go('journal')}>
          <Icon name="journal" />
        </button>
      </header>

      <section className="screen-pad">
        <div className="balance">
          <span className="body-muted">{state.account === 'practice' ? 'Cuenta de práctica' : 'Cuenta real'}</span>
          <span className="balance-value">{formatClp(view.equity)}</span>
          {state.position ? (
            <span className={`balance-delta ${view.pnl >= 0 ? 'tone-gain' : 'tone-loss'}`}>
              {view.pnl >= 0 ? '+' : ''}
              {formatClp(view.pnl)} en tu operación abierta
            </span>
          ) : (
            <span className="body-muted">{state.account === 'practice' ? 'Saldo realista, no millones de fantasía' : 'Disponible para operar'}</span>
          )}
        </div>
      </section>

      {state.position && (
        <section className="screen-pad">
          <button className="card card-button position-card" onClick={() => go('position')}>
            <div>
              <div className="card-title">
                {state.position.side === 'buy' ? 'Compra' : 'Venta'} {state.position.symbol}
              </div>
              <div className="body-muted">
                Pérdida máxima {formatClp(state.position.maxLoss)} · margen libre {formatClp(view.freeMargin)}
              </div>
            </div>
            <span className={positionPnl(state.position, state.priceShift) >= 0 ? 'tone-gain' : 'tone-loss'}>
              {formatClp(positionPnl(state.position, state.priceShift))}
            </span>
          </button>
        </section>
      )}

      {!pathDone && (
        <section className="screen-pad stack-sm">
          <h2 className="section-title">Tu camino al primer depósito</h2>
          <ol className="path">
            {steps.map((s) => (
              <li key={s.key}>
                <button className={`path-item${s.done ? ' is-done' : ''}`} onClick={s.action}>
                  <span className="path-check" aria-hidden="true">
                    {s.done && <Icon name="check" size={14} />}
                  </span>
                  <span className="path-text">
                    <span className="path-title">{s.title}</span>
                    <span className="path-detail">{s.done ? 'Listo' : s.detail}</span>
                  </span>
                  <Icon name="chevron" size={18} />
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="screen-pad stack-sm">
        <div className="section-head">
          <h2 className="section-title">Mercados</h2>
          <SimTag>Precios simulados</SimTag>
        </div>
        <ul className="watchlist">
          {INSTRUMENTS.map((inst, i) => (
            <li key={inst.symbol}>
              <button className="watch-row" onClick={() => go('trade')}>
                <span>
                  <span className="watch-symbol">{inst.symbol}</span>
                  <span className="watch-name">{inst.name}</span>
                </span>
                <span className="watch-price">
                  <span>{formatNumber(inst.price, inst.price > 10_000 ? 0 : 2)}</span>
                  <span className={CHANGES[i] >= 0 ? 'tone-gain' : 'tone-loss'}>
                    {CHANGES[i] >= 0 ? '+' : ''}
                    {formatNumber(CHANGES[i], 2)}%
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="screen-pad">
        <button className="card card-button copilot-card" onClick={() => go('copilot')}>
          <Icon name="chat" />
          <span className="copilot-card-text">
            <span className="card-title">¿Dudas? Pregúntale al copiloto</span>
            <span className="body-muted">Te explica con tus números. Nunca te dice qué comprar.</span>
          </span>
          <Icon name="chevron" size={18} />
        </button>
      </section>
    </div>
  )
}
