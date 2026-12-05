import { useEffect, useRef, useState, type CSSProperties } from 'react'

const STAGE_NAMES = ['Practicar', 'Verificar', 'Depositar', 'Operar'] as const

const STAGE_CLAUSES = [
  'Primero practicas, sin papeles.',
  'Luego verificas, paso a paso.',
  'Ves dónde está tu plata.',
  'Y operas sabiendo cuánto arriesgas.',
] as const

const STAGE_SUBTITLES = [
  'Partes con $500.000 simulados para probar sin presión ni formularios largos.',
  'Escaneas tu carnet en tres pasos claros cuando decides pasar a cuenta real.',
  'Transfieres a tu cuenta propia y sigues cada etapa sin enviar comprobantes.',
  'Defines tu pérdida máxima en pesos antes de confirmar cada operación.',
] as const

const CHAPTER_SECONDS = [0, 5, 10, 15] as const

export default function HowItWorks() {
  const [stage, setStage] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      setReducedMotion(mq.matches)
      if (mq.matches && videoRef.current) {
        videoRef.current.pause()
      }
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const selectStage = (idx: number) => {
    setStage(idx)
    const video = videoRef.current
    if (!video) return
    const target = CHAPTER_SECONDS[idx] ?? 0
    if (video.readyState >= 1) {
      try {
        video.currentTime = target
      } catch {
        // Ignore seek errors when video stream is unavailable
      }
    }
  }

  const progressPct = (stage / 3) * 100

  return (
    <section className="stages-section" aria-label="Cómo funciona">
      <div className="stages-left" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <h2 className="stages-clause">{STAGE_CLAUSES[stage]}</h2>
        <p className="stages-sub">{STAGE_SUBTITLES[stage]}</p>
      </div>

      <div className="stages-right" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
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
              aria-label={`Recorrido del prototipo: ${STAGE_NAMES[stage]}`}
            >
              <source src="./landing/demo.webm" type="video/webm" />
            </video>
          </div>
        </div>
      </div>

      <div className="stages-controls">
        <div className="stages-slider-wrap">
          <div className="stages-track" aria-hidden="true">
            <div className="stages-track-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <label
            htmlFor="stages-range"
            style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}
          >
            Etapa del recorrido
          </label>
          <input
            id="stages-range"
            type="range"
            min={0}
            max={3}
            step={1}
            value={stage}
            onChange={(e) => selectStage(Number(e.target.value))}
            className="stages-slider"
          />
        </div>
        <div className="stages-names">
          {STAGE_NAMES.map((name, idx) => (
            <button
              key={name}
              type="button"
              className={`stage-name-btn ${stage === idx ? 'is-active' : ''}`}
              onClick={() => selectStage(idx)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
