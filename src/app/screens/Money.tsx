// Stages 5 and 8: deposit with visible status (P2) and withdrawal tracking with a referral invite (P5).
import { useEffect, useState } from 'react'
import { formatClp } from '../../shared/format'
import { useStore } from '../store'
import { Button, Icon, Row, Segmented, SimTag, TopBar, Tracker, type TrackStep } from '../ui'

const DEPOSIT_AMOUNT = 300_000
const CARD_FEE = 0.025

export function Deposit() {
  const { state, dispatch } = useStore()
  const [method, setMethod] = useState<'transfer' | 'card'>('transfer')
  const [copied, setCopied] = useState(false)

  // The simulated bank flow advances by itself: received → matched → available.
  useEffect(() => {
    if (state.deposit === 'none' || state.deposit === 'available') return
    const next = state.deposit === 'received' ? 'matched' : 'available'
    const id = window.setTimeout(() => {
      dispatch({
        type: 'patch',
        patch: next === 'available' ? { deposit: 'available', realBalance: state.realBalance + DEPOSIT_AMOUNT } : { deposit: next },
      })
    }, 2600)
    return () => window.clearTimeout(id)
  }, [state.deposit, state.realBalance, dispatch])

  if (state.identity !== 'approved') {
    return (
      <div className="screen">
        <TopBar title="Depositar" />
        <div className="screen-pad empty">
          <Icon name="shield" size={32} />
          <p className="title-sm">Primero verifica tu identidad</p>
          <p className="body-muted">Es obligatorio antes de recibir plata real. Son tres pasos y puedes seguir practicando mientras tanto.</p>
          <Button onClick={() => dispatch({ type: 'go', screen: 'verify' })}>Verificar mi identidad</Button>
        </div>
      </div>
    )
  }

  if (state.deposit !== 'none') {
    const order = ['received', 'matched', 'available'] as const
    const at = order.indexOf(state.deposit)
    const stateOf = (i: number): TrackStep['state'] => (i < at || state.deposit === 'available' ? 'done' : i === at ? 'current' : 'todo')
    return (
      <div className="screen">
        <TopBar title="Tu depósito" action={<SimTag />} />
        <div className="screen-pad stack-lg">
          <div className="balance">
            <span className="body-muted">Transferiste</span>
            <span className="balance-value">{formatClp(DEPOSIT_AMOUNT)}</span>
            <span className="body-muted">Desde Banco de ejemplo a tu cuenta personal Brújula</span>
          </div>
          <Tracker
            steps={[
              { title: 'Recibimos tu transferencia', detail: '10:42', state: 'done' },
              { title: 'La asociamos a tu cuenta', detail: at >= 1 ? '10:58 · sin comprobante, por tu número de cuenta' : 'En curso', state: stateOf(1) },
              { title: 'Disponible para operar', detail: state.deposit === 'available' ? '11:01' : 'En unos minutos', state: stateOf(2) },
            ]}
          />
          {state.deposit === 'available' ? (
            <Button
              block
              onClick={() => {
                dispatch({ type: 'patch', patch: { account: 'real' } })
                dispatch({ type: 'go', screen: 'trade' })
              }}
            >
              Operar con mi cuenta real
            </Button>
          ) : (
            <p className="note">No necesitas hacer nada más. Te avisamos cuando esté disponible.</p>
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
                <Row label="A nombre de" value={`Brújula · ${state.name} Rojas`} />
              </div>
              <Button
                variant="secondary"
                onClick={() => {
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1600)
                }}
              >
                <Icon name={copied ? 'check' : 'copy'} size={18} />
                {copied ? 'Copiado' : 'Copiar datos'}
              </Button>
            </div>
            <p className="why">
              <Icon name="info" size={18} />
              <span>Esta cuenta es solo tuya: cuando llega una transferencia sabemos que es tuya. No hay que enviar comprobantes.</span>
            </p>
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
  const balance = state.realBalance
  const available = Math.max(0, balance - (state.position?.margin ?? 0))
  const amount = Math.min(100_000, Math.floor(available / 1000) * 1000)
  const [shared, setShared] = useState(false)

  useEffect(() => {
    if (state.withdrawal === 'none' || state.withdrawal === 'arrived') return
    const order = ['requested', 'approved', 'sent', 'arrived'] as const
    const next = order[order.indexOf(state.withdrawal) + 1]
    const id = window.setTimeout(() => dispatch({ type: 'patch', patch: { withdrawal: next } }), 2200)
    return () => window.clearTimeout(id)
  }, [state.withdrawal, dispatch])

  if (state.deposit !== 'available' || balance <= 0) {
    return (
      <div className="screen">
        <TopBar title="Retirar" />
        <div className="screen-pad empty">
          <Icon name="arrowOut" size={32} />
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
            <span className="body-muted">Tu saldo menos el margen reservado en operaciones abiertas</span>
          </div>
          <div className="quote">
            <Row label="Monto" value={formatClp(amount)} />
            <Row label="Destino" value="Banco de ejemplo · ****3456" />
            <Row label="Costo" value="$0" />
            <Row label="Llega" value="Normalmente en menos de 4 horas" />
          </div>
          <Button block disabled={amount <= 0} onClick={() => dispatch({ type: 'patch', patch: { withdrawal: 'requested', realBalance: balance - amount } })}>
            Retirar {formatClp(amount)}
          </Button>
          <p className="fineprint">Solo a una cuenta a tu nombre, la misma desde la que depositaste.</p>
        </div>
      </div>
    )
  }

  const order = ['requested', 'approved', 'sent', 'arrived'] as const
  const at = order.indexOf(state.withdrawal)
  const st = (i: number): TrackStep['state'] => (i < at || state.withdrawal === 'arrived' ? 'done' : i === at ? 'current' : 'todo')

  return (
    <div className="screen">
      <TopBar title="Tu retiro" action={<SimTag />} />
      <div className="screen-pad stack-lg">
        <Tracker
          steps={[
            { title: 'Solicitado', detail: '10:02', state: 'done' },
            { title: 'Aprobado', detail: at >= 1 ? '10:41 · revisión automática' : 'Revisando', state: st(1) },
            { title: 'Enviado a tu banco', detail: at >= 2 ? '11:15' : 'Pendiente', state: st(2) },
            { title: 'Llegó a tu cuenta', detail: at >= 3 ? '12:48 · 2 h 46 min en total' : 'Aprox. 13:00', state: st(3) },
          ]}
        />
        {state.withdrawal === 'arrived' && (
          <div className="card card-accent stack-sm">
            <span className="card-title">
              <Icon name="gift" size={20} /> ¿Conoces a alguien que quiera aprender?
            </span>
            <p>
              Si se registra con tu enlace y deposita, ambos reciben $20.000 en su cuenta. Sin letra chica: el monto y las condiciones están aquí mismo.
            </p>
            <Button variant="secondary" onClick={() => setShared(true)}>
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
