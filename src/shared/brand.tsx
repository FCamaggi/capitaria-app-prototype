// Brand primitives shared by the landing and the app.
// The chevron is the Capitaria mark; in Brújula it is the compass needle: it points to the next step.
// Rule: the brand green appears only in this shape, never on money figures or action fills.
import { motion, useReducedMotion } from 'motion/react'

/** Capitaria chevron geometry (asymmetric: the tip sits at 60% of the height). */
const CHEVRON_VIEWBOX = '0 0 116.4 217.6'
const CHEVRON_POINTS = '57.5,0 116.4,130.1 72.9,217.6 15.4,217.6 58.8,130.1 0,0'
const CHEVRON_RATIO = 116.4 / 217.6

export function Chevron({ height = 16, color = 'var(--brand)', className }: { height?: number; color?: string; className?: string }) {
  return (
    <svg className={className} width={height * CHEVRON_RATIO} height={height} viewBox={CHEVRON_VIEWBOX} aria-hidden="true">
      <polygon points={CHEVRON_POINTS} fill={color} />
    </svg>
  )
}

/**
 * App mark: a compass bezel with the chevron as its needle.
 * With `animated`, the needle swings in and settles pointing forward (launch splash).
 */
export function Mark({ size = 28, animated = false }: { size?: number; animated?: boolean }) {
  const reduce = useReducedMotion()
  const needle = (
    <svg x="11.7" y="8" width="8.6" height="16" viewBox={CHEVRON_VIEWBOX}>
      <polygon points={CHEVRON_POINTS} fill="var(--brand)" />
    </svg>
  )
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="var(--night-2)" />
      <circle cx="16" cy="16" r="12.25" fill="none" stroke="rgb(255 255 255 / 0.14)" strokeWidth="0.75" />
      <g stroke="rgb(255 255 255 / 0.5)" strokeWidth="1.1" strokeLinecap="round">
        <line x1="16" y1="2.9" x2="16" y2="4.9" />
        <line x1="16" y1="27.1" x2="16" y2="29.1" />
        <line x1="2.9" y1="16" x2="4.9" y2="16" />
        <line x1="27.1" y1="16" x2="29.1" y2="16" />
      </g>
      {animated && !reduce ? (
        <motion.g
          style={{ transformOrigin: '16px 16px' }}
          initial={{ rotate: -150 }}
          animate={{ rotate: 0 }}
          transition={{ type: 'spring', stiffness: 160, damping: 11, mass: 0.8 }}
        >
          {needle}
        </motion.g>
      ) : (
        needle
      )}
    </svg>
  )
}

/** Product lockup: the compass mark (logo) + name, endorsed by Capitaria. The needle swings in once. */
export function Lockup({ size = 'md', endorse = true, animated = true }: { size?: 'sm' | 'md' | 'lg'; endorse?: boolean; animated?: boolean }) {
  const h = size === 'lg' ? 30 : size === 'sm' ? 16 : 22
  return (
    <span className={`lockup lockup-${size}`}>
      <span className="lockup-mark">
        <Mark size={Math.round(h * 1.45)} animated={animated} />
      </span>
      <span className="lockup-text">
        <span className="lockup-name">Brújula</span>
        {endorse && <span className="lockup-endorse">por Capitaria</span>}
      </span>
    </span>
  )
}
