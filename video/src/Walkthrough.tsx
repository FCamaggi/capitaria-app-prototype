// 16:9 walkthrough: intro, every journey chapter with the phone on the right and plain copy on the left, calm outro.
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { PerSlot, Screens } from './Chapters'
import { Phone } from './Phone'
import { Counter, IntroCard, OutroCard, Rail } from './scenes'
import { useEnter } from './useEnter'
import { WALK, walkthroughLayout, type CutProps, type Slot } from './timeline'
import { theme } from './theme'


function Background() {
  return <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 70% 50%, ${theme.bg2} 0%, ${theme.bg} 60%)` }} />
}

/** Music bed (tools/music.py): fades in, and fades out with the outro so the video never stops mid-note. */
export function Music({ src, total }: { src: string; total: number }) {
  return (
    <Audio
      src={staticFile(src)}
      volume={(f) => interpolate(f, [0, 30, total - 90, total - 6], [0, 0.55, 0.55, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
    />
  )
}

export function Walkthrough({ manifest, music }: CutProps) {
  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()
  const { slots, end } = walkthroughLayout(manifest)
  const enter = spring({ frame: frame - (WALK.intro - 24), fps, config: { damping: 200 } })
  const exit = spring({ frame: frame - (end - 18), fps, config: { damping: 200 } })
  const phoneX = interpolate(enter, [0, 1], [700, 0]) + interpolate(exit, [0, 1], [0, 700])
  const phoneOpacity = enter * (1 - exit)

  return (
    <AbsoluteFill style={{ fontFamily: theme.font, color: theme.ink }}>
      <Background />
      <Sequence durationInFrames={WALK.intro + 6}>
        <IntroCard />
      </Sequence>

      <AbsoluteFill style={{ left: 1060, top: 0, width: 760, alignItems: 'center', justifyContent: 'center', transform: `translateX(${phoneX}px)`, opacity: phoneOpacity }}>
        <Phone screenHeight={900}>
          <Screens slots={slots} pad={WALK.pad} />
        </Phone>
      </AbsoluteFill>

      <PerSlot
        slots={slots}
        style={{ position: 'absolute', left: 160, top: 0, bottom: 0, width: 800, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
        render={(slot, i) => <ChapterText slot={slot} index={i} total={slots.length} />}
      />

      <PerSlot
        slots={slots}
        style={{ position: 'absolute', left: 160, top: 960 }}
        render={(slot, i, local) => <Rail count={slots.length} current={i} progress={Math.min(1, local / slot.duration)} width={760} />}
      />

      <Sequence from={end} durationInFrames={WALK.outro}>
        <OutroCard />
      </Sequence>
      {music && <Music src={music} total={durationInFrames} />}
    </AbsoluteFill>
  )
}

function ChapterText({ slot, index, total }: { slot: Slot; index: number; total: number }) {
  const end = slot.duration
  return (
    <>
      <div style={useEnter(2, end, 16)}>
        <Counter index={index} total={total} />
      </div>
      <div style={{ ...useEnter(6, end), fontSize: 92, fontWeight: 600, letterSpacing: '-0.035em', lineHeight: 1.02, marginTop: 28 }}>{slot.chapter.title}</div>
      <div style={{ ...useEnter(14, end), fontSize: 40, lineHeight: 1.35, color: theme.muted, marginTop: 28, maxWidth: 760 }}>{slot.chapter.body}</div>
    </>
  )
}
