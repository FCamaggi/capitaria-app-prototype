// 9:16 launch cut: fewer chapters, trimmed clips, title above a large phone, same outro.
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { PerSlot, Screens } from './Chapters'
import { Phone } from './Phone'
import { Counter, IntroCard, OutroCard, Rail } from './scenes'
import { useEnter } from './useEnter'
import { theme } from './theme'
import { LAUNCH, launchLayout, type CutProps } from './timeline'
import { Music } from './Walkthrough'

export function Launch({ manifest, music }: CutProps) {
  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()
  const { slots, end } = launchLayout(manifest)
  const enter = spring({ frame: frame - (LAUNCH.intro - 20), fps, config: { damping: 200 } })
  const exit = spring({ frame: frame - (end - 16), fps, config: { damping: 200 } })
  const phoneY = interpolate(enter, [0, 1], [900, 0]) + interpolate(exit, [0, 1], [0, 900])

  return (
    <AbsoluteFill style={{ fontFamily: theme.font, color: theme.ink, background: theme.bg }}>
      <Sequence durationInFrames={LAUNCH.intro + 6}>
        <IntroCard scale={0.8} />
      </Sequence>

      <PerSlot
        slots={slots}
        style={{ position: 'absolute', left: 90, right: 90, top: 120 }}
        render={(slot, i) => <LaunchText title={slot.chapter.title} body={slot.chapter.body} index={i} total={slots.length} end={slot.duration} />}
      />

      <AbsoluteFill style={{ top: 520, alignItems: 'center', justifyContent: 'flex-start', transform: `translateY(${phoneY}px)`, opacity: enter * (1 - exit) }}>
        <Phone screenHeight={1240}>
          <Screens slots={slots} pad={LAUNCH.pad} />
        </Phone>
      </AbsoluteFill>

      <PerSlot
        slots={slots}
        style={{ position: 'absolute', left: 90, top: 1840 }}
        render={(slot, i, local) => <Rail count={slots.length} current={i} progress={Math.min(1, local / slot.duration)} width={900} />}
      />

      <Sequence from={end} durationInFrames={LAUNCH.outro}>
        <OutroCard scale={0.78} />
      </Sequence>
      {music && <Music src={music} total={durationInFrames} />}
    </AbsoluteFill>
  )
}

function LaunchText({ title, body, index, total, end }: { title: string; body: string; index: number; total: number; end: number }) {
  return (
    <>
      <div style={useEnter(2, end, 12)}>
        <Counter index={index} total={total} size={30} />
      </div>
      <div style={{ ...useEnter(5, end), fontSize: 84, fontWeight: 600, letterSpacing: '-0.035em', lineHeight: 1.02, marginTop: 22 }}>{title}</div>
      <div style={{ ...useEnter(12, end), fontSize: 38, lineHeight: 1.32, color: theme.muted, marginTop: 20 }}>{body}</div>
    </>
  )
}
