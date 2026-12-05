// Copilot layer (hypothesis P3): explains with the client's numbers, never advises, hands off with context.
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { answer, SUGGESTIONS } from '../copilot'
import { accountView, useStore } from '../store'
import { Avatar, Button, Icon, Mark } from '../ui'

/** Reveals a new answer in short word chunks, as if streamed. Existing messages render whole. */
function Reveal({ text, animate }: { text: string; animate: boolean }) {
  const reduce = useReducedMotion()
  const words = text.split(' ')
  const [count, setCount] = useState(animate && !reduce ? 0 : words.length)
  useEffect(() => {
    if (count >= words.length) return
    const id = window.setTimeout(() => setCount((c) => Math.min(words.length, c + 3)), 45)
    return () => window.clearTimeout(id)
  }, [count, words.length])
  return (
    <p>
      {words.slice(0, count).join(' ')}
      {count < words.length && <span className="caret" aria-hidden="true" />}
    </p>
  )
}

export function Copilot() {
  const { state, dispatch } = useStore()
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  // Messages that existed when the screen opened are shown whole; only new answers stream in.
  const firstNewId = useRef(state.chat.length ? state.chat[state.chat.length - 1].id + 1 : 0)
  const view = accountView(state)
  const label = state.account === 'practice' ? 'de práctica' : 'real'
  const asked = new Set(state.chat.filter((m) => m.from === 'user').map((m) => m.text))
  const suggestions = SUGGESTIONS.filter((s) => !asked.has(s))

  const send = (text: string) => {
    const q = text.trim()
    if (!q || typing) return
    dispatch({ type: 'chat-add', messages: [{ from: 'user', text: q }] })
    setDraft('')
    setTyping(true)
    const reply = answer(q, view, label)
    window.setTimeout(() => {
      setTyping(false)
      dispatch({ type: 'chat-add', messages: [{ from: 'bot', text: reply.text, handoff: reply.handoff }] })
    }, 650)
  }

  // A question handed over from another screen is sent on arrival.
  useEffect(() => {
    if (state.copilotDraft) {
      const q = state.copilotDraft
      dispatch({ type: 'patch', patch: { copilotDraft: '' } })
      send(q)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.copilotDraft])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [state.chat.length, typing])

  const handoff = () => {
    if (state.handoff) return
    dispatch({ type: 'patch', patch: { handoff: true } })
    dispatch({
      type: 'chat-add',
      messages: [
        {
          from: 'system',
          text: 'Daniela, tu ejecutiva, recibió un resumen de esta conversación y el estado de tu cuenta. Te responde aquí mismo, normalmente en menos de 10 minutos.',
          executiveLink: true,
        },
      ],
    })
  }

  return (
    <div className="screen screen-tabbed screen-chat">
      <header className="chat-head screen-pad">
        <span className="chat-id">
          <Mark size={34} />
          <span>
            <span className="title-sm">Copiloto</span>
            <span className="body-muted chat-sub">Usa tu cuenta {label}</span>
          </span>
        </span>
        <button className={`exec-btn${state.handoff ? ' is-on' : ''}`} onClick={handoff} disabled={state.handoff}>
          <Avatar size={24} online />
          {state.handoff ? 'Avisada' : 'Ejecutiva'}
        </button>
      </header>

      <div className="chat-list" ref={listRef} aria-live="polite">
        {state.chat.length === 0 && (
          <motion.div className="chat-empty stack-sm" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
            <span className="chat-empty-icon">
              <Icon name="sparkles" size={22} />
            </span>
            <p className="title-sm">Pregunta lo que te dé vergüenza preguntar.</p>
            <p className="body-muted">Te explico con tus propios números. No puedo decirte qué comprar ni cuándo: eso es asesoría, y para eso está tu ejecutiva.</p>
          </motion.div>
        )}
        <AnimatePresence initial={false}>
          {state.chat.map((m) => (
            <motion.div
              key={m.id}
              className={`bubble from-${m.from}`}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            >
              {m.from === 'system' && (
                <span className="bubble-from">
                  <Avatar size={20} online /> Daniela Morales · ejecutiva
                </span>
              )}
              {m.from === 'bot' ? <Reveal text={m.text} animate={m.id >= firstNewId.current} /> : <p>{m.text}</p>}
              {m.handoff && !state.handoff && (
                <Button variant="secondary" className="btn-sm" onClick={handoff}>
                  Hablar con mi ejecutiva
                </Button>
              )}
              {m.executiveLink && (
                <button className="inline-link" onClick={() => dispatch({ type: 'go', screen: 'executive' })}>
                  Ver lo que recibió Daniela <Icon name="chevron" size={14} />
                </button>
              )}
            </motion.div>
          ))}
          {typing && (
            <motion.div key="typing" className="bubble from-bot typing" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <span />
              <span />
              <span />
              <span className="sr-only">El copiloto está escribiendo</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="chat-compose">
        {suggestions.length > 0 && (
          <div className="chips-scroll">
            <AnimatePresence initial={false}>
              {suggestions.map((s) => (
                <motion.button
                  key={s}
                  layout
                  className="chip"
                  onClick={() => send(s)}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                  disabled={typing}
                >
                  {s}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}
        <form
          className="compose-row"
          onSubmit={(e) => {
            e.preventDefault()
            send(draft)
          }}
        >
          <input className="input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Escribe tu duda" aria-label="Tu pregunta" />
          <button className="send-btn" type="submit" aria-label="Enviar" disabled={!draft.trim() || typing}>
            <Icon name="send" size={20} />
          </button>
        </form>
      </div>
    </div>
  )
}
