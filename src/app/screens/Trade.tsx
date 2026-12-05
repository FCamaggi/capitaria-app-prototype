// Stage 6: the first trade, ordered in money instead of lots (hypothesis P1).
import { useEffect, useState } from 'react'
import { formatClp, formatNumber, parseClp } from '../../shared/format'
import { INSTRUMENTS, quoteFromRisk, type Side } from '../../shared/risk'
import { Chart } from '../Chart'
import { accountView, livePrice, positionPnl, useStore } from '../store'
import { Button, Icon, Row, Segmented, Sheet, SimTag, TopBar } from '../ui'

const QUICK = [10_000, 20_000, 50_000]

export function Trade() {
  const { state, dispatch } = useStore()
  const instrument = INSTRUMENTS[0]
  const view = accountView(state)
  const [side, setSide] = useState<Side>('buy')
  const [riskText, setRiskText] = useState('20.000')
  const [stop, setStop] = useState(instrument.suggestedStop)
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)

  const risk = parseClp(riskText)
  const q = quoteFromRisk(instrument, risk, stop, side)
  const riskPct = view.balance > 0 ? (q.maxLoss / view.balance) * 100 : 0
  const marginTooHigh = q.margin > view.freeMargin
  const blocked = q.belowMinimum || marginTooHigh || risk <= 0
  const accountLabel = state.account === 'practice' ? 'de práctica' : 'real'

  const ask = (question: string) => {
    dispatch({ type: 'patch', patch: { copilotDraft: question } })
    dispatch({ type: 'go', screen: 'copilot' })
  }

  const confirm = () => {
    setSending(true)
    window.setTimeout(() => {
      dispatch({ type: 'open', side, risk, stop })
      setSending(false)
      setConfirming(false)
      dispatch({ type: 'go', screen: 'position' })
    }, 650)
  }

  return (
    <div className="screen screen-tabbed">
      <header className="trade-head screen-pad">
        <div>
          <h1 className="title">{instrument.symbol}</h1>
          <p className="body-muted">
            {instrument.name} · {formatNumber(livePrice(state.priceShift), 2)} <SimTag />
          </p>
        </div>
        <span className={`account-pill is-${state.account}`}>Cuenta {accountLabel}</span>
      </header>

      <div className="chart-wrap">
        <Chart instrument={instrument} side={side} entry={q.entry} stopPrice={q.stopPrice} onStopChange={setStop} />
        <p className="chart-hint">Arrastra la línea roja para mover tu stop loss</p>
      </div>

      <div className="screen-pad stack-md">
        <Segmented
          label="Dirección"
          value={side}
          onChange={setSide}
          options={[
            { value: 'buy', label: 'Comprar' },
            { value: 'sell', label: 'Vender' },
          ]}
        />

        <label className="field">
          <span className="field-label">
            ¿Cuánto estás dispuesto a perder?
            <button type="button" className="link-btn" onClick={() => ask('¿Qué es un lote?')}>
              ¿Por qué no lotes?
            </button>
          </span>
          <span className="money-input">
            <span aria-hidden="true">$</span>
            <input
              inputMode="numeric"
              value={riskText}
              onChange={(e) => setRiskText(e.target.value.replace(/[^\d.]/g, ''))}
              onBlur={() => setRiskText(risk > 0 ? formatNumber(risk) : '')}
              aria-label="Monto máximo que estás dispuesto a perder, en pesos"
            />
          </span>
          <span className="quick">
            {QUICK.map((v) => (
              <button type="button" key={v} className={`chip${risk === v ? ' is-on' : ''}`} onClick={() => setRiskText(formatNumber(v))}>
                {formatClp(v)}
              </button>
            ))}
          </span>
        </label>

        <div className="quote" aria-live="polite">
          <Row label="Stop loss" value={`${formatNumber(q.stopPrice, 2)} (a ${formatNumber(stop, 2)} por dólar)`} />
          <Row label="Tamaño calculado" value={`${formatNumber(q.lots, 2)} lotes · ${formatNumber(q.units)} dólares`} />
          <Row
            label={
              <>
                Margen que queda reservado
                <button type="button" className="link-btn" onClick={() => ask('¿Qué es el margen libre?')}>
                  ¿Qué es?
                </button>
              </>
            }
            value={formatClp(q.margin)}
            tone={marginTooHigh ? 'loss' : undefined}
          />
          <Row label="Costo del spread al entrar" value={formatClp(q.spreadCost)} />
          <Row strong label="Pérdida máxima si toca el stop" value={formatClp(q.maxLoss)} tone="loss" />
        </div>

        {q.belowMinimum && risk > 0 && <p className="note note-warn">Ese monto no alcanza para el lote mínimo (0,01). Sube el monto o acerca el stop.</p>}
        {marginTooHigh && <p className="note note-warn">No tienes margen libre suficiente: necesitas {formatClp(q.margin)} y tienes {formatClp(view.freeMargin)}.</p>}
        {!blocked && riskPct > 5 && (
          <p className="note note-warn">Arriesgas {formatNumber(riskPct, 1)}% de tu saldo en una sola operación. Quienes recién parten suelen arriesgar 1% o 2%.</p>
        )}
        {!blocked && riskPct <= 5 && <p className="note">Arriesgas {formatNumber(riskPct, 1)}% de tu saldo {accountLabel}.</p>}

        <Button block disabled={blocked} onClick={() => setConfirming(true)}>
          Revisar {side === 'buy' ? 'compra' : 'venta'}
        </Button>
      </div>

      <Sheet open={confirming} onClose={() => setConfirming(false)} title={`Confirma tu ${side === 'buy' ? 'compra' : 'venta'}`}>
        <div className="stack-md">
          <p className="confirm-lead">
            Si el precio llega a <strong>{formatNumber(q.stopPrice, 2)}</strong>, la operación se cierra sola y pierdes como máximo{' '}
            <strong className="tone-loss">{formatClp(q.maxLoss)}</strong>.
          </p>
          <div className="quote">
            <Row label="Instrumento" value={instrument.symbol} />
            <Row label="Tamaño" value={`${formatNumber(q.lots, 2)} lotes`} />
            <Row label="Precio de entrada" value={formatNumber(q.entry, 2)} />
            <Row label="Margen reservado" value={formatClp(q.margin)} />
            <Row label="Spread" value={formatClp(q.spreadCost)} />
          </div>
          <Button block onClick={confirm} disabled={sending} aria-busy={sending}>
            {sending ? <span className="spinner" aria-label="Enviando orden" /> : `Confirmar ${side === 'buy' ? 'compra' : 'venta'}`}
          </Button>
          <p className="fineprint">Orden simulada: no se envía a ningún mercado.</p>
        </div>
      </Sheet>
    </div>
  )
}

export function PositionScreen() {
  const { state, dispatch } = useStore()
  const instrument = INSTRUMENTS[0]
  const view = accountView(state)
  const p = state.position
  const [tick, setTick] = useState(0)

  // Gentle simulated price movement so the P&L feels alive.
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1600)
    return () => window.clearInterval(id)
  }, [])
  const wobble = Math.sin(tick * 1.7) * 0.06
  const shift = state.priceShift + wobble

  if (!p) {
    return (
      <div className="screen">
        <TopBar title="Tu operación" />
        <div className="screen-pad empty">
          <Icon name="trade" size={32} />
          <p className="title-sm">No tienes operaciones abiertas</p>
          <p className="body-muted">Cuando abras una, aquí verás cuánto vas ganando o perdiendo, y tu pérdida máxima.</p>
          <Button onClick={() => dispatch({ type: 'go', screen: 'trade' })}>Abrir una operación</Button>
        </div>
      </div>
    )
  }

  const pnl = positionPnl(p, shift)
  const toStop = p.side === 'buy' ? livePrice(shift) - p.stopPrice : p.stopPrice - livePrice(shift)
  const usedOfMax = Math.min(1, Math.max(0, -pnl / p.maxLoss))

  return (
    <div className="screen">
      <TopBar title="Tu operación" action={<SimTag />} />
      <div className="screen-pad stack-md">
        <div className="balance">
          <span className="body-muted">
            {p.side === 'buy' ? 'Compra' : 'Venta'} {p.symbol} · {formatNumber(p.lots, 2)} lotes
          </span>
          <span className={`balance-value ${pnl >= 0 ? 'tone-gain' : 'tone-loss'}`}>
            {pnl >= 0 ? '+' : ''}
            {formatClp(pnl)}
          </span>
          <span className="body-muted">Precio actual {formatNumber(livePrice(shift), 2)}</span>
        </div>

        <div className="meter" aria-label={`Has usado ${Math.round(usedOfMax * 100)}% de tu pérdida máxima`}>
          <div className="meter-head">
            <span>Pérdida máxima que definiste</span>
            <span>{formatClp(p.maxLoss)}</span>
          </div>
          <div className="meter-track">
            <div className="meter-fill" style={{ transform: `scaleX(${usedOfMax})` }} />
          </div>
          <div className="meter-foot body-muted">El stop loss está a {formatNumber(Math.max(0, toStop), 2)} pesos por dólar</div>
        </div>
      </div>

      <div className="chart-wrap">
        <Chart instrument={instrument} side={p.side} entry={p.entry} stopPrice={p.stopPrice} live={livePrice(shift)} />
      </div>

      <div className="screen-pad stack-md">
        <div className="quote">
          <Row label="Entrada" value={formatNumber(p.entry, 2)} />
          <Row label="Margen reservado" value={formatClp(p.margin)} />
          <Row label="Margen libre" value={formatClp(view.freeMargin)} tone={view.marginLevel < 150 ? 'warn' : undefined} />
          <Row label="Nivel de margen" value={Number.isFinite(view.marginLevel) ? `${formatNumber(view.marginLevel)}%` : '—'} tone={view.marginLevel < 150 ? 'warn' : undefined} />
        </div>
        <div className="btn-pair">
          <Button variant="secondary" onClick={() => dispatch({ type: 'close-half' })}>
            Cerrar la mitad
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              dispatch({ type: 'close' })
              dispatch({ type: 'go', screen: 'home' })
            }}
          >
            Cerrar todo
          </Button>
        </div>
      </div>
    </div>
  )
}
