// Stages 2–3: evaluate trust and sign up in one minute (hypotheses P5 and P2).
import { motion } from 'motion/react'
import { useState } from 'react'
import { formatClp } from '../../shared/format'
import { Button, Icon, InstrumentBadge, Segmented, TopBar } from '../ui'
import { Lockup } from '../../shared/brand'
import { countryName, useStore, type Country } from '../store'

const rise = (i: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.32, delay: 0.08 + i * 0.07, ease: [0.23, 1, 0.32, 1] as const },
})

/** The promise of the product in one card: you type a loss in pesos, the stop follows. */
function RiskPreview() {
  return (
    <motion.div className="risk-preview" {...rise(2)} aria-label="Ejemplo: arriesgas 20.000 pesos y el stop loss se calcula solo">
      <div className="risk-preview-head">
        <InstrumentBadge symbol="USD/CLP" size={28} />
        <span>
          <span className="risk-preview-symbol">USD/CLP</span>
          <span className="risk-preview-sub">Compra · ejemplo</span>
        </span>
      </div>
      <div className="risk-preview-row">
        <span>Arriesgas</span>
        <strong>{formatClp(20_000)}</strong>
      </div>
      <div className="risk-preview-line" aria-hidden="true">
        <span className="risk-preview-track" />
        <motion.span className="risk-preview-stop" initial={{ y: -10 }} animate={{ y: 0 }} transition={{ delay: 0.6, type: 'spring', stiffness: 260, damping: 18 }}>
          Stop 944,75
        </motion.span>
      </div>
      <div className="risk-preview-row">
        <span>Nunca pierdes más de</span>
        <strong className="tone-loss">{formatClp(19_780)}</strong>
      </div>
    </motion.div>
  )
}

export function Welcome() {
  const { state, dispatch } = useStore()
  return (
    <div className="screen screen-welcome">
      <motion.div className="welcome-top" {...rise(0)}>
        <Lockup size="lg" />
      </motion.div>
      <div className="welcome-body">
        <motion.h1 className="display" {...rise(1)}>
          Aprende a operar sin arriesgar de más.
        </motion.h1>
        <RiskPreview />
        <motion.p className="lead" {...rise(3)}>
          {state.country === 'cl' ? 'Practica con $500.000 simulados' : 'Practica con saldo simulado'}, verifica tu identidad cuando quieras depositar y ve
          siempre tu límite en pesos antes de operar.
        </motion.p>
      </div>
      <motion.div className="welcome-actions" {...rise(4)}>
        <Button block next onClick={() => dispatch({ type: 'go', screen: 'signup' })}>
          Crear cuenta de práctica
        </Button>
        <Button block variant="secondary" onClick={() => dispatch({ type: 'go', screen: 'trust' })}>
          <Icon name="shield" size={18} />
          ¿Con quién estoy operando?
        </Button>
        <p className="fineprint">Los CFD son productos apalancados: la mayoría de las cuentas minoristas pierde dinero. Prototipo con datos simulados.</p>
      </motion.div>
    </div>
  )
}

const COUNTRIES: { value: Country; label: string }[] = [
  { value: 'cl', label: 'Chile' },
  { value: 'mx', label: 'México' },
  { value: 'pe', label: 'Perú' },
  { value: 'uy', label: 'Uruguay' },
]

const DOMAINS: Record<Country, string> = { cl: 'cl', mx: 'mx', pe: 'pe', uy: 'uy' }

/** "Martín Silva" → "martin": ASCII only, so the prefilled address passes email validation. */
const emailLocal = (fullName: string) =>
  fullName
    .split(' ')[0]
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '') || 'camila'

export function SignUp() {
  const { state, dispatch } = useStore()
  const [name, setName] = useState(state.fullName)
  const [email, setEmail] = useState(`${emailLocal(state.fullName)}@ejemplo.${DOMAINS[state.country]}`)
  const [country, setCountry] = useState<Country>(state.country)
  const [creating, setCreating] = useState(false)
  const nameOk = name.trim().length >= 2

  const submit = () => {
    if (!nameOk) return
    setCreating(true)
    window.setTimeout(() => {
      dispatch({ type: 'patch', patch: { fullName: name.trim(), country, accountLoading: true } })
      dispatch({ type: 'go', screen: 'home' })
    }, 800)
  }

  return (
    <div className="screen">
      <TopBar title="Crear cuenta" />
      <div className="screen-pad stack-lg">
        <div className="stack-sm">
          <h2 className="title">Un minuto y estás practicando</h2>
          <p className="body-muted">Solo pedimos esto. Tu carnet y tu banco recién cuando quieras depositar plata real.</p>
        </div>
        <form
          className="stack-md"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <label className="field">
            <span className="field-label">Nombre y apellido</span>
            <input className={`input${nameOk ? '' : ' is-invalid'}`} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" aria-invalid={!nameOk} />
            {!nameOk && <span className="field-error">Escribe tu nombre para que tu ejecutiva sepa cómo llamarte.</span>}
          </label>
          <label className="field">
            <span className="field-label">Correo</span>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
            <span className="field-hint">Te enviaríamos un código para entrar. En el prototipo no se envía nada.</span>
          </label>
          <div className="field">
            <span className="field-label">País</span>
            <Segmented label="País" options={COUNTRIES} value={country} onChange={setCountry} />
            <span className="field-hint">Define qué entidad te atiende y qué documentos se piden en {countryName(country)}.</span>
          </div>
          <Button block next type="submit" loading={creating} disabled={!nameOk}>
            {creating ? 'Creando tu cuenta…' : 'Crear cuenta de práctica'}
          </Button>
        </form>
      </div>
    </div>
  )
}
