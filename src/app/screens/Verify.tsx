// Stage 4: guided identity verification per country, with simulated document reading (hypothesis P2).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { countryName, useStore, type Country } from '../store'
import { AlertCard, Button, Icon, Row, SimTag, SuccessCheck, TopBar } from '../ui'

const DOCS: Record<Country, { doc: string; idLabel: string; idValue: string; law: string }> = {
  cl: { doc: 'Carnet de identidad', idLabel: 'RUN', idValue: '12.345.678-5', law: 'la ley chilena contra el lavado de activos obliga a conocer a cada cliente' },
  mx: { doc: 'Credencial INE', idLabel: 'CURP', idValue: 'ROJC900101MDFXXX09', law: 'la regulación mexicana obliga a identificar a cada cliente' },
  pe: { doc: 'DNI', idLabel: 'DNI', idValue: '45678912', law: 'la regulación peruana obliga a identificar a cada cliente' },
  uy: { doc: 'Cédula de identidad', idLabel: 'CI', idValue: '4.567.891-2', law: 'la regulación uruguaya obliga a identificar a cada cliente' },
}

type Step = 0 | 1 | 2 | 3

export function Verify() {
  const { state, dispatch } = useStore()
  const doc = DOCS[state.country]
  const [step, setStep] = useState<Step>(state.identity === 'none' ? 0 : 3)
  const [scan, setScan] = useState<'idle' | 'scanning' | 'glare' | 'read'>('idle')
  const [attempts, setAttempts] = useState(0)
  const [selfie, setSelfie] = useState<'idle' | 'checking' | 'ok'>('idle')

  useEffect(() => {
    if (scan !== 'scanning') return
    // With the glare scenario on, the first photo fails with a precise diagnosis.
    const id = window.setTimeout(() => setScan(state.scenarios.kycGlare && attempts === 1 ? 'glare' : 'read'), 1400)
    return () => window.clearTimeout(id)
  }, [scan, attempts, state.scenarios.kycGlare])

  useEffect(() => {
    if (selfie !== 'checking') return
    const id = window.setTimeout(() => setSelfie('ok'), 1100)
    return () => window.clearTimeout(id)
  }, [selfie])

  // After submission the review "approves" itself, so the demo keeps moving.
  useEffect(() => {
    if (state.identity !== 'review') return
    const id = window.setTimeout(() => dispatch({ type: 'patch', patch: { identity: 'approved' } }), 3000)
    return () => window.clearTimeout(id)
  }, [state.identity, dispatch])

  const titles = ['Tus datos', doc.doc, 'Una selfie']

  return (
    <div className="screen">
      <TopBar title="Verificar identidad" action={<SimTag />} />
      {step < 3 && (
        <div className="screen-pad stack-sm">
          <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1} aria-label={`Paso ${step + 1} de 3`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`progress-seg${i <= step ? ' is-on' : ''}`} />
            ))}
          </div>
          <p className="body-muted">
            Paso {step + 1} de 3 · {titles[step]}
          </p>
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          className="screen-pad stack-lg"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
        >
          {step === 0 && (
            <>
              <div className="stack-sm">
                <h2 className="title">Confirma tus datos</h2>
                <p className="body-muted">Los tomamos de tu registro. Corrige lo que no esté bien.</p>
              </div>
              <div className="quote">
                <Row label="Nombre" value={`${state.fullName}`} />
                <Row label="País" value={countryName(state.country)} />
                <Row label="Fecha de nacimiento" value="01-01-1990" />
                <Row label="Ocupación" value="Ingeniería civil" />
              </div>
              <Why text={`Lo pedimos porque ${doc.law} (KYC). No lo usamos para venderte nada.`} />
              <Button block next onClick={() => setStep(1)}>
                Están bien
              </Button>
            </>
          )}

          {step === 1 && (
            <>
              <div className="stack-sm">
                <h2 className="title">Foto de tu {doc.doc.toLowerCase()}</h2>
                <p className="body-muted">Por delante, sobre una superficie lisa. Leemos los datos por ti.</p>
              </div>
              <div className={`scan is-${scan}`}>
                {scan === 'glare' && <span className="scan-glare" aria-hidden="true" />}
                <div className="scan-card">
                  <Icon name="id" size={40} />
                  <div className="scan-lines">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
                {scan === 'scanning' && <span className="scan-beam" aria-hidden="true" />}
              </div>
              {scan === 'read' ? (
                <div className="quote" aria-live="polite">
                  <Row label={doc.idLabel} value={doc.idValue} />
                  <Row label="Nombre" value={`${state.fullName}`} />
                  <Row label="Vence" value="2031" />
                  <Row label="Lectura" value="Clara, sin reflejos" tone="gain" />
                </div>
              ) : scan === 'glare' ? (
                <AlertCard title={`Detectamos un reflejo sobre tu ${doc.idLabel}`}>Inclina el documento unos 15° y evita la luz directa. No tienes que empezar de nuevo.</AlertCard>
              ) : (
                <p className="body-muted" aria-live="polite">
                  {scan === 'scanning' ? 'Leyendo el documento…' : 'Tu foto no sale de tu teléfono en el prototipo.'}
                </p>
              )}
              {scan === 'read' ? (
                <Button block next onClick={() => setStep(2)}>
                  Continuar
                </Button>
              ) : (
                <Button
                  block
                  onClick={() => {
                    setAttempts((a) => a + 1)
                    setScan('scanning')
                  }}
                  loading={scan === 'scanning'}
                >
                  {scan === 'scanning' ? 'Leyendo…' : scan === 'glare' ? 'Volver a sacar la foto' : 'Simular foto del documento'}
                </Button>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <div className="stack-sm">
                <h2 className="title">Una selfie para confirmar que eres tú</h2>
                <p className="body-muted">La comparamos con la foto de tu documento.</p>
              </div>
              <div className={`selfie is-${selfie}`}>
                <Icon name="person" size={56} />
              </div>
              <Why text="Evita que alguien abra una cuenta a tu nombre con tu documento." />
              {selfie === 'ok' ? (
                <Button
                  block
                  onClick={() => {
                    dispatch({ type: 'patch', patch: { identity: 'review' } })
                    setStep(3)
                  }}
                >
                  Enviar a revisión
                </Button>
              ) : (
                <Button block onClick={() => setSelfie('checking')} loading={selfie === 'checking'}>
                  {selfie === 'checking' ? 'Comparando…' : 'Simular selfie'}
                </Button>
              )}
            </>
          )}

          {step === 3 && (
            <div className="done-state">
              {state.identity === 'approved' ? (
                <SuccessCheck />
              ) : (
                <span className="done-icon">
                  <span className="spinner spinner-lg" aria-hidden="true" />
                </span>
              )}
              <h2 className="title">{state.identity === 'approved' ? 'Identidad verificada' : 'Estamos revisando'}</h2>
              <p className="body-muted">
                {state.identity === 'approved'
                  ? 'Ya puedes hacer tu primer depósito. Tu cuenta de práctica sigue disponible.'
                  : 'Suele tomar unos minutos. Mientras tanto, puedes seguir practicando.'}
              </p>
              <Button block next onClick={() => dispatch({ type: 'go', screen: state.identity === 'approved' ? 'deposit' : 'trade' })}>
                {state.identity === 'approved' ? 'Hacer mi primer depósito' : 'Seguir practicando'}
              </Button>
              {state.identity === 'review' ? (
                <Button block variant="ghost" className="btn-sm demo-btn" onClick={() => dispatch({ type: 'patch', patch: { identity: 'approved' } })}>
                  <Icon name="next" size={16} /> Aprobar ahora (demo)
                </Button>
              ) : (
                <Button
                  block
                  variant="ghost"
                  className="btn-sm demo-btn"
                  onClick={() => {
                    dispatch({ type: 'patch', patch: { identity: 'none' } })
                    setScan('idle')
                    setSelfie('idle')
                    setAttempts(0)
                    setStep(0)
                  }}
                >
                  <Icon name="reset" size={16} /> Simular de nuevo
                </Button>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function Why({ text }: { text: string }) {
  return (
    <p className="why">
      <Icon name="info" size={18} />
      <span>{text}</span>
    </p>
  )
}
