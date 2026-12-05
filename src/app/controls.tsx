// Interactive controls adapted from 21st.dev references, rewritten for this project's
// tokens and `motion` (no Tailwind, no Radix):
// - AmountSlider: https://21st.dev/@serafimcloud/components/amount-slider
// - HoldButton: https://21st.dev/@motiondotdev/components/motion-hold-to-confirm
// - Stepper: https://21st.dev/@shadcnspace/components/stepper-03
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Icon, type IconName } from './ui'

const CELL = 6
const GAP = 1
const THUMB = 24

// Deterministic pseudo-random in [0, 1) per grid cell.
function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

/**
 * Picks one of `stops` on an evenly spaced track drawn as a grid of shimmering squares.
 * A native range input sits on top, so keyboard, touch and screen readers work as usual.
 */
export function AmountSlider({
  stops,
  value,
  onChange,
  format,
  label,
}: {
  stops: number[]
  value: number
  onChange: (next: number) => void
  format: (n: number) => string
  label: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion() ?? false
  // The typed amount may sit between stops: show the nearest one.
  const index = stops.reduce((best, s, i) => (Math.abs(s - value) < Math.abs(stops[best] - value) ? i : best), 0)
  const fraction = stops.length > 1 ? index / (stops.length - 1) : 0
  const fractionRef = useRef(fraction)
  const drawRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    fractionRef.current = fraction
    if (reduce) drawRef.current?.()
  }, [fraction, reduce])

  useEffect(() => {
    const canvas = canvasRef.current
    const track = trackRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !track || !ctx) return
    const accent = getComputedStyle(track).color
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    let raf = 0
    let running = !reduce
    let last = performance.now()
    let phase = 0

    const resize = () => {
      w = track.clientWidth
      h = track.clientHeight
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (!running) draw()
    }

    const draw = () => {
      const now = performance.now()
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const fill = fractionRef.current
      phase += dt * (0.3 + fill * 3)
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = accent
      const fillPx = THUMB / 2 + fill * (w - THUMB)
      const bandPx = Math.max(fill * 0.7 * w, 1)
      const cols = Math.ceil(w / CELL)
      const rows = Math.ceil(h / CELL)
      for (let cx = 0; cx < cols; cx++) {
        const cellPx = cx * CELL + CELL / 2
        if (cellPx > fillPx) break
        const band = 1 - (fillPx - cellPx) / bandPx
        if (band <= 0) continue
        for (let cy = 0; cy < rows; cy++) {
          const flicker = reduce ? 1 : 0.35 + 0.325 * (1 + Math.sin(phase * 2.4 + cx * 0.9 + cy * 0.4 + hash(cx, cy) * Math.PI * 2))
          const alpha = band * band * (0.6 + 0.4 * hash(cx + 7.3, cy - 3.1)) * flicker
          if (alpha < 0.015) continue
          ctx.globalAlpha = Math.min(alpha, 1)
          ctx.fillRect(cx * CELL, cy * CELL, CELL - GAP, CELL - GAP)
        }
      }
      ctx.globalAlpha = 1
      if (running) raf = requestAnimationFrame(draw)
    }
    drawRef.current = draw

    const ro = new ResizeObserver(resize)
    ro.observe(track)
    resize()
    if (running) raf = requestAnimationFrame(draw)

    // Stop the loop while the slider is offscreen.
    const io = new IntersectionObserver(([entry]) => {
      if (reduce) return
      if (entry.isIntersecting && !running) {
        running = true
        last = performance.now()
        raf = requestAnimationFrame(draw)
      } else if (!entry.isIntersecting && running) {
        running = false
        cancelAnimationFrame(raf)
      }
    })
    io.observe(track)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      drawRef.current = null
    }
  }, [reduce])

  return (
    <div className="amount-slider">
      <div ref={trackRef} className="amount-track">
        <canvas ref={canvasRef} className="amount-canvas" aria-hidden="true" />
        {stops.map((s, i) => (
          <span
            key={s}
            className={`amount-tick${i <= index ? ' is-on' : ''}`}
            style={{ left: `calc(${stops.length > 1 ? i / (stops.length - 1) : 0} * (100% - ${THUMB}px) + ${THUMB / 2}px)` }}
            aria-hidden="true"
          />
        ))}
        <span className="amount-thumb" style={{ left: `calc(${fraction} * (100% - ${THUMB}px))` }} aria-hidden="true" />
        <input
          type="range"
          className="amount-input"
          min={0}
          max={stops.length - 1}
          step={1}
          value={index}
          onChange={(e) => onChange(stops[Number(e.target.value)])}
          aria-label={label}
          aria-valuetext={format(stops[index])}
        />
      </div>
      <div className="amount-scale" aria-hidden="true">
        <span>{format(stops[0])}</span>
        <span>{format(stops[stops.length - 1])}</span>
      </div>
    </div>
  )
}

/**
 * A button that fires only after being held for `duration` seconds. Releasing early
 * drains the fill. Works with pointer and with Space or Enter held down.
 */
export function HoldButton({ children, hint, onComplete, duration = 1.2 }: { children: ReactNode; hint: string; onComplete: () => void; duration?: number }) {
  const progress = useMotionValue(0)
  const fillX = useTransform(progress, [0, 1], ['-100%', '0%'])
  const scale = useTransform(progress, [0, 1], [1, 0.97])
  const controls = useRef<AnimationPlaybackControls | null>(null)
  const [holding, setHolding] = useState(false)
  const done = useRef(false)

  const start = () => {
    if (done.current) return
    setHolding(true)
    controls.current?.stop()
    controls.current = animate(progress, 1, {
      duration: duration * (1 - progress.get()),
      ease: 'linear',
      onComplete: () => {
        done.current = true
        setHolding(false)
        onComplete()
      },
    })
  }
  const cancel = () => {
    if (done.current) return
    setHolding(false)
    controls.current?.stop()
    controls.current = animate(progress, 0, { duration: 0.25, ease: [0.23, 1, 0.32, 1] })
  }
  useEffect(() => () => controls.current?.stop(), [])

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault()
      start()
    }
  }
  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') cancel()
  }

  return (
    <div className="hold">
      <motion.button
        type="button"
        className="btn btn-secondary btn-block hold-btn"
        style={{ scale }}
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onContextMenu={(e) => e.preventDefault()}
        aria-describedby="hold-hint"
      >
        <motion.span className="hold-fill" style={{ x: fillX }} aria-hidden="true" />
        <span className="hold-label">{children}</span>
      </motion.button>
      <p id="hold-hint" className={`fineprint hold-hint${holding ? ' is-holding' : ''}`}>
        {hint}
      </p>
    </div>
  )
}

export type StepperStep = { label: string; icon: IconName }

/** Horizontal steps: done steps show a check, the line fills with a spring. */
export function Stepper({ steps, current }: { steps: StepperStep[]; current: number }) {
  const reduce = useReducedMotion()
  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 260, damping: 30 }
  const fill = steps.length > 1 ? Math.min(current, steps.length - 1) / (steps.length - 1) : 0
  return (
    <div
      className="stepper"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={steps.length}
      aria-valuenow={current + 1}
      aria-valuetext={`Paso ${current + 1} de ${steps.length}: ${steps[current]?.label ?? ''}`}
    >
      <div className="stepper-line" aria-hidden="true">
        <motion.span className="stepper-line-fill" initial={false} animate={{ scaleX: fill }} transition={spring} />
      </div>
      <ol className="stepper-list">
        {steps.map((s, i) => {
          const status = i < current ? 'done' : i === current ? 'current' : 'todo'
          return (
            <li key={s.label} className={`stepper-step is-${status}`}>
              <motion.span className="stepper-dot" initial={false} animate={{ scale: status === 'current' ? 1.08 : 1 }} transition={spring}>
                <motion.span key={status === 'done' ? 'check' : 'icon'} initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
                  <Icon name={status === 'done' ? 'check' : s.icon} size={15} />
                </motion.span>
              </motion.span>
              <span className="stepper-label">{s.label}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
