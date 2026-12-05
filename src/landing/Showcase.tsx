// Copilot section: a simulated chat that plays on its own when it enters the screen,
// next to a plain explanation of what the integrated AI does and what it never does.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'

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

function normalizeQuery(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

function answerForQuery(raw: string): CopilotResponse {
  const q = normalizeQuery(raw)
  if (q.includes('lote')) {
    return {
      text: 'Un lote es la unidad en que se mide una operación: 1 lote de USD/CLP son 10.000 dólares. Por eso en Brújula eliges cuánto estás dispuesto a perder y la app calcula los lotes por ti.',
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
  const [messages, setMessages] = useState<Message[]>([])
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const panelRef = useRef<HTMLDivElement | null>(null)
  const logRef = useRef<HTMLDivElement | null>(null)
  const queue = useRef<string[]>([])
  const busy = useRef(false)
  const alive = useRef(true)
  const seq = useRef(0)
  const started = useRef(false)

  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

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
      setMessages((m) => [...m, { id: seq.current++, role: 'bot', text: answer.text, stream: !reduced }])
      if (!reduced) await sleep(answer.text.split(' ').length * WORD_MS + 300)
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

  // Play the scripted conversation once, when the chat itself enters the screen.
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
    const log = logRef.current
    if (!log) return
    const id = window.setInterval(() => {
      log.scrollTop = log.scrollHeight
    }, 120)
    const stop = window.setTimeout(() => window.clearInterval(id), 6000)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(stop)
    }
  }, [messages.length, typing])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    ask(draft)
    setDraft('')
  }

  return (
    <section id="copiloto" className="showcase copilot-section landing-wrap" aria-labelledby="copilot-title">
      <div className="copilot-copy" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <h2 id="copilot-title" className="copilot-title">
          Un copiloto que usa tus números.
        </h2>
        <p className="copilot-lead">
          Brújula trae una IA integrada que lee tu cuenta: tu saldo, tu margen y tus operaciones. Te explica lo que pasa con palabras simples, en el
          momento en que lo necesitas.
        </p>
        <ul className="copilot-rules">
          <li>
            <strong>Responde con tus datos.</strong> Calcula con tu saldo y tu operación abierta, no con ejemplos de manual.
          </li>
          <li>
            <strong>No te dice qué comprar.</strong> Eso sería asesoría de inversión. Te muestra cuánto arriesgas antes de confirmar.
          </li>
          <li>
            <strong>Te pasa con una persona.</strong> Si no sabe o lo pides, tu ejecutiva recibe el resumen y no repites nada.
          </li>
        </ul>
        <p className="copilot-note">Simulación: las respuestas están escritas para el prototipo.</p>
      </div>

      <div className="chat-panel" ref={panelRef} data-ui data-reveal style={{ '--stagger': 1 } as CSSProperties}>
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
            <div className="chat-msg is-bot chat-typing" aria-label="El copiloto está escribiendo">
              <span />
              <span />
              <span />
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
    </section>
  )
}
