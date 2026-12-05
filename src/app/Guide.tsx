// Presenter guide: a six-beat demo script with hotkeys, what each screen proves, free exploration and edge cases.
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { metaFor, SCREENS } from './screens'
import { useStore, type Action, type Scenarios, type ScreenId } from './store'
import { Icon } from './ui'

interface Beat {
  title: string
  hypothesis: string
  cue: string
  run: (dispatch: (a: Action) => void) => void
}

const jumpTo = (screen: ScreenId): Action => ({ type: 'jump', screen })

const BEATS: Beat[] = [
  {
    title: 'Confianza antes de entrar',
    hypothesis: 'P5',
    cue: 'Toca «¿Con quién estoy operando?» antes de registrarte: entidad, regulador y dónde queda la plata.',
    run: (d) => {
      d({ type: 'preset', preset: 'start' })
    },
  },
  {
    title: 'Practicar sin papeles',
    hypothesis: 'P2',
    cue: 'Crea la cuenta: solo nombre, correo y país. Nada de carnet ni banco todavía.',
    run: (d) => {
      d({ type: 'preset', preset: 'start' })
      d(jumpTo('signup'))
    },
  },
  {
    title: 'Orden en pesos',
    hypothesis: 'P1',
    cue: 'Escribe cuánto estás dispuesto a perder y arrastra la línea roja: la pérdida máxima cambia antes de confirmar.',
    run: (d) => {
      d({ type: 'preset', preset: 'start' })
      d({ type: 'patch', patch: { symbol: 'USD/CLP' } })
      d(jumpTo('trade'))
    },
  },
  {
    title: 'Alerta protectora',
    hypothesis: 'P4',
    cue: 'El precio cae solo. Espera la notificación y toca «Cerrar la mitad» o mueve el stop.',
    run: (d) => {
      d({ type: 'preset', preset: 'real-open' })
      d({ type: 'drop' })
    },
  },
  {
    title: 'Copiloto y ejecutiva',
    hypothesis: 'P3',
    cue: 'Pregunta «¿Compro dólares hoy?»: se niega a recomendar y te pasa con Daniela con un resumen.',
    run: (d) => d(jumpTo('copilot')),
  },
  {
    title: 'Verificar, depositar y retirar',
    hypothesis: 'P2 · P5',
    cue: 'Cada etapa con su hora. «Avanzar etapa» acelera la espera si vas corto de tiempo.',
    run: (d) => {
      d({ type: 'preset', preset: 'start' })
      d(jumpTo('verify'))
    },
  },
]

const EDGE_CASES: { key: keyof Scenarios; title: string; detail: string; go: Action[] }[] = [
  {
    key: 'kycGlare',
    title: 'Foto del carnet con reflejo',
    detail: 'La primera lectura falla con un diagnóstico preciso',
    go: [{ type: 'patch', patch: { identity: 'none' } }, jumpTo('verify')],
  },
  {
    key: 'thirdParty',
    title: 'Transferencia desde cuenta de tercero',
    detail: 'Queda retenida y se explica la devolución',
    go: [{ type: 'patch', patch: { identity: 'approved', deposit: 'none' } }, jumpTo('deposit')],
  },
  {
    key: 'withdrawDelay',
    title: 'Retiro con retraso del banco',
    detail: 'El seguimiento muestra dónde está la plata',
    go: [{ type: 'preset', preset: 'real-open' }, { type: 'close' }, jumpTo('withdraw')],
  },
  {
    key: 'marketClosed',
    title: 'Mercado cerrado',
    detail: 'Cobre y S&P 500 no aceptan órdenes',
    go: [{ type: 'patch', patch: { symbol: 'S&P 500' } }, jumpTo('trade')],
  },
]

export function Guide({ onNavigate }: { onNavigate?: () => void }) {
  const { state, dispatch } = useStore()
  const current = metaFor(state.screen)
  const [beat, setBeat] = useState(-1)

  const runBeat = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(BEATS.length - 1, i))
      setBeat(next)
      BEATS[next].run(dispatch)
      onNavigate?.()
    },
    [dispatch, onNavigate],
  )

  const alertNow = useCallback(() => {
    if (!state.position || state.account !== 'real') dispatch({ type: 'preset', preset: 'real-open' })
    dispatch({ type: 'drop' })
    onNavigate?.()
  }, [state.position, state.account, dispatch, onNavigate])

  // Keyboard script for a live presentation; ignored while typing in a field.
  useEffect(() => {
    if (onNavigate) return
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight') runBeat(beat + 1)
      else if (e.key === 'ArrowLeft') runBeat(beat - 1)
      else if (/^[1-6]$/.test(e.key)) runBeat(Number(e.key) - 1)
      else if (e.key.toLowerCase() === 'r') {
        setBeat(-1)
        dispatch({ type: 'preset', preset: 'start' })
      } else if (e.key.toLowerCase() === 'm') alertNow()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [beat, runBeat, alertNow, dispatch, onNavigate])

  const active = beat >= 0 ? BEATS[beat] : null

  return (
    <div className="guide">
      <div className="guide-head">
        <a className="guide-back" href="#/">
          <Icon name="back" size={18} /> Volver a la presentación
        </a>
        <h1 className="guide-title">Brújula, el prototipo</h1>
        <p className="guide-lead">Un camino completo, del registro a la primera operación, con las capas que lo sostienen. Todo es simulado.</p>
      </div>

      <section className="guide-script" aria-label="Guion de la demo">
        <div className="guide-script-head">
          <h2 className="guide-h">Guion de la demo</h2>
          <span className="guide-step-count">{beat >= 0 ? `${beat + 1} de ${BEATS.length}` : `${BEATS.length} pasos`}</span>
        </div>
        <ol className="guide-beats">
          {BEATS.map((b, i) => (
            <li key={b.title}>
              <button className={`guide-beat${i === beat ? ' is-on' : ''}${i < beat ? ' is-past' : ''}`} onClick={() => runBeat(i)}>
                <span className="guide-beat-n">{i + 1}</span>
                <span className="guide-beat-title">{b.title}</span>
                <span className="guide-item-meta">{b.hypothesis}</span>
              </button>
            </li>
          ))}
        </ol>
        <AnimatePresence mode="wait" initial={false}>
          {active && (
            <motion.p
              key={beat}
              className="guide-cue"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            >
              {active.cue}
            </motion.p>
          )}
        </AnimatePresence>
        <div className="guide-stepper">
          <button className="guide-btn guide-btn-quiet" onClick={() => runBeat(beat - 1)} disabled={beat <= 0}>
            <Icon name="back" size={16} /> Anterior
          </button>
          <button className="guide-btn" onClick={() => runBeat(beat + 1)} disabled={beat >= BEATS.length - 1}>
            {beat < 0 ? 'Empezar' : 'Siguiente'} <Icon name="chevron" size={16} />
          </button>
        </div>
        {!onNavigate && (
          <p className="guide-keys">
            <Icon name="keyboard" size={14} /> <kbd>←</kbd> <kbd>→</kbd> pasos · <kbd>1</kbd>–<kbd>6</kbd> saltar · <kbd>M</kbd> alerta · <kbd>R</kbd> reiniciar
          </p>
        )}
      </section>

      {current && (
        <section className="guide-now" aria-live="polite">
          <div className="guide-now-meta">
            <span className="guide-badge">{current.hypothesis}</span>
            <span>{current.stage}</span>
          </div>
          <h2 className="guide-now-title">{current.title}</h2>
          <p>{current.proves}</p>
          <p className="guide-frictions">Fricciones que ataca: {current.frictions}</p>
        </section>
      )}

      <details className="guide-more">
        <summary>
          Casos borde <Icon name="chevronDown" size={16} />
        </summary>
        <ul className="guide-list">
          {EDGE_CASES.map((c) => (
            <li key={c.key}>
              <button
                className={`guide-item${state.scenarios[c.key] ? ' is-on' : ''}`}
                onClick={() => {
                  c.go.forEach((a) => dispatch(a))
                  dispatch({ type: 'scenario', key: c.key, value: true })
                  onNavigate?.()
                }}
              >
                <span>
                  <span className="guide-item-title">{c.title}</span>
                  <span className="guide-item-detail">{c.detail}</span>
                </span>
                <span className="guide-item-meta">{state.scenarios[c.key] ? 'Activo' : 'Mostrar'}</span>
              </button>
            </li>
          ))}
        </ul>
        {Object.values(state.scenarios).some(Boolean) && (
          <button
            className="guide-btn guide-btn-quiet"
            onClick={() => (Object.keys(state.scenarios) as (keyof Scenarios)[]).forEach((k) => dispatch({ type: 'scenario', key: k, value: false }))}
          >
            Desactivar casos borde
          </button>
        )}
      </details>

      <details className="guide-more">
        <summary>
          Explorar pantallas <Icon name="chevronDown" size={16} />
        </summary>
        <ul className="guide-list">
          {SCREENS.map((s) => (
            <li key={s.id}>
              <button
                className={`guide-item${state.screen === s.id ? ' is-on' : ''}`}
                onClick={() => {
                  dispatch(jumpTo(s.id))
                  onNavigate?.()
                }}
              >
                <span className="guide-item-title">{s.title}</span>
                <span className="guide-item-meta">{s.hypothesis}</span>
              </button>
            </li>
          ))}
        </ul>
      </details>

      <p className="guide-fine">
        Concepto de un equipo para el Capitaria App Challenge 2026. No es un producto de Capitaria ni está afiliado a la empresa. Los CFD son productos
        apalancados y la mayoría de las cuentas minoristas pierde dinero.
      </p>
    </div>
  )
}
