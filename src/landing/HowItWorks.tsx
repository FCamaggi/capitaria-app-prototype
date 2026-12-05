// The path from practice to the first trade: a scroll-driven vertical timeline next to the phone;
// the video advances through the stages on its own (5 s each) and any step can be opened with a click.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { IdCard, Landmark, Play, TrendingUp, type LucideIcon } from 'lucide-react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { Chevron } from '../shared/brand'
import './how.css'

type Stage = {
  name: string
  clause: string
  detail: string
  icon: LucideIcon
}

const STAGES: readonly Stage[] = [
  {
    name: 'Practicar',
    clause: 'Partes sin papeles.',
    detail: 'Tienes $500.000 simulados para probar sin presión. Sin formularios ni documentos para empezar.',
    icon: Play,
  },
  {
    name: 'Verificar',
    clause: 'Tu identidad, en tres pasos.',
    detail: 'Cuando decides pasar a cuenta real, escaneas tu carnet y una selfie con instrucciones claras en cada paso.',
    icon: IdCard,
  },
  {
    name: 'Depositar',
    clause: 'Ves dónde está tu plata.',
    detail: 'Transfieres a tu propia cuenta y sigues cada etapa en la app. No envías comprobantes.',
    icon: Landmark,
  },
  {
    name: 'Operar',
    clause: 'Sabes cuánto arriesgas.',
    detail: 'Defines tu pérdida máxima en pesos antes de confirmar, y la app te avisa antes del margin call.',
    icon: TrendingUp,
  },
]

const CHAPTER = 5 // seconds per stage in demo.webm

export default function HowItWorks() {
  const [stage, setStage] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const motionReduce = useReducedMotion()
  const isReduced = Boolean(reducedMotion || motionReduce)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const timelineRef = useRef<HTMLDivElement | null>(null)
  const stepRefs = useRef<(HTMLLIElement | null)[]>([])

  const [lineHeight, setLineHeight] = useState(0)
  const [thresholds, setThresholds] = useState<number[]>(() => STAGES.map((_, idx) => (idx === 0 ? 0.01 : idx / (STAGES.length - 1))))
  const [fillProgress, setFillProgress] = useState(0)

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 85%', 'end 68%'],
  })
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  })
  const lineScale = useTransform(smoothProgress, [0, 1], [0, 1])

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

  // Follow the video: the active step comes from currentTime.
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const v = videoRef.current
      if (v && v.readyState >= 1) {
        const idx = Math.min(STAGES.length - 1, Math.floor(v.currentTime / CHAPTER))
        setStage((s) => (s === idx ? s : idx))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Measure circle centers so the connecting line starts at step 1 and ends at the last step's center.
  useLayoutEffect(() => {
    const list = timelineRef.current
    if (!list) return

    const measure = () => {
      const first = stepRefs.current[0]
      const last = stepRefs.current[STAGES.length - 1]
      if (!first || !last) return

      const firstTop = first.offsetTop
      const total = last.offsetTop - firstTop
      if (total <= 0) return

      setLineHeight(total)
      const circleEl = first.querySelector<HTMLElement>('.how-circle')
      const radius = circleEl ? circleEl.offsetHeight / 2 : 22

      setThresholds(
        STAGES.map((_, idx) => {
          if (idx === 0) return 0.01
          const el = stepRefs.current[idx]
          if (!el) return idx / (STAGES.length - 1)
          const dist = el.offsetTop - firstTop
          const hit = Math.max(0.02, (dist - radius * 0.6) / total)
          return idx === STAGES.length - 1 ? Math.min(0.96, hit) : hit
        }),
      )
    }

    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(list)
    return () => ro.disconnect()
  }, [])

  useMotionValueEvent(lineScale, 'change', (latest) => {
    if (!isReduced) setFillProgress(latest)
  })

  const selectStage = (idx: number) => {
    setStage(idx)
    const video = videoRef.current
    if (!video) return
    try {
      video.currentTime = idx * CHAPTER + 0.05
      if (!isReduced) void video.play().catch(() => {})
    } catch {
      // Seeking fails while the stream is unavailable; the step still changes.
    }
  }

  return (
    <section id="recorrido" className="stages-section" aria-labelledby="stages-title">
      <div className="stages-head" data-reveal style={{ '--stagger': 0 } as CSSProperties}>
        <h2 id="stages-title" className="stages-title">
          De la práctica a tu primera operación.
        </h2>
      </div>
      <div className="stages-left" data-reveal style={{ '--stagger': 1 } as CSSProperties}>
        <div className="how-timeline-wrap">
          <div ref={timelineRef} className="how-timeline-box">
            <span
              className="how-line-track"
              style={lineHeight > 0 ? { height: `${lineHeight}px` } : undefined}
              aria-hidden="true"
            >
              {isReduced ? (
                <span className="how-line-fill is-complete" />
              ) : (
                <motion.span className="how-line-fill" style={{ scaleY: lineScale }} />
              )}
            </span>

            <ol className="how-timeline">
              {STAGES.map((s, idx) => {
                const Icon = s.icon
                const isCurrent = idx === stage
                const isActive = isReduced || fillProgress >= (thresholds[idx] ?? idx / (STAGES.length - 1))
                return (
                  <li
                    key={s.name}
                    ref={(el) => {
                      stepRefs.current[idx] = el
                    }}
                    className={`how-step${isActive ? ' is-active' : ''}${isCurrent ? ' is-current' : ''}`}
                  >
                    <button
                      type="button"
                      className="how-step-btn"
                      onClick={() => selectStage(idx)}
                      aria-current={isCurrent ? 'step' : undefined}
                    >
                      <span className="how-circle" aria-hidden="true">
                        {isCurrent ? <Chevron height={18} /> : <Icon size={18} strokeWidth={2} />}
                      </span>
                      <span className="how-step-content">
                        <span className="how-step-head">
                          <span className="how-step-name">{s.name}</span>
                          <span className="how-step-clause">{s.clause}</span>
                        </span>
                        <span className="how-step-detail">{s.detail}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>

          <a href="#/app" className="how-cta">
            Probarlo en el prototipo
            <Chevron height={12} className="cta-chevron" />
          </a>
        </div>
      </div>

      <div className="stages-right" data-reveal style={{ '--stagger': 2 } as CSSProperties}>
        <div className="lp-phone-frame">
          <div className="lp-phone-notch" aria-hidden="true" />
          <div className="lp-phone-screen">
            <video
              ref={videoRef}
              className="lp-phone-video"
              autoPlay={!isReduced}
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
