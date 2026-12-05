// Stage 6: the first trade, ordered in money instead of lots (hypothesis P1).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { formatClp, formatNumber, parseClp } from '../../shared/format'
import { decimalsOf, INSTRUMENTS, instrumentBySymbol, quoteFromRisk, type Instrument, type Side, type Timeframe } from '../../shared/risk'
import { Chart } from '../Chart'
import { AmountSlider, HoldButton } from '../controls'
import { accountView, livePrice, positionPnl, useStore } from '../store'
import { AlertCard, AnimatedNumber, Button, Icon, InstrumentBadge, Row, Segmented, Sheet, SimTag, SuccessCheck, TopBar } from '../ui'

// Risk stops on the slider: evenly spaced on the track, denser where beginners start.
const RISK_STOPS = [5_000, 10_000, 15_000, 20_000, 30_000, 50_000, 75_000, 100_000]
const TF_OPTIONS: { value: Timeframe; label: string }[] = [
  { value: '1H', label: '1H' },
  { value: '1D', label: '1D' },
  { value: '1S', label: '1S' },
]

type ExplainTopic = 'lots' | 'margin' | 'spread'

export function Trade() {
  const { state } = useStore()
  // A new instrument starts a fresh ticket with its own suggested stop.
  return <TradeTicket key={state.symbol} />
}

function TradeTicket() {
  const { state, dispatch } = useStore()
  const instrument = instrumentBySymbol(state.symbol)
  const decimals = decimalsOf(instrument)
  const view = accountView(state)
  const draft = state.tradeDraft
  const [side, setSide] = useState<Side>('buy')
  const [riskText, setRiskText] = useState(formatNumber(draft?.risk ?? 20_000))
  const [stop, setStop] = useState(draft?.stop ?? instrument.suggestedStop)
  const [timeframe, setTimeframe] = useState<Timeframe>('1D')
  const [phase, setPhase] = useState<'closed' | 'review' | 'sending' | 'filled'>('closed')
  const [explain, setExplain] = useState<ExplainTopic | null>(null)
  const [picker, setPicker] = useState(false)

  useEffect(() => {
    if (draft) dispatch({ type: 'patch', patch: { tradeDraft: null } })
  }, [draft, dispatch])

  const risk = parseClp(riskText)
  const q = quoteFromRisk(instrument, risk, stop, side)
  const riskPct = view.balance > 0 ? (q.maxLoss / view.balance) * 100 : 0
  const marginTooHigh = q.margin > view.freeMargin
  const closed = state.scenarios.marketClosed && instrument.symbol !== 'USD/CLP'
  const blocked = q.belowMinimum || marginTooHigh || risk <= 0 || closed
  const accountLabel = state.account === 'practice' ? 'de práctica' : 'real'
  const verb = side === 'buy' ? 'compra' : 'venta'

  // Largest risk whose margin still fits the free margin, rounded down to $1.000.
  const maxLots = Math.floor(((Math.max(0, view.freeMargin) * instrument.leverage) / (instrument.price * instrument.contractSize)) * 100) / 100
  const maxRisk = Math.floor((maxLots * (stop + instrument.spread) * instrument.contractSize) / 1000) * 1000

  const confirm = () => {
    setPhase('sending')
    window.setTimeout(() => setPhase('filled'), 550)
    window.setTimeout(() => {
      dispatch({ type: 'open', side, risk, stop })
      dispatch({ type: 'toast', text: `Orden ejecutada a ${formatNumber(q.entry, decimals)}`, tone: 'gain' })
    }, 1250)
  }

  return (
    <div className="screen screen-tabbed screen-trade">
      <header className="trade-head screen-pad">
        <button className="instrument-btn" onClick={() => setPicker(true)} aria-label={`Cambiar instrumento, ahora ${instrument.symbol}`}>
          <InstrumentBadge symbol={instrument.symbol} size={38} />
          <span className="instrument-text">
            <span className="instrument-symbol">
              {instrument.symbol} <Icon name="chevronDown" size={16} />
            </span>
            <span className="body-muted">
              <AnimatedNumber value={livePrice(state, instrument.symbol)} format={(n) => formatNumber(n, decimals)} flash /> · {instrument.name}
            </span>
          </span>
        </button>
        <span className={`account-pill is-${state.account}`}>{state.account === 'practice' ? 'Práctica' : 'Real'}</span>
      </header>

      <div className="chart-wrap">
        <div className="chart-toolbar">
          <Segmented label="Periodo del gráfico" size="sm" value={timeframe} onChange={setTimeframe} options={TF_OPTIONS} />
          <SimTag />
        </div>
        <Chart instrument={instrument} side={side} entry={q.entry} stopPrice={q.stopPrice} onStopChange={setStop} timeframe={timeframe} live={livePrice(state, instrument.symbol)} />
        <p className="chart-hint">Arrastra la línea roja para mover tu stop loss</p>
      </div>

      <div className="screen-pad stack-md trade-body">
        <Segmented
          label="Dirección"
          value={side}
          onChange={setSide}
          options={[
            { value: 'buy', label: 'Comprar' },
            { value: 'sell', label: 'Vender' },
          ]}
        />

        <div className="field">
          <span className="field-label">
            <label htmlFor="risk-input">¿Cuánto estás dispuesto a perder?</label>
            <button type="button" className="help-chip" onClick={() => setExplain('lots')}>
              <Icon name="help" size={14} /> ¿Por qué no lotes?
            </button>
          </span>
          <span className="money-input">
            <span aria-hidden="true">$</span>
            <input
              id="risk-input"
              inputMode="numeric"
              value={riskText}
              onChange={(e) => setRiskText(e.target.value.replace(/[^\d.]/g, ''))}
              onBlur={() => setRiskText(risk > 0 ? formatNumber(risk) : '')}
              aria-label="Monto máximo que estás dispuesto a perder, en pesos"
            />
          </span>
          <AmountSlider
            stops={RISK_STOPS}
            value={risk}
            onChange={(v) => setRiskText(formatNumber(v))}
            format={formatClp}
            label="Elegir monto máximo a perder"
          />
        </div>

        {closed && (
          <AlertCard
            tone="info"
            title="Mercado cerrado · abre el lunes a las 09:30"
            actions={
              <>
                <Button variant="secondary" className="btn-sm" onClick={() => dispatch({ type: 'patch', patch: { symbol: 'USD/CLP' } })}>
                  Practicar con USD/CLP
                </Button>
                <Button variant="ghost" className="btn-sm" onClick={() => dispatch({ type: 'toast', text: 'Te avisamos cuando abra el mercado', tone: 'info' })}>
                  Avisarme al abrir
                </Button>
              </>
            }
          >
            No puedes abrir al precio de ahora porque no hay precio de ahora.
          </AlertCard>
        )}
        {!closed && q.belowMinimum && risk > 0 && (
          <AlertCard title="Ese monto no alcanza para el lote mínimo">Sube el monto o acerca el stop loss: el tamaño más chico que se puede abrir es 0,01 lotes.</AlertCard>
        )}
        {!closed && marginTooHigh && (
          <AlertCard
            tone="loss"
            title="No te alcanza el margen libre"
            actions={
              maxRisk > 0 ? (
                <Button variant="secondary" className="btn-sm" onClick={() => setRiskText(formatNumber(maxRisk))}>
                  Ajustar al máximo disponible ({formatClp(maxRisk)})
                </Button>
              ) : undefined
            }
          >
            Necesitas {formatClp(q.margin)} y tienes {formatClp(Math.max(0, view.freeMargin))} libres.
          </AlertCard>
        )}
        <div className="quote" aria-live="polite">
          <Row label="Stop loss" value={`${formatNumber(q.stopPrice, decimals)} · a $${formatNumber(stop, decimals)} de la entrada`} />
          <Row label="Tamaño calculado" value={`${formatNumber(q.lots, 2)} lotes · ${formatNumber(q.units, q.units < 10 ? 2 : 0)} ${instrument.unitLabel}`} />
          <Row
            label={
              <span className="row-label-help">
                Margen reservado
                <button type="button" className="help-chip help-chip-icon" onClick={() => setExplain('margin')} aria-label="¿Qué es el margen?">
                  <Icon name="help" size={14} />
                </button>
              </span>
            }
            value={<AnimatedNumber value={q.margin} format={formatClp} />}
            tone={marginTooHigh ? 'loss' : undefined}
          />
          <Row
            label={
              <span className="row-label-help">
                Spread al entrar
                <button type="button" className="help-chip help-chip-icon" onClick={() => setExplain('spread')} aria-label="¿Qué es el spread?">
                  <Icon name="help" size={14} />
                </button>
              </span>
            }
            value={<AnimatedNumber value={q.spreadCost} format={formatClp} />}
          />
        </div>

        {!blocked && riskPct > 5 && (
          <AlertCard title={`Arriesgas ${formatNumber(riskPct, 1)}% de tu saldo en una operación`}>Quienes recién parten suelen arriesgar 1% o 2%.</AlertCard>
        )}
        {!blocked && riskPct <= 5 && <p className="note">Arriesgas {formatNumber(riskPct, 1)}% de tu saldo {accountLabel}.</p>}
      </div>

      <div className="sticky-cta">
        <div className="sticky-cta-figure">
          <span className="sticky-cta-label">Pérdida máxima si toca el stop</span>
          <AnimatedNumber value={q.maxLoss} format={formatClp} className="sticky-cta-value tone-loss" />
        </div>
        <Button next disabled={blocked} onClick={() => setPhase('review')}>
          Revisar {verb}
        </Button>
      </div>

      <Sheet open={phase !== 'closed'} onClose={() => phase === 'review' && setPhase('closed')} title={phase === 'filled' ? 'Orden ejecutada' : `Confirma tu ${verb}`}>
        <AnimatePresence mode="wait" initial={false}>
          {phase === 'filled' ? (
            <motion.div key="filled" className="receipt" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
              <SuccessCheck />
              <p className="title-sm">
                {side === 'buy' ? 'Compraste' : 'Vendiste'} {formatNumber(q.lots, 2)} lotes de {instrument.symbol}
              </p>
              <p className="body-muted">
                A {formatNumber(q.entry, decimals)}, con stop loss en {formatNumber(q.stopPrice, decimals)}.
              </p>
            </motion.div>
          ) : (
            <motion.div key="review" className="stack-md" exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }}>
              <p className="confirm-lead">
                Si el precio llega a <strong>{formatNumber(q.stopPrice, decimals)}</strong>, la operación se cierra sola y pierdes como máximo{' '}
                <strong className="tone-loss">{formatClp(q.maxLoss)}</strong>.
              </p>
              <div className="quote">
                <Row label="Instrumento" value={instrument.symbol} />
                <Row label="Tamaño" value={`${formatNumber(q.lots, 2)} lotes`} />
                <Row label="Precio de entrada" value={formatNumber(q.entry, decimals)} />
                <Row label="Margen reservado" value={formatClp(q.margin)} />
                <Row label="Spread" value={formatClp(q.spreadCost)} />
              </div>
              {/* Real money asks for a deliberate hold; practice confirms with a tap. */}
              {state.account === 'real' && phase === 'review' ? (
                <HoldButton onComplete={confirm} hint="Mantén apretado para confirmar: es plata real">
                  Mantén para confirmar {verb}
                </HoldButton>
              ) : (
                <Button block onClick={confirm} loading={phase === 'sending'}>
                  {phase === 'sending' ? 'Enviando orden…' : `Confirmar ${verb}`}
                </Button>
              )}
              <p className="fineprint">Orden simulada: no se envía a ningún mercado.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </Sheet>

      <ExplainSheet topic={explain} onClose={() => setExplain(null)} instrument={instrument} margin={q.margin} spread={q.spreadCost} freeMargin={view.freeMargin} />

      <Sheet open={picker} onClose={() => setPicker(false)} title="Elige qué operar">
        <ul className="watchlist">
          {INSTRUMENTS.map((inst) => (
            <li key={inst.symbol}>
              <button
                className={`watch-row${inst.symbol === instrument.symbol ? ' is-on' : ''}`}
                onClick={() => {
                  dispatch({ type: 'patch', patch: { symbol: inst.symbol } })
                  setPicker(false)
                }}
              >
                <InstrumentBadge symbol={inst.symbol} />
                <span className="watch-text">
                  <span className="watch-symbol">{inst.symbol}</span>
                  <span className="watch-name">
                    {inst.name} · apalancamiento 1:{inst.leverage}
                  </span>
                </span>
                {inst.symbol === instrument.symbol && <Icon name="check" size={18} />}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </div>
  )
}

/** Inline explanation that keeps the ticket as it was; deeper questions go to the copilot. */
function ExplainSheet({
  topic,
  onClose,
  instrument,
  margin,
  spread,
  freeMargin,
}: {
  topic: ExplainTopic | null
  onClose: () => void
  instrument: Instrument
  margin: number
  spread: number
  freeMargin: number
}) {
  const { dispatch } = useStore()
  const content: Record<ExplainTopic, { title: string; body: string; question: string }> = {
    lots: {
      title: '¿Por qué no te pedimos lotes?',
      body: `Un lote de ${instrument.symbol} son ${formatNumber(instrument.contractSize)} ${instrument.unitLabel}. Es una medida de tamaño, no de riesgo: con el mismo lote puedes perder poco o mucho según dónde pongas el stop. Por eso escribes cuánto estás dispuesto a perder y calculamos el tamaño por ti.`,
      question: '¿Qué es un lote?',
    },
    margin: {
      title: 'El margen, con tus números',
      body: `Es la parte de tu saldo que queda guardada mientras la operación sigue abierta. Esta orden reserva ${formatClp(margin)}; hoy tienes ${formatClp(Math.max(0, freeMargin))} libres. No es un costo: vuelve a tu saldo al cerrar.`,
      question: '¿Qué es el margen libre?',
    },
    spread: {
      title: 'El spread, en pesos',
      body: `Es la diferencia entre el precio de compra y el de venta. En esta orden son ${formatClp(spread)}, y por eso toda operación parte un poco en negativo. Ya está incluido en tu pérdida máxima.`,
      question: '¿Cuánto me cuesta el spread?',
    },
  }
  const c = topic ? content[topic] : null
  return (
    <Sheet open={topic !== null} onClose={onClose} title={c?.title ?? ''}>
      {c && (
        <div className="stack-md">
          <p>{c.body}</p>
          <Button
            block
            variant="secondary"
            onClick={() => {
              onClose()
              dispatch({ type: 'patch', patch: { copilotDraft: c.question } })
              dispatch({ type: 'go', screen: 'copilot' })
            }}
          >
            <Icon name="chat" size={18} /> Seguir preguntando al copiloto
          </Button>
        </div>
      )}
    </Sheet>
  )
}

export function PositionScreen() {
  const { state, dispatch } = useStore()
  const view = accountView(state)
  const p = state.position
  const [closing, setClosing] = useState<'half' | 'all' | null>(null)

  if (!p) {
    return (
      <div className="screen">
        <TopBar title="Tu operación" />
        <div className="screen-pad empty">
          <span className="empty-icon">
            <Icon name="trade" size={28} />
          </span>
          <p className="title-sm">No tienes operaciones abiertas</p>
          <p className="body-muted">Cuando abras una, aquí verás cuánto vas ganando o perdiendo, y tu pérdida máxima.</p>
          <Button onClick={() => dispatch({ type: 'go', screen: 'trade' })}>Abrir una operación</Button>
        </div>
      </div>
    )
  }

  const instrument = instrumentBySymbol(p.symbol)
  const decimals = decimalsOf(instrument)
  const live = livePrice(state, p.symbol)
  const pnl = positionPnl(p, state)
  const toStop = p.side === 'buy' ? live - p.stopPrice : p.stopPrice - live
  const usedOfMax = Math.min(1, Math.max(0, -pnl / p.maxLoss))
  const fresh = state.shiftRatio === 0 && pnl < 0

  const close = (kind: 'half' | 'all') => {
    setClosing(kind)
    window.setTimeout(() => {
      const realized = kind === 'half' ? pnl / 2 : pnl
      dispatch({ type: kind === 'half' ? 'close-half' : 'close' })
      dispatch({ type: 'toast', text: `${kind === 'half' ? 'Cerraste la mitad' : 'Cerraste la operación'}: ${realized >= 0 ? '+' : ''}${formatClp(realized)}`, tone: realized >= 0 ? 'gain' : 'loss' })
      setClosing(null)
      if (kind === 'all') dispatch({ type: 'go', screen: 'home' })
    }, 450)
  }

  return (
    <div className="screen">
      <TopBar title="Tu operación" action={<SimTag />} />
      <div className="screen-pad stack-md">
        <div className="balance">
          <span className="position-label">
            <InstrumentBadge symbol={p.symbol} size={24} />
            {p.side === 'buy' ? 'Compra' : 'Venta'} {p.symbol} · {formatNumber(p.lots, 2)} lotes
          </span>
          <span className={`balance-value ${pnl >= 0 ? 'tone-gain' : 'tone-loss'}`}>
            <AnimatedNumber value={pnl} format={(n) => `${n >= 0 ? '+' : ''}${formatClp(n)}`} flash />
          </span>
          <span className="body-muted">
            Precio actual <AnimatedNumber value={live} format={(n) => formatNumber(n, decimals)} />
          </span>
        </div>

        {fresh && (
          <p className="note">
            <Icon name="info" size={16} /> Partes en {formatClp(-p.spreadCost)} por el spread de entrada. Es normal: el precio tiene que moverse eso para quedar en cero.
          </p>
        )}

        <div className="meter" aria-label={`Has usado ${Math.round(usedOfMax * 100)}% de tu pérdida máxima`}>
          <div className="meter-head">
            <span>Pérdida máxima que definiste</span>
            <AnimatedNumber value={p.maxLoss} format={formatClp} />
          </div>
          <div className="meter-track">
            <motion.div className="meter-fill" animate={{ scaleX: usedOfMax }} transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }} />
          </div>
          <div className="meter-foot body-muted">
            El stop loss está a ${formatNumber(Math.max(0, toStop), decimals)} del precio actual
          </div>
        </div>
      </div>

      <div className="chart-wrap">
        <Chart
          instrument={instrument}
          side={p.side}
          entry={p.entry}
          stopPrice={p.stopPrice}
          live={live}
          minDistance={p.side === 'buy' ? p.entry - live + instrument.spread : live - p.entry + instrument.spread}
          onStopChange={(distance) => dispatch({ type: 'update-stop', distance })}
        />
        <p className="chart-hint">Puedes mover tu stop loss arrastrando la línea roja</p>
      </div>

      <div className="screen-pad stack-md">
        <div className="quote">
          <Row label="Entrada" value={formatNumber(p.entry, decimals)} />
          <Row label="Stop loss" value={formatNumber(p.stopPrice, decimals)} />
          <Row label="Margen reservado" value={formatClp(p.margin)} />
          <Row label="Margen libre" value={<AnimatedNumber value={view.freeMargin} format={formatClp} />} tone={view.marginLevel < 150 ? 'warn' : undefined} />
          <Row
            label="Nivel de margen"
            value={Number.isFinite(view.marginLevel) ? `${formatNumber(view.marginLevel)}%` : '—'}
            tone={view.marginLevel < 150 ? 'warn' : undefined}
          />
        </div>
        <div className="btn-pair">
          <Button variant="secondary" onClick={() => close('half')} loading={closing === 'half'} disabled={closing !== null}>
            {closing === 'half' ? 'Cerrando…' : 'Cerrar la mitad'}
          </Button>
          <Button variant="danger" onClick={() => close('all')} loading={closing === 'all'} disabled={closing !== null}>
            {closing === 'all' ? 'Cerrando…' : 'Cerrar todo'}
          </Button>
        </div>
      </div>
    </div>
  )
}
