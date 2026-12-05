// The phone: status bar, animated screen stack, tab bar, the margin alert banner and sheet (P4).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { formatClp, formatNumber } from '../shared/format'
import { accountView, TABS, useStore, type ScreenId } from './store'
import { Account, Executive } from './screens/Account'
import { Copilot } from './screens/Copilot'
import { Home } from './screens/Home'
import { Journal } from './screens/Journal'
import { Deposit, Withdraw } from './screens/Money'
import { SignUp, Welcome } from './screens/Onboarding'
import { PositionScreen, Trade } from './screens/Trade'
import { Trust } from './screens/Trust'
import { Verify } from './screens/Verify'
import { Button, Icon, Mark, Sheet, type IconName } from './ui'

const SCREEN_COMPONENTS: Record<ScreenId, () => ReactNode> = {
  welcome: Welcome,
  signup: SignUp,
  home: Home,
  trade: Trade,
  position: PositionScreen,
  copilot: Copilot,
  account: Account,
  verify: Verify,
  deposit: Deposit,
  withdraw: Withdraw,
  trust: Trust,
  journal: Journal,
  executive: Executive,
}

const TAB_META: Record<string, { label: string; icon: IconName }> = {
  home: { label: 'Inicio', icon: 'home' },
  trade: { label: 'Operar', icon: 'trade' },
  copilot: { label: 'Copiloto', icon: 'chat' },
  account: { label: 'Cuenta', icon: 'user' },
}

const variants = {
  enter: (nav: string) => (nav === 'tab' ? { opacity: 0, y: 4 } : { x: nav === 'push' ? '100%' : '-28%', opacity: nav === 'push' ? 1 : 0.6, y: 0 }),
  center: { x: 0, y: 0, opacity: 1 },
  exit: (nav: string) => (nav === 'tab' ? { opacity: 0, y: 0 } : { x: nav === 'push' ? '-28%' : '100%', opacity: nav === 'push' ? 0.6 : 1 }),
}

/** Transient confirmation above the tab bar. One at a time; a new toast replaces the old one. */
function ToastHost() {
  const { state, dispatch } = useStore()
  const toast = state.toast
  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => dispatch({ type: 'patch', patch: { toast: null } }), 2600)
    return () => window.clearTimeout(id)
  }, [toast, dispatch])
  return (
    <div className={`toast-host${TABS.includes(state.screen) ? ' above-tabs' : ''}`} aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className={`toast is-${toast.tone ?? 'info'}`}
            initial={{ y: 24, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 12, opacity: 0, transition: { duration: 0.16 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={() => dispatch({ type: 'patch', patch: { toast: null } })}
          >
            <Icon name={toast.tone === 'gain' ? 'check' : toast.tone === 'loss' ? 'down' : 'info'} size={16} />
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Launch splash, as a native app shows before its first screen. */
function Splash() {
  const [show, setShow] = useState(true)
  useEffect(() => {
    const id = window.setTimeout(() => setShow(false), 950)
    return () => window.clearTimeout(id)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="splash" exit={{ opacity: 0, transition: { duration: 0.22 } }} aria-hidden="true">
          <motion.span initial={{ scale: 0.86, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
            <Mark size={72} animated />
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Phone({ onOpenGuide }: { onOpenGuide?: () => void }) {
  const { state, dispatch } = useStore()
  const Screen = SCREEN_COMPONENTS[state.screen]
  const showTabs = TABS.includes(state.screen)
  const view = accountView(state)

  // The push banner shows for a few seconds, like a real notification; the alert itself stays active.
  const [banner, setBanner] = useState(false)
  useEffect(() => {
    if (state.alert !== 'margin') {
      setBanner(false)
      return
    }
    setBanner(true)
    const id = window.setTimeout(() => setBanner(false), 7000)
    return () => window.clearTimeout(id)
  }, [state.alert])

  return (
    <div className="phone-screen">
      <div className="statusbar">
        <span>9:41</span>
        <span className="statusbar-right">
          {onOpenGuide && (
            <button className="guide-pill" onClick={onOpenGuide}>
              <Icon name="guide" size={14} /> Guía
            </button>
          )}
          <span className="statusbar-proto">Prototipo</span>
        </span>
      </div>

      <div className="stack-viewport">
        <AnimatePresence initial={false} custom={state.nav} mode="popLayout">
          <motion.div
            key={state.screen}
            className="stack-layer"
            custom={state.nav}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: state.nav === 'tab' ? 0.15 : state.nav === 'push' ? 0.32 : 0.28, ease: [0.32, 0.72, 0, 1] }}
          >
            <Screen />
          </motion.div>
        </AnimatePresence>
      </div>

      {showTabs && (
        <nav className="tabbar" aria-label="Secciones">
          {TABS.map((t) => (
            <button
              key={t}
              className={`tab${state.screen === t ? ' is-on' : ''}`}
              aria-current={state.screen === t ? 'page' : undefined}
              onClick={() => dispatch({ type: 'go', screen: t })}
            >
              {state.screen === t && <motion.span layoutId="tab-indicator" className="tab-indicator" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <Icon name={TAB_META[t].icon} strokeWidth={state.screen === t ? 2.25 : 1.75} />
              <span>{TAB_META[t].label}</span>
              {t === 'home' && state.alert && state.screen !== 'home' && <span className="tab-dot" aria-label="alerta activa" />}
            </button>
          ))}
        </nav>
      )}

      <AnimatePresence>
        {banner && state.alert === 'margin' && !state.alertSheet && (
          <motion.button
            className="push"
            initial={{ y: -120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -120, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.5, bounce: 0.2 }}
            onClick={() => {
              setBanner(false)
              dispatch({ type: 'patch', patch: { alertSheet: true } })
            }}
          >
            <span className="push-icon">
              <Icon name="alert" size={18} />
            </span>
            <span className="push-text">
              <span className="push-title">Tu nivel de margen bajó a {formatNumber(view.marginLevel)}%</span>
              <span className="push-body">Bajo 100% hay margin call. Toca para ver tus dos salidas.</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <Sheet open={state.alertSheet} onClose={() => dispatch({ type: 'patch', patch: { alertSheet: false } })} title="Tu cuenta está cerca del límite">
        <div className="stack-md">
          <p>
            Tu operación va perdiendo {formatClp(Math.abs(view.pnl))}. Te quedan {formatClp(Math.max(0, view.freeMargin))} de margen libre y tu nivel de
            margen es {formatNumber(view.marginLevel)}%. Si baja de 100%, la empresa puede cerrar tus operaciones.
          </p>
          <div className="stack-sm">
            <Button
              block
              onClick={() => {
                const realized = view.pnl / 2
                dispatch({ type: 'close-half' })
                dispatch({ type: 'toast', text: `Cerraste la mitad: ${formatClp(realized)}`, tone: realized >= 0 ? 'gain' : 'loss' })
              }}
            >
              Cerrar la mitad
            </Button>
            <Button
              block
              variant="secondary"
              onClick={() => {
                dispatch({ type: 'patch', patch: { alertSheet: false } })
                dispatch({ type: 'go', screen: 'position' })
              }}
            >
              Revisar mi stop loss
            </Button>
            <Button
              block
              variant="ghost"
              onClick={() => {
                dispatch({ type: 'patch', patch: { alertSheet: false, copilotDraft: '¿Qué es el margen libre?' } })
                dispatch({ type: 'go', screen: 'copilot' })
              }}
            >
              No entiendo qué pasa
            </Button>
          </div>
          <p className="fineprint">Tu ejecutiva también recibió esta alerta.</p>
        </div>
      </Sheet>
      <ToastHost />
      <div id="phone-overlay" className="phone-overlay" />
      {!state.deepLinked && <Splash />}
    </div>
  )
}
