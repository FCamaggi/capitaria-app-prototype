// Stages 5 and 8: deposit with visible status (P2) and withdrawal tracking with a referral invite (P5).
import { useEffect, useState } from 'react'
import { formatClp } from '../../shared/format'
import { accountView, useStore, type State } from '../store'
import { AlertCard, Button, Icon, Row, Segmented, SimTag, SuccessCheck, TopBar, Tracker, type TrackStep } from '../ui'

const DEPOSIT_AMOUNT = 300_000
const CARD_FEE = 0.025
const STEP_MS = 2200

function nextDeposit(s: State): State['deposit'] | null {
  if (s.deposit === 'received') return s.scenarios.thirdParty ? 'held' : 'matched'
  if (s.deposit === 'matched') return 'available'
  return null
}

function nextWithdrawal(s: State): State['withdrawal'] | null {
  if (s.withdrawal === 'requested') return 'approved'
  if (s.withdrawal === 'approved') return 'sent'
  if (s.withdrawal === 'sent') return s.scenarios.withdrawDelay ? 'delayed' : 'arrived'
  return null
}

function TrustLink() {
  const { dispatch } = useStore()
  return (
    <button className="trust-link" onClick={() => dispatch({ type: 'go', screen: 'trust' })}>
      <Icon name="shield" size={18} />
      <span>Tu plata va a una cuenta separada a tu nombre. Ver quién la custodia</span>
      <Icon name="chevron" size={16} />
    </button>
  )
}

export function Deposit() {
  const { state, dispatch } = useStore()
  const [method, setMethod] = useState<'transfer' | 'card'>('transfer')

  const advance = () => {
    const next = nextDeposit(state)
    if (!next) return
    dispatch({ type: 'patch', patch: next === 'available' ? { deposit: 'available', realBalance: state.realBalance + DEPOSIT_AMOUNT } : { deposit: next } })
    if (next === 'available') dispatch({ type: 'toast', text: `${formatClp(DEPOSIT_AMOUNT)} disponibles para operar`, tone: 'gain' })
  }

  // The simulated bank flow advances by itself; "Avanzar etapa" skips the wait during a demo.
  useEffect(() => {
    if (!nextDeposit(state)) return
    const id = window.setTimeout(advance, STEP_MS)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.deposit, state.scenarios.thirdParty])

  if (state.identity !== 'approved') {
    return (
      <div className="screen">
        <TopBar title="Depositar" />
        <div className="screen-pad empty">
          <span className="empty-icon">
            <Icon name="id" size={28} />
          </span>
          <p className="title-sm">Primero verifica tu identidad</p>
          <p className="body-muted">Es obligatorio antes de recibir plata real. Son tres pasos y puedes seguir practicando mientras tanto.</p>
          <Button onClick={() => dispatch({ type: 'go', screen: 'verify' })}>Verificar mi identidad</Button>
        </div>
      </div>
    )
  }

  if (state.deposit !== 'none') {
    const held = state.deposit === 'held'
    const at = state.deposit === 'received' ? 0 : state.deposit === 'available' ? 3 : 1
    const stateOf = (i: number): TrackStep['state'] => (i < at ? 'done' : i === at ? 'current' : 'todo')
    return (
      <div className="screen">
        <TopBar title="Tu depósito" action={<SimTag />} />
        <div className="screen-pad stack-lg">
          <div className="balance">
            <span className="body-muted">Transferiste</span>
            <span className="balance-value">{formatClp(DEPOSIT_AMOUNT)}</span>
            <span className="body-muted">{held ? 'Desde una cuenta a nombre de otra persona' : 'Desde tu banco a tu cuenta personal Brújula'}</span>
          </div>
          <Tracker
            steps={[
              { title: 'Recibimos tu transferencia', detail: '10:42', state: 'done' },
              held
                ? { title: 'Retenida: viene de una cuenta de tercero', detail: '10:51 · por normativa, solo aceptamos cuentas a tu nombre', state: 'warn' }
                : { title: 'La asociamos a tu cuenta', detail: at >= 2 ? '10:58 · sin comprobante, por tu número de cuenta' : 'En curso', state: stateOf(1) },
              held
                ? { title: 'Devolución a la cuenta de origen', detail: 'En 24 horas hábiles, sin costo', state: 'todo' }
                : { title: 'Disponible para operar', detail: state.deposit === 'available' ? '11:01' : 'En unos minutos', state: state.deposit === 'available' ? 'done' : stateOf(2) },
            ]}
          />
          {held && (
            <AlertCard
              title="No perdiste tu plata"
              actions={
                <>
                  <Button variant="secondary" className="btn-sm" onClick={() => dispatch({ type: 'patch', patch: { deposit: 'none', scenarios: { ...state.scenarios, thirdParty: false } } })}>
                    Transferir desde mi cuenta
                  </Button>
                  <Button
                    variant="ghost"
                    className="btn-sm"
                    onClick={() => {
                      dispatch({ type: 'patch', patch: { copilotDraft: '¿Cuándo llega mi depósito?' } })
                      dispatch({ type: 'go', screen: 'copilot' })
                    }}
                  >
                    Hablar con Daniela
                  </Button>
                </>
              }
            >
              Se devuelve sola a la cuenta de origen en 24 horas hábiles. Para depositar, transfiere desde una cuenta a tu nombre.
            </AlertCard>
          )}
          {state.deposit === 'available' ? (
            <div className="stack-md receipt-inline">
              <SuccessCheck size={52} />
              <Button
                block
                onClick={() => {
                  dispatch({ type: 'switch-account', account: 'real' })
                  dispatch({ type: 'go', screen: 'trade' })
                }}
              >
                Operar con mi cuenta real
              </Button>
            </div>
          ) : (
            !held && (
              <div className="stack-sm">
                <p className="note">No necesitas hacer nada más. Te avisamos cuando esté disponible.</p>
                <Button variant="ghost" className="btn-sm demo-btn" onClick={advance}>
                  <Icon name="next" size={16} /> Avanzar etapa (demo)
                </Button>
              </div>
            )
          )}
        </div>
      </div>
    )
  }

  const fee = DEPOSIT_AMOUNT * CARD_FEE
  return (
    <div className="screen">
      <TopBar title="Depositar" />
      <div className="screen-pad stack-lg">
        <div className="stack-sm">
          <h2 className="title">Tu primer depósito</h2>
          <p className="body-muted">Elige cómo. Te mostramos el costo antes de elegir, no después.</p>
        </div>
        <Segmented
          label="Medio de pago"
          value={method}
          onChange={setMethod}
          options={[
            { value: 'transfer', label: 'Transferencia · gratis' },
            { value: 'card', label: 'Tarjeta · 2,5%' },
          ]}
        />
        {method === 'transfer' ? (
          <>
            <div className="card stack-sm">
              <span className="card-title">Tu cuenta para transferir</span>
              <div className="quote">
                <Row label="Banco" value="Banco de ejemplo" />
                <Row label="Cuenta corriente" value="0012-3456-78" />
                <Row label="A nombre de" value={`Brújula · ${state.fullName}`} />
              </div>
              <Button variant="secondary" onClick={() => dispatch({ type: 'toast', text: 'Datos copiados', tone: 'info' })}>
                <Icon name="copy" size={18} />
                Copiar datos
              </Button>
            </div>
            <p className="why">
              <Icon name="info" size={18} />
              <span>Esta cuenta es solo tuya: cuando llega una transferencia sabemos que es tuya. No hay que enviar comprobantes.</span>
            </p>
            <TrustLink />
            <Button block onClick={() => dispatch({ type: 'patch', patch: { deposit: 'received' } })}>
              Simular transferencia de {formatClp(DEPOSIT_AMOUNT)}
            </Button>
          </>
        ) : (
          <>
            <div className="quote">
              <Row label="Depósito" value={formatClp(DEPOSIT_AMOUNT)} />
              <Row label="Costo de la tarjeta (2,5%)" value={formatClp(fee)} tone="loss" />
              <Row strong label="Llega a tu cuenta" value={formatClp(DEPOSIT_AMOUNT - fee)} />
            </div>
            <p className="note">Con transferencia te ahorras {formatClp(fee)}.</p>
            <Button block variant="secondary" onClick={() => setMethod('transfer')}>
              Mejor transfiero
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

export function Withdraw() {
  const { state, dispatch } = useStore()
  // Withdrawable money is the real account's free margin: equity minus margin in use.
  const available = Math.max(0, state.account === 'real' ? accountView(state).freeMargin : state.realBalance)
  const amount = Math.min(100_000, Math.floor(available / 1000) * 1000)
  const [shared, setShared] = useState(false)

  const advance = () => {
    const next = nextWithdrawal(state)
    if (!next) return
    dispatch({ type: 'patch', patch: { withdrawal: next } })
    if (next === 'arrived') dispatch({ type: 'toast', text: `${formatClp(state.withdrawAmount)} llegaron a tu banco`, tone: 'gain' })
  }

  useEffect(() => {
    if (!nextWithdrawal(state)) return
    const id = window.setTimeout(advance, STEP_MS)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.withdrawal, state.scenarios.withdrawDelay])

  if (state.withdrawal === 'none' && (state.deposit !== 'available' || state.realBalance <= 0)) {
    return (
      <div className="screen">
        <TopBar title="Retirar" />
        <div className="screen-pad empty">
          <span className="empty-icon">
            <Icon name="arrowOut" size={28} />
          </span>
          <p className="title-sm">Aún no tienes plata real para retirar</p>
          <p className="body-muted">Cuando deposites, aquí podrás retirar y seguir cada etapa hora a hora.</p>
          <Button onClick={() => dispatch({ type: 'go', screen: 'deposit' })}>Ir a depositar</Button>
        </div>
      </div>
    )
  }

  if (state.withdrawal === 'none') {
    return (
      <div className="screen">
        <TopBar title="Retirar" />
        <div className="screen-pad stack-lg">
          <div className="balance">
            <span className="body-muted">Puedes retirar</span>
            <span className="balance-value">{formatClp(available)}</span>
            <span className="body-muted">Tu patrimonio menos el margen reservado en operaciones abiertas</span>
          </div>
          <div className="quote">
            <Row label="Monto" value={formatClp(amount)} />
            <Row label="Destino" value="Banco de ejemplo · ****3456" />
            <Row label="Costo" value="$0" />
            <Row label="Llega" value="Normalmente en menos de 4 horas" />
          </div>
          <Button block disabled={amount <= 0} onClick={() => dispatch({ type: 'patch', patch: { withdrawal: 'requested', withdrawAmount: amount, realBalance: state.realBalance - amount } })}>
            Retirar {formatClp(amount)}
          </Button>
          <p className="fineprint">Solo a una cuenta a tu nombre, la misma desde la que depositaste.</p>
        </div>
      </div>
    )
  }

  const order = ['requested', 'approved', 'sent', 'arrived'] as const
  const delayed = state.withdrawal === 'delayed'
  const at = delayed ? 3 : order.indexOf(state.withdrawal as (typeof order)[number])
  const st = (i: number): TrackStep['state'] => (i < at || state.withdrawal === 'arrived' ? 'done' : i === at ? 'current' : 'todo')

  return (
    <div className="screen">
      <TopBar title="Tu retiro" action={<SimTag />} />
      <div className="screen-pad stack-lg">
        <Tracker
          steps={[
            { title: 'Solicitado', detail: '10:02', state: 'done' },
            { title: 'Aprobado', detail: at >= 1 ? '10:41 · revisión automática' : 'Revisando', state: st(1) },
            { title: 'Enviado a tu banco', detail: at >= 2 ? '11:15 · comprobante #BRJ-4821' : 'Pendiente', state: st(2) },
            delayed
              ? { title: 'Tu banco está procesando el abono', detail: 'Retraso estimado de 2 horas', state: 'warn' }
              : { title: 'Llegó a tu cuenta', detail: at >= 3 ? '12:48 · 2 h 46 min en total' : 'Aprox. 13:00', state: st(3) },
          ]}
        />
        {delayed && (
          <AlertCard
            title="Tu plata ya salió de Brújula"
            actions={
              <>
                <Button variant="secondary" className="btn-sm" onClick={() => dispatch({ type: 'toast', text: 'Comprobante #BRJ-4821 (simulado)', tone: 'info' })}>
                  Ver comprobante
                </Button>
                <Button variant="ghost" className="btn-sm" onClick={() => dispatch({ type: 'toast', text: 'Daniela fue avisada', tone: 'info' })}>
                  Avisar a Daniela
                </Button>
              </>
            }
          >
            El retraso está en tu banco, no en nosotros. Si no llega antes de las 15:00, Daniela lo revisa con ellos.
          </AlertCard>
        )}
        {state.withdrawal !== 'arrived' && (
          <Button variant="ghost" className="btn-sm demo-btn" onClick={
              delayed
                ? () => {
                    dispatch({ type: 'patch', patch: { withdrawal: 'arrived' } })
                    dispatch({ type: 'toast', text: `${formatClp(state.withdrawAmount)} llegaron a tu banco`, tone: 'gain' })
                  }
                : advance
            }>
            <Icon name="next" size={16} /> Avanzar etapa (demo)
          </Button>
        )}
        {state.withdrawal === 'arrived' && (
          <div className="card card-accent stack-sm">
            <span className="card-title">
              <Icon name="gift" size={20} /> ¿Conoces a alguien que quiera aprender?
            </span>
            <p>Si se registra con tu enlace y deposita, ambos reciben $20.000 en su cuenta. Sin letra chica: el monto y las condiciones están aquí mismo.</p>
            <Button
              variant="secondary"
              onClick={() => {
                setShared(true)
                dispatch({ type: 'toast', text: 'Enlace copiado', tone: 'info' })
              }}
            >
              <Icon name={shared ? 'check' : 'copy'} size={18} />
              {shared ? 'Enlace copiado' : 'Copiar mi enlace'}
            </Button>
          </div>
        )}
        <Button block variant="ghost" onClick={() => dispatch({ type: 'go', screen: 'home' })}>
          Volver al inicio
        </Button>
      </div>
    </div>
  )
}
