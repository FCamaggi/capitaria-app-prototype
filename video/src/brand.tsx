import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { theme } from './theme'

const CHEVRON_VIEWBOX = '0 0 116.4 217.6'
const CHEVRON_POINTS = '57.5,0 116.4,130.1 72.9,217.6 15.4,217.6 58.8,130.1 0,0'

export function Chevron({ height, rotate = 0 }: { height: number; rotate?: number }) {
  return (
    <svg width={(height * 116.4) / 217.6} height={height} viewBox={CHEVRON_VIEWBOX} style={{ transform: `rotate(${rotate}deg)`, display: 'block' }}>
      <polygon points={CHEVRON_POINTS} fill={theme.brand} />
    </svg>
  )
}

/** Compass bezel with the chevron needle; the needle swings in from `delay` frames and settles forward. */
export function Mark({ size, delay = 0 }: { size: number; delay?: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const swing = spring({ frame: frame - delay, fps, config: { stiffness: 120, damping: 9, mass: 0.9 } })
  const rotate = interpolate(swing, [0, 1], [-150, 0])
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="16" fill="#161616" />
      <circle cx="16" cy="16" r="12.25" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.5" />
      <g stroke="rgba(255,255,255,0.5)" strokeWidth="0.8" strokeLinecap="round">
        <line x1="16" y1="2.9" x2="16" y2="4.9" />
        <line x1="16" y1="27.1" x2="16" y2="29.1" />
        <line x1="2.9" y1="16" x2="4.9" y2="16" />
        <line x1="27.1" y1="16" x2="29.1" y2="16" />
      </g>
      <g style={{ transformOrigin: '16px 16px', transform: `rotate(${rotate}deg)` }}>
        <svg x="11.7" y="8" width="8.6" height="16" viewBox={CHEVRON_VIEWBOX}>
          <polygon points={CHEVRON_POINTS} fill={theme.brand} />
        </svg>
      </g>
    </svg>
  )
}
