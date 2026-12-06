// Feature tab switcher (adapted from 21st.dev feature-11) beside a phone frame:
// three product screens and the live animated Copilot chat demo.
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react'
import './showcase.css'

type TabId = 'trade' | 'alert' | 'copilot' | 'deposit'

interface FeatureTab {
  id: TabId
  title: string
  description: string
  image?: string
  alt?: string
}

const TABS: readonly FeatureTab[] = [
  {
    id: 'trade',
    title: 'Orden en pesos',
    description: 'Pones tu límite en pesos y la app calcula el tamaño.',
    image: './landing/shot-trade.png',
    alt: 'Pantalla de orden en pesos de Brújula: pones tu límite en pesos y la app calcula el tamaño de la operación.',
  },
  {
    id: 'alert',
    title: 'Alerta de margen',
    description: 'Te avisa antes del margin call, con dos salidas claras.',
    image: './landing/shot-alert.png',
    alt: 'Alerta de margen en Brújula mostrando dos salidas claras antes del margin call: cerrar la mitad o revisar el stop loss.',
  },
  {
    id: 'copilot',
    title: 'Copiloto',
    description:
      'Brújula trae una IA integrada que lee tu cuenta: tu saldo, tu margen y tus operaciones. Te explica lo que pasa con palabras simples, en el momento en que lo necesitas.',
  },
  {
    id: 'deposit',
    title: 'Depósito',
    description: 'Transfieres a tu propia cuenta, sin enviar comprobantes.',
    image: './landing/shot-deposit.png',
    alt: 'Pantalla de depósito en Brújula mostrando el estado de tu transferencia por etapas, sin enviar comprobantes.',
  },
] as const

interface CopilotResponse {
  text: string
  showHandoff: boolean
}

type Message =
  | { id: number; role: 'user'; text: string }
  | { id: number; role: 'bot'; text: string; stream: boolean }
  | { id: number; role: 'handoff' }

const SCRIPT = ['¿Qué es el margen?', '¿Compro dólares hoy?']
const SUGGESTIONS = ['¿Por qué me cerraron la operación?', '¿Cuándo llega mi depósito?', '¿Qué es un lote?']
const MAX_QUESTION = 140
const WORD_MS = 45
const EASE_OUT = [0.23, 1, 0.32, 1] as const

function normalizeQuery(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function answerForQuery(raw: string): CopilotResponse {
  const q = normalizeQuery(raw)
  if (q.includes('lote')) {
    return {
      text: 'Un lote es la unidad en que se mide una operación: 1 lote de USD/CLP son 10.000 dólares. Por eso en Brújula pones tu límite en pesos y la app calcula los lotes por ti.',
      showHandoff: false,
    }
  }
  if (q.includes('margen')) {
    return {
      text: 'El margen es la parte de tu saldo que queda reservada mientras tu operación sigue abierta. Hoy tienes $218.178 reservados de tus $500.000 de práctica: te quedan $281.822 libres.',
      showHandoff: false,
    }
  }
  if (q.includes('compro') || q.includes('comprar') || q.includes('conviene') || q.includes('vendo')) {
    return {
      text: 'No puedo decirte qué comprar ni cuándo: eso sería asesoría de inversión. Sí puedo mostrarte cuánto arriesgas con cada monto antes de que confirmes, o pasarte con tu ejecutiva.',
      showHandoff: true,
    }
  }
  if (q.includes('cerraron') || q.includes('cerro') || q.includes('stop')) {
    return {
      text: 'Tu operación se cerró porque el precio tocó tu stop loss en $944,75. Perdiste $19.780, menos de los $20.000 que habías definido como máximo.',
      showHandoff: false,
    }
  }
  if (q.includes('deposito') || q.includes('plata') || q.includes('transferencia')) {
    return {
      text: 'Recibimos tu transferencia a las 10:42 y la estamos asociando a tu cuenta. Normalmente toma menos de 30 minutos. No necesitas enviar comprobante.',
      showHandoff: false,
    }
  }
  return {
    text: 'Esa no la sé responder bien todavía. Te paso con tu ejecutiva con un resumen de esta conversación, para que no tengas que repetir nada.',
    showHandoff: true,
  }
}

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/** Reveals a reply word by word, like a streamed answer. */
function StreamText({ text, stream }: { text: string; stream: boolean }) {
  const words = text.split(' ')
  const [count, setCount] = useState(stream ? 0 : words.length)
  useEffect(() => {
    if (!stream) return
    const id = window.setInterval(() => {
      setCount((c) => {
        if (c >= words.length) {
          window.clearInterval(id)
          return c
        }
        return c + 1
      })
    }, WORD_MS)
    return () => window.clearInterval(id)
  }, [stream, words.length])
  return <p className="chat-text">{words.slice(0, count).join(' ')}</p>
}

export default function Showcase() {
  const [activeId, setActiveId] = useState<TabId>('trade')
  const [messages, setMessages] = useState<Message[]>([])
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const panelRef = useRef<HTMLDivElement | null>(null)
  const logRef = useRef<HTMLDivElement | null>(null)
  const tablistRef = useRef<HTMLDivElement | null>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const queue = useRef<string[]>([])
  const busy = useRef(false)
  const alive = useRef(true)
  const seq = useRef(0)
  const started = useRef(false)

  const reduced = Boolean(useReducedMotion())
  const activeIndex = TABS.findIndex((t) => t.id === activeId)
  const activeTab = TABS[activeIndex >= 0 ? activeIndex : 2]

  // Answers the queued questions one at a time: question, typing dots, streamed reply, optional handoff.
  const pump = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    while (queue.current.length && alive.current) {
      const q = queue.current.shift() as string
      const answer = answerForQuery(q)
      setMessages((m) => [...m, { id: seq.current++, role: 'user', text: q }])
      if (!reduced) {
        await sleep(350)
        setTyping(true)
        await sleep(750)
        setTyping(false)
      }
      if (!alive.current) break
      const msgId = seq.current++
      setMessages((m) => [...m, { id: msgId, role: 'bot', text: answer.text, stream: !reduced }])
      if (!reduced) {
        await sleep(answer.text.split(' ').length * WORD_MS + 300)
        if (alive.current) {
          setMessages((m) => m.map((item) => (item.id === msgId && item.role === 'bot' ? { ...item, stream: false } : item)))
        }
      }
      if (answer.showHandoff && alive.current) {
        setMessages((m) => [...m, { id: seq.current++, role: 'handoff' }])
        if (!reduced) await sleep(500)
      }
      if (!reduced) await sleep(700)
    }
    busy.current = false
  }, [reduced])

  const ask = useCallback(
    (q: string) => {
      const clean = q.trim().slice(0, MAX_QUESTION)
      if (!clean) return
      queue.current.push(clean)
      void pump()
    },
    [pump],
  )

  // Play the scripted conversation once, when the phone enters the screen.
  useEffect(() => {
    alive.current = true
    const el = panelRef.current
    if (!el) return
    const start = () => {
      if (started.current) return
      started.current = true
      SCRIPT.forEach((q) => queue.current.push(q))
      void pump()
    }
    if (!('IntersectionObserver' in window)) {
      start()
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          start()
          io.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      alive.current = false
    }
  }, [pump])

  // Keep the newest message in view inside the chat (while it streams), without moving the page.
  useEffect(() => {
    if (activeId !== 'copilot') return
    const log = logRef.current
    if (!log) return
    log.scrollTop = log.scrollHeight
    const id = window.setInterval(() => {
      log.scrollTop = log.scrollHeight
    }, 120)
    const stop = window.setTimeout(() => window.clearInterval(id), 6000)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(stop)
    }
  }, [messages.length, typing, activeId])

  // Keep the active tab visible inside the mobile horizontal tab row without vertical scrolling.
  useEffect(() => {
    const list = tablistRef.current
    const btn = tabRefs.current[activeIndex]
    if (!list || !btn || list.scrollWidth <= list.clientWidth) return
    const targetLeft = btn.offsetLeft - (list.clientWidth - btn.offsetWidth) / 2
    list.scrollTo({ left: Math.max(0, targetLeft), behavior: reduced ? 'auto' : 'smooth' })
  }, [activeIndex, reduced])

  const selectTab = (idx: number, focusTab = false) => {
    const next = TABS[idx]
    if (!next) return
    setActiveId(next.id)
    if (focusTab) tabRefs.current[idx]?.focus()
  }

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const isMobileRow = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
    let nextIdx: number | null = null
    if (e.key === 'ArrowDown' || (isMobileRow && e.key === 'ArrowRight')) {
      nextIdx = (idx + 1) % TABS.length
    } else if (e.key === 'ArrowUp' || (isMobileRow && e.key === 'ArrowLeft')) {
      nextIdx = (idx - 1 + TABS.length) % TABS.length
    } else if (e.key === 'Home') {
      nextIdx = 0
    } else if (e.key === 'End') {
      nextIdx = TABS.length - 1
    }
    if (nextIdx === null) return
    e.preventDefault()
    selectTab(nextIdx, true)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    ask(draft)
    setDraft('')
  }

  return (
    <section id="copiloto" className="showcase copilot-section landing-wrap" aria-labelledby="copilot-title">
      <div className="copilot-copy" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <h2 id="copilot-title" className="copilot-title">
          Lo que cambia al operar con Brújula.
        </h2>

        <LayoutGroup id="showcase-tabs">
          <div
            ref={tablistRef}
            className="showcase-tabs"
            role="tablist"
            aria-orientation="vertical"
            aria-labelledby="copilot-title"
          >
            {TABS.map((tab, idx) => {
              const isActive = tab.id === activeTab.id
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el
                  }}
                  type="button"
                  role="tab"
                  id={`showcase-tab-${tab.id}`}
                  aria-selected={isActive}
                  aria-controls="showcase-tabpanel"
                  tabIndex={isActive ? 0 : -1}
                  className={`showcase-tab${isActive ? ' is-active' : ''}`}
                  onClick={() => selectTab(idx)}
                  onKeyDown={(e) => onTabKeyDown(e, idx)}
                >
                  {isActive && (
                    <motion.span
                      layoutId={reduced ? undefined : 'showcase-tab-indicator'}
                      className="showcase-tab-indicator"
                      aria-hidden="true"
                      transition={reduced ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
                    />
                  )}
                  <span className="showcase-tab-title">{tab.title}</span>
                  <span className="showcase-tab-desc">{tab.description}</span>
                </button>
              )
            })}
          </div>
        </LayoutGroup>

        <p className="showcase-mobile-desc" aria-live="polite">
          {activeTab.description}
        </p>
      </div>

      <div className="showcase-stage" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
        <div className="lp-phone-frame" ref={panelRef}>
          <div className="lp-phone-notch" aria-hidden="true" />
          <div
            id="showcase-tabpanel"
            className="lp-phone-screen"
            role="tabpanel"
            aria-labelledby={`showcase-tab-${activeTab.id}`}
            tabIndex={activeTab.id === 'copilot' ? undefined : 0}
          >
            <AnimatePresence initial={false}>
              {activeTab.id === 'copilot' ? (
                <motion.div
                  key="copilot"
                  className="showcase-pane"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.16, ease: EASE_OUT }}
                >
                  <div className="chat-panel" data-ui>
                    <div className="chat-panel-head">
                      <span className="chat-panel-title">Copiloto</span>
                      <span className="chat-panel-sub">Usa tu cuenta de práctica</span>
                    </div>
                    <div className="chat-log" ref={logRef} role="log" aria-live="polite" aria-label="Conversación con el copiloto">
                      {messages.map((m) =>
                        m.role === 'user' ? (
                          <div key={m.id} className="chat-msg is-user">
                            <p className="chat-text">{m.text}</p>
                          </div>
                        ) : m.role === 'bot' ? (
                          <div key={m.id} className="chat-msg is-bot">
                            <StreamText text={m.text} stream={m.stream} />
                          </div>
                        ) : (
                          <div key={m.id} className="chat-handoff">
                            <span className="chat-handoff-name">Daniela Morales · ejecutiva</span>
                            <span className="chat-handoff-text">
                              Recibió un resumen de esta conversación. Te responde aquí mismo, normalmente en menos de 10 minutos.
                            </span>
                          </div>
                        ),
                      )}
                      {typing && (
                        <div className="chat-msg is-bot chat-typing" role="status">
                          <span className="text-shimmer">Revisando tu cuenta…</span>
                        </div>
                      )}
                    </div>
                    <div className="chat-suggestions">
                      {SUGGESTIONS.map((s) => (
                        <button key={s} type="button" className="chat-chip" onClick={() => ask(s)}>
                          {s}
                        </button>
                      ))}
                    </div>
                    <form className="chat-compose" onSubmit={submit}>
                      <label htmlFor="copilot-input" className="visually-hidden">
                        Escribe tu pregunta
                      </label>
                      <input
                        id="copilot-input"
                        className="chat-input"
                        type="text"
                        value={draft}
                        maxLength={MAX_QUESTION}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Escribe tu duda"
                        autoComplete="off"
                      />
                      <button type="submit" className="chat-send" disabled={!draft.trim()}>
                        Enviar
                      </button>
                    </form>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={activeTab.id}
                  className="showcase-pane"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.16, ease: EASE_OUT }}
                >
                  <img
                    className="showcase-shot"
                    src={activeTab.image}
                    width={370}
                    height={824}
                    alt={activeTab.alt}
                    decoding="async"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <p className="copilot-note">Simulación: las respuestas están escritas para el prototipo.</p>
      </div>
    </section>
  )
}
