// The path from practice to the first trade: the steps sit next to the phone, the video advances
// through them on its own (5 s each) and any step can be opened with a click.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Chevron } from '../shared/brand'

const STAGES = [
  {
    name: 'Practicar',
    clause: 'Partes sin papeles.',
    detail: 'Tienes $500.000 simulados para probar sin presión. Sin formularios ni documentos para empezar.',
  },
  {
    name: 'Verificar',
    clause: 'Tu identidad, en tres pasos.',
    detail: 'Cuando decides pasar a cuenta real, escaneas tu carnet y una selfie con instrucciones claras en cada paso.',
  },
  {
    name: 'Depositar',
    clause: 'Ves dónde está tu plata.',
    detail: 'Transfieres a tu propia cuenta y sigues cada etapa en la app. No envías comprobantes.',
  },
  {
    name: 'Operar',
    clause: 'Sabes cuánto arriesgas.',
    detail: 'Defines tu pérdida máxima en pesos antes de confirmar, y la app te avisa antes del margin call.',
  },
] as const

const CHAPTER = 5 // seconds per stage in demo.webm

export default function HowItWorks() {
  const [stage, setStage] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const fillRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      setReducedMotion(mq.matches)
      if (mq.matches) videoRef.current?.pause()
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Follow the video: the active step and its progress bar come from currentTime.
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const v = videoRef.current
      if (v && v.readyState >= 1) {
        const t = v.currentTime
        const idx = Math.min(STAGES.length - 1, Math.floor(t / CHAPTER))
        setStage((s) => (s === idx ? s : idx))
        if (fillRef.current) fillRef.current.style.transform = `scaleX(${Math.min(1, (t - idx * CHAPTER) / CHAPTER)})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const selectStage = (idx: number) => {
    setStage(idx)
    const video = videoRef.current
    if (!video) return
    try {
      video.currentTime = idx * CHAPTER + 0.05
      if (!reducedMotion) void video.play().catch(() => {})
    } catch {
      // Seeking fails while the stream is unavailable; the step still changes.
    }
  }

  const next = stage + 1 < STAGES.length ? STAGES[stage + 1] : null

  return (
    <section id="recorrido" className="stages-section" aria-labelledby="stages-title">
      <div className="stages-head" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <h2 id="stages-title" className="stages-title">
          De la práctica a tu primera operación.
        </h2>
      </div>
      <div className="stages-left" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
        <ol className="stages-list">
          {STAGES.map((s, idx) => {
            const active = idx === stage
            return (
              <li key={s.name} className={`stage-item${active ? ' is-active' : ''}${idx < stage ? ' is-done' : ''}`}>
                <button type="button" className="stage-btn" onClick={() => selectStage(idx)} aria-current={active ? 'step' : undefined}>
                  <Chevron height={22} className="stage-chevron" color={active || idx < stage ? 'var(--brand)' : 'rgb(10 10 10 / 0.18)'} />
                  <span className="stage-name">{s.name}</span>
                  <span className="stage-clause">{s.clause}</span>
                </button>
                {active && (
                  <div className="stage-body">
                    <p className="stage-detail">{s.detail}</p>
                    <span className="stage-progress" aria-hidden="true">
                      <span className="stage-progress-fill" ref={fillRef} />
                    </span>
                    {next ? (
                      <button type="button" className="stage-next" onClick={() => selectStage(idx + 1)}>
                        Siguiente: {next.name}
                        <Chevron height={12} className="cta-chevron" />
                      </button>
                    ) : (
                      <a href="#/app" className="stage-next">
                        Probarlo en el prototipo
                        <Chevron height={12} className="cta-chevron" />
                      </a>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </div>

      <div className="stages-right" data-reveal style={{ '--stagger': 2 } as CSSProperties}>
        <div className="lp-phone-frame">
          <div className="lp-phone-notch" aria-hidden="true" />
          <div className="lp-phone-screen">
            <video
              ref={videoRef}
              className="lp-phone-video"
              autoPlay={!reducedMotion}
              muted
              loop
              playsInline
              preload="metadata"
              poster="./landing/demo-poster.png"
              aria-label={`Recorrido del prototipo: ${STAGES[stage].name}`}
            >
              <source src="./landing/demo.webm" type="video/webm" />
            </video>
          </div>
        </div>
      </div>
    </section>
  )
}
