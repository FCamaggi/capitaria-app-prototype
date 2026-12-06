// Shared scene pieces: intro and outro cards, chapter text, progress rail.
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion'
import { useEnter } from './useEnter'
import { Chevron, Mark } from './brand'
import { theme, URL_TEXT } from './theme'

export function IntroCard({ scale = 1 }: { scale?: number }) {
  const { durationInFrames } = useVideoConfig()
  const end = durationInFrames
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: theme.font, color: theme.ink, textAlign: 'center' }}>
      <div style={useEnter(0, end, 0)}>
        <Mark size={150 * scale} delay={4} />
      </div>
      <div style={{ ...useEnter(14, end), fontSize: 120 * scale, fontWeight: 600, letterSpacing: '-0.04em', marginTop: 36 * scale }}>Brújula</div>
      <div style={{ ...useEnter(26, end), fontSize: 40 * scale, color: theme.muted, marginTop: 10 * scale }}>Un recorrido por el prototipo</div>
      <div style={{ ...useEnter(40, end), fontSize: 24 * scale, color: theme.faint, marginTop: 56 * scale, maxWidth: 1100 * scale, lineHeight: 1.4 }}>
        Concepto para el Capitaria App Challenge · Datos simulados
      </div>
    </AbsoluteFill>
  )
}

export function OutroCard({ scale = 1 }: { scale?: number }) {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const fadeToBlack = interpolate(frame, [durationInFrames - 36, durationInFrames - 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const end = durationInFrames + 100 // text stays; the black fade closes the video
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: theme.font, color: theme.ink, textAlign: 'center', padding: 80 * scale }}>
      <div style={useEnter(0, end, 0)}>
        <Mark size={120 * scale} delay={2} />
      </div>
      <div style={{ ...useEnter(10, end), fontSize: 96 * scale, fontWeight: 600, letterSpacing: '-0.04em', marginTop: 30 * scale }}>Brújula</div>
      <div style={{ ...useEnter(22, end), fontSize: 42 * scale, color: theme.ink, marginTop: 14 * scale }}>Opera sabiendo dónde estás.</div>
      <div style={{ ...useEnter(40, end), fontSize: 30 * scale, color: theme.muted, marginTop: 48 * scale }}>Pruébalo en {URL_TEXT}</div>
      <div style={{ ...useEnter(58, end), fontSize: 21 * scale, color: theme.faint, marginTop: 64 * scale, maxWidth: 1180 * scale, lineHeight: 1.5 }}>
        Prototipo conceptual para el Capitaria App Challenge. No es un producto de Capitaria. Los CFD son productos apalancados y la mayoría de las cuentas
        minoristas pierde dinero.
      </div>
      <AbsoluteFill style={{ background: '#000', opacity: fadeToBlack }} />
    </AbsoluteFill>
  )
}

/** Chapter counter with the chevron as the only green element. */
export function Counter({ index, total, size = 26 }: { index: number; total: number; size?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.5, fontSize: size, color: theme.muted, fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
      <Chevron height={size * 0.8} />
      <span>
        {String(index + 1).padStart(2, '0')} <span style={{ color: theme.faint }}>/ {String(total).padStart(2, '0')}</span>
      </span>
    </div>
  )
}

/** Thin segmented rail; the current segment fills with the chapter's progress. */
export function Rail({ count, current, progress, width, gap = 8 }: { count: number; current: number; progress: number; width: number; gap?: number }) {
  const seg = (width - gap * (count - 1)) / count
  return (
    <div style={{ display: 'flex', gap, width }}>
      {Array.from({ length: count }, (_, i) => {
        const fill = i < current ? 1 : i === current ? progress : 0
        return (
          <div key={i} style={{ width: seg, height: 3, borderRadius: 2, background: theme.line, overflow: 'hidden' }}>
            <div style={{ width: `${fill * 100}%`, height: '100%', background: theme.ink }} />
          </div>
        )
      })}
    </div>
  )
}
