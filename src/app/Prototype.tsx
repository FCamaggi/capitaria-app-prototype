// Prototype layout: on desktop the presenter guide sits beside the phone; on a phone the app fills the screen.
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Guide } from './Guide'
import { Phone } from './Phone'
import { StoreProvider } from './store'
import { Icon } from './ui'
import './app.css'

function useIsCompact(): boolean {
  const query = '(max-width: 899px)'
  const [compact, setCompact] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setCompact(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return compact
}

function Layout() {
  const compact = useIsCompact()
  const [guideOpen, setGuideOpen] = useState(false)

  useEffect(() => {
    document.title = 'Brújula · prototipo'
    document.documentElement.classList.add('proto-root')
    return () => document.documentElement.classList.remove('proto-root')
  }, [])

  if (compact) {
    return (
      <div className="proto proto-compact">
        <Phone onOpenGuide={() => setGuideOpen(true)} />
        <AnimatePresence>
          {guideOpen && (
            <motion.div
              className="guide-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Guía del prototipo"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.38, ease: [0.32, 0.72, 0, 1] }}
            >
              <button className="icon-btn guide-close" onClick={() => setGuideOpen(false)} aria-label="Cerrar la guía">
                <Icon name="close" />
              </button>
              <Guide onNavigate={() => setGuideOpen(false)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <div className="proto">
      <aside className="proto-guide">
        <Guide />
      </aside>
      <main className="proto-stage">
        <div className="device">
          <Phone />
        </div>
      </main>
    </div>
  )
}

export default function Prototype() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <Layout />
      </StoreProvider>
    </MotionConfig>
  )
}
