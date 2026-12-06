import type { ReactNode } from 'react'
import { AbsoluteFill, OffthreadVideo, staticFile } from 'remotion'
import { theme } from './theme'

/** Phone shell sized by screen height; clips are 780x1688 (ratio 0.462). */
export function Phone({ screenHeight, children }: { screenHeight: number; children: ReactNode }) {
  const screenWidth = Math.round(screenHeight * (780 / 1688))
  const bezel = Math.round(screenHeight * 0.016)
  const radius = Math.round(screenHeight * 0.075)
  return (
    <div
      style={{
        width: screenWidth + bezel * 2,
        height: screenHeight + bezel * 2,
        padding: bezel,
        borderRadius: radius + bezel,
        background: '#1a1a1a',
        boxShadow: '0 0 0 1.5px rgba(255,255,255,0.10), 0 40px 120px rgba(0,0,0,0.65)',
      }}
    >
      <div style={{ position: 'relative', width: screenWidth, height: screenHeight, borderRadius: radius, overflow: 'hidden', background: '#000' }}>
        {children}
      </div>
    </div>
  )
}

export function Clip({ file, title, trimBefore = 0 }: { file: string | null; title: string; trimBefore?: number }) {
  if (!file) {
    // Placeholder until the recorder has produced the clip.
    return (
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', color: theme.faint, fontFamily: theme.font, fontSize: 28 }}>
        {title}
      </AbsoluteFill>
    )
  }
  return <OffthreadVideo src={staticFile(file)} trimBefore={trimBefore || undefined} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
}
