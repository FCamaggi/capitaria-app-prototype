// Copilot layer (hypothesis P3): explains with the client's numbers, never advises, hands off with context.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { answer, SUGGESTIONS } from '../copilot'
import { accountView, useStore, type ChatMessage } from '../store'
import { Button, Icon } from '../ui'

export function Copilot() {
  const { state, dispatch } = useStore()
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const view = accountView(state)
  const label = state.account === 'practice' ? 'de práctica' : 'real'

  const send = (text: string) => {
    const q = text.trim()
    if (!q || typing) return
    const userMsg: ChatMessage = { from: 'user', text: q }
    dispatch({ type: 'patch', patch: { chat: [...state.chat, userMsg] } })
    setDraft('')
    setTyping(true)
    const reply = answer(q, view, label)
    window.setTimeout(() => {
      setTyping(false)
      dispatch({ type: 'patch', patch: { chat: [...state.chat, userMsg, { from: 'bot', text: reply.text, handoff: reply.handoff }] } })
    }, 900)
  }

  // A question handed over from another screen ("¿Qué es esto?") is sent on arrival.
  useEffect(() => {
    if (state.copilotDraft) {
      const q = state.copilotDraft
      dispatch({ type: 'patch', patch: { copilotDraft: '' } })
      send(q)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [state.chat.length, typing])

  const handoff = () => {
    dispatch({
      type: 'patch',
      patch: {
        handoff: true,
        chat: [
          ...state.chat,
          { from: 'system', text: 'Daniela, tu ejecutiva, recibió un resumen de esta conversación y el estado de tu cuenta. Te responde aquí mismo, normalmente en menos de 10 minutos.' },
        ],
      },
    })
  }

  return (
    <div className="screen screen-tabbed screen-chat">
      <header className="chat-head screen-pad">
        <div>
          <h1 className="title-sm">Copiloto</h1>
          <p className="body-muted">Usa los datos de tu cuenta {label}</p>
        </div>
        <Button variant="secondary" className="btn-sm" onClick={handoff} disabled={state.handoff}>
          <Icon name="person" size={18} />
          {state.handoff ? 'Daniela avisada' : 'Hablar con una persona'}
        </Button>
      </header>

      <div className="chat-list" ref={listRef} aria-live="polite">
        {state.chat.length === 0 && (
          <div className="chat-empty stack-sm">
            <p className="title-sm">Pregunta lo que te dé vergüenza preguntar.</p>
            <p className="body-muted">Te explico con tus propios números. No puedo decirte qué comprar ni cuándo: eso es asesoría, y para eso está tu ejecutiva.</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {state.chat.map((m, i) => (
            <motion.div
              key={i}
              className={`bubble from-${m.from}`}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            >
              <p>{m.text}</p>
              {m.handoff && !state.handoff && (
                <Button variant="secondary" className="btn-sm" onClick={handoff}>
                  Hablar con mi ejecutiva
                </Button>
              )}
            </motion.div>
          ))}
          {typing && (
            <motion.div key="typing" className="bubble from-bot typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <span />
              <span />
              <span />
              <span className="sr-only">El copiloto está escribiendo</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="chat-compose">
        <div className="chips-scroll">
          {SUGGESTIONS.map((s) => (
            <button key={s} className="chip" onClick={() => send(s)}>
              {s}
            </button>
          ))}
        </div>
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
