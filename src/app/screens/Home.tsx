// Home: the account, the path to the first deposit, the watchlist and the week at a glance.
import { motion } from 'motion/react'
import { formatClp, formatNumber } from '../../shared/format'
import { decimalsOf, INSTRUMENTS } from '../../shared/risk'
import { accountView, firstName, livePrice, positionPnl, useStore, type ScreenId } from '../store'
import { AnimatedNumber, Icon, InstrumentBadge, SimTag, Skeleton, Stagger, staggerItem } from '../ui'

const CHANGES = [0.42, -1.18, 0.63]

export function Home() {
  const { state, dispatch } = useStore()
  const view = accountView(state)
  const go = (screen: ScreenId) => dispatch({ type: 'go', screen })
  const loading = state.accountLoading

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
  const doneCount = steps.filter((s) => s.done).length
  const pathDone = doneCount === steps.length

  return (
    <div className="screen screen-tabbed">
      <header className="home-head screen-pad">
        <div className="stack-xs">
          <p className="body-muted">Hola, {firstName(state)}</p>
          <div className="account-switch" role="radiogroup" aria-label="Cuenta">
            {(['practice', 'real'] as const).map((a) => (
              <button
                key={a}
                role="radio"
                aria-checked={state.account === a}
                className={`chip${state.account === a ? ' is-on' : ''}`}
                disabled={a === 'real' && state.deposit !== 'available'}
                onClick={() => dispatch({ type: 'switch-account', account: a })}
              >
                {a === 'practice' ? 'Práctica' : 'Real'}
              </button>
            ))}
          </div>
        </div>
        <div className="head-actions">
          <button className="icon-btn" aria-label="Tu semana" onClick={() => go('journal')}>
            <Icon name="journal" />
          </button>
          <button
            className={`icon-btn bell${state.alert ? ' has-alert' : ''}`}
            aria-label={state.alert ? 'Notificaciones: alerta de margen activa' : 'Notificaciones'}
            onClick={() =>
              state.alert ? dispatch({ type: 'patch', patch: { alertSheet: true } }) : dispatch({ type: 'toast', text: 'No tienes notificaciones nuevas', tone: 'info' })
            }
          >
            <Icon name="bell" />
            {state.alert && <motion.span className="bell-dot" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 20 }} />}
          </button>
        </div>
      </header>

      <section className="screen-pad">
        <div className="balance" aria-busy={loading || undefined}>
          <span className="body-muted">{state.account === 'practice' ? 'Cuenta de práctica' : 'Cuenta real'}</span>
          {loading ? (
            <>
              <Skeleton width={190} height={40} radius={10} />
              <Skeleton width={150} height={14} />
            </>
          ) : (
            <>
              <span className="balance-value">
                <AnimatedNumber value={view.equity} format={formatClp} />
              </span>
              {state.position ? (
                <span className={`balance-delta ${view.pnl >= 0 ? 'tone-gain' : 'tone-loss'}`}>
                  {view.pnl >= 0 ? '+' : ''}
                  {formatClp(view.pnl)} en tu operación abierta
                </span>
              ) : (
                <span className="body-muted">{state.account === 'practice' ? 'Saldo simulado para practicar sin riesgo' : 'Disponible para operar'}</span>
              )}
            </>
          )}
        </div>
      </section>

      {state.position && !loading && (
        <section className="screen-pad">
          <button className={`card card-button position-card${state.alert ? ' is-warn' : ''}`} onClick={() => go('position')}>
            <InstrumentBadge symbol={state.position.symbol} />
            <div className="position-card-text">
              <div className="card-title">
                {state.position.side === 'buy' ? 'Compra' : 'Venta'} {state.position.symbol}
              </div>
              <div className="body-muted">
                Pérdida máx. {formatClp(state.position.maxLoss)} · libre {formatClp(view.freeMargin)}
              </div>
            </div>
            <span className={positionPnl(state.position, state) >= 0 ? 'tone-gain' : 'tone-loss'}>
              <AnimatedNumber value={positionPnl(state.position, state)} format={formatClp} flash />
            </span>
          </button>
        </section>
      )}

      {!pathDone && (
        <section className="screen-pad stack-sm">
          <div className="section-head">
            <h2 className="section-title">Tu camino al primer depósito</h2>
            <span className="progress-count">
              {doneCount} de {steps.length}
            </span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <motion.div className="progress-fill" initial={false} animate={{ scaleX: doneCount / steps.length }} transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }} />
          </div>
          <Stagger as="ol" className="path">
            {steps.map((s) => (
              <motion.li key={s.key} variants={staggerItem}>
                <button className={`path-item${s.done ? ' is-done' : ''}`} onClick={s.action}>
                  <span className="path-check" aria-hidden="true">
                    {s.done && <Icon name="check" size={14} strokeWidth={2.5} />}
                  </span>
                  <span className="path-text">
                    <span className="path-title">{s.title}</span>
                    <span className="path-detail">{s.done ? 'Listo' : s.detail}</span>
                  </span>
                  <Icon name="chevron" size={18} />
                </button>
              </motion.li>
            ))}
          </Stagger>
        </section>
      )}

      <section className="screen-pad stack-sm">
        <div className="section-head">
          <h2 className="section-title">Mercados</h2>
          <SimTag>Precios simulados</SimTag>
        </div>
        <Stagger as="ul" className="watchlist">
          {INSTRUMENTS.map((inst, i) => {
            const closed = state.scenarios.marketClosed && inst.symbol !== 'USD/CLP'
            return (
              <motion.li key={inst.symbol} variants={staggerItem}>
                <button
                  className="watch-row"
                  onClick={() => {
                    dispatch({ type: 'patch', patch: { symbol: inst.symbol } })
                    go('trade')
                  }}
                >
                  <InstrumentBadge symbol={inst.symbol} />
                  <span className="watch-text">
                    <span className="watch-symbol">{inst.symbol}</span>
                    <span className="watch-name">{closed ? 'Mercado cerrado · abre lunes 09:30' : inst.name}</span>
                  </span>
                  <span className="watch-price">
                    {loading ? (
                      <Skeleton width={72} height={14} />
                    ) : (
                      <AnimatedNumber value={livePrice(state, inst.symbol)} format={(n) => formatNumber(n, decimalsOf(inst))} />
                    )}
                    <span className={`watch-change ${CHANGES[i] >= 0 ? 'tone-gain' : 'tone-loss'}`}>
                      <Icon name={CHANGES[i] >= 0 ? 'up' : 'down'} size={14} />
                      {formatNumber(Math.abs(CHANGES[i]), 2)}%
                    </span>
                  </span>
                </button>
              </motion.li>
            )
          })}
        </Stagger>
      </section>

      <section className="screen-pad stack-sm">
        <button className="card card-button week-card" onClick={() => go('journal')}>
          <span className="week-card-head">
            <span className="card-title">Tu semana</span>
            <Icon name="chevron" size={18} />
          </span>
          <span className="week-bars" aria-hidden="true">
            <span className="week-bar is-loss" style={{ flexGrow: 83 }} />
            <span className="week-bar is-gain" style={{ flexGrow: 17 }} />
          </span>
          <span className="body-muted">83% del tiempo en pérdida · spread pagado $4.320</span>
        </button>
        <button className="card card-button copilot-card" onClick={() => go('copilot')}>
          <span className="copilot-card-icon">
            <Icon name="chat" />
          </span>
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
