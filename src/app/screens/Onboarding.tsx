// Stages 2–3: evaluate trust and sign up in one minute (hypotheses P5 and P2).
import { useState } from 'react'
import { Button, Icon, Mark, Segmented, TopBar } from '../ui'
import { countryName, useStore, type Country } from '../store'

export function Welcome() {
  const { state, dispatch } = useStore()
  return (
    <div className="screen screen-welcome">
      <div className="welcome-top">
        <Mark size={40} />
        <span className="wordmark">Brújula</span>
      </div>
      <div className="welcome-body">
        <h1 className="display">Aprende a operar sin arriesgar de más.</h1>
        <p className="lead">
          Practica con {state.country === 'cl' ? '$500.000' : 'un saldo'} simulados, verifica tu identidad cuando quieras depositar y ve siempre, en
          pesos, cuánto puedes perder.
        </p>
      </div>
      <div className="welcome-actions">
        <Button block onClick={() => dispatch({ type: 'go', screen: 'signup' })}>
          Crear cuenta de práctica
        </Button>
        <Button block variant="secondary" onClick={() => dispatch({ type: 'go', screen: 'trust' })}>
          <Icon name="shield" size={18} />
          ¿Con quién estoy operando?
        </Button>
        <p className="fineprint">
          Los CFD son productos apalancados: la mayoría de las cuentas minoristas pierde dinero. Prototipo con datos simulados.
        </p>
      </div>
    </div>
  )
}

const COUNTRIES: { value: Country; label: string }[] = [
  { value: 'cl', label: 'Chile' },
  { value: 'mx', label: 'México' },
  { value: 'pe', label: 'Perú' },
  { value: 'uy', label: 'Uruguay' },
]

export function SignUp() {
  const { state, dispatch } = useStore()
  const [name, setName] = useState(state.name === 'Camila' ? 'Camila Rojas' : state.name)
  const [email, setEmail] = useState(`${state.name.toLowerCase().split(' ')[0] || 'camila'}@ejemplo.cl`)
  const [country, setCountry] = useState<Country>(state.country)
  const [creating, setCreating] = useState(false)

  const submit = () => {
    setCreating(true)
    window.setTimeout(() => {
      dispatch({ type: 'patch', patch: { name: name.split(' ')[0] || 'Camila', country } })
      dispatch({ type: 'go', screen: 'home' })
    }, 700)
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
            <span className="field-label">Nombre</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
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
          <Button block type="submit" disabled={creating} aria-busy={creating}>
            {creating ? <span className="spinner" aria-label="Creando tu cuenta" /> : 'Crear cuenta de práctica'}
          </Button>
        </form>
      </div>
    </div>
  )
}
