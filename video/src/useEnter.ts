import { Easing, interpolate, useCurrentFrame } from 'remotion'

const ease = Easing.bezier(0.23, 1, 0.32, 1)

/** Fade + rise in at `at`, fade out `outBefore` frames before `end`. */
export function useEnter(at: number, end: number, rise = 24, outBefore = 10) {
  const frame = useCurrentFrame()
  const inP = interpolate(frame, [at, at + 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease })
  const outP = interpolate(frame, [end - outBefore, end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return { opacity: inP * outP, transform: `translateY(${(1 - inP) * rise}px)` }
}
