// The chapter strip shared by both cuts: per-slot screen (with held first/last frames) and per-slot text.
import type { CSSProperties } from 'react'
import { AbsoluteFill, Freeze, interpolate, Sequence, useCurrentFrame } from 'remotion'
import { Clip } from './Phone'
import type { Slot } from './timeline'

const XFADE = 12

/** Screens for all slots; each holds its first frame during the lead and its last frame during the tail. */
export function Screens({ slots, pad }: { slots: Slot[]; pad: number }) {
  const lead = Math.round(pad / 2)
  return (
    <>
      {slots.map((s) => (
        <Sequence key={s.chapter.id} from={s.from} durationInFrames={s.duration + XFADE} layout="none">
          <SlotScreen slot={s} lead={lead} />
        </Sequence>
      ))}
    </>
  )
}

function SlotScreen({ slot, lead }: { slot: Slot; lead: number }) {
  const frame = useCurrentFrame()
  const opacity = interpolate(frame, [0, XFADE], [0, 1], { extrapolateRight: 'clamp' })
  const clip = <Clip file={slot.file} title={slot.chapter.title} trimBefore={slot.clipFrom} />
  const tail = slot.duration + XFADE - lead - slot.clipDuration
  return (
    <AbsoluteFill style={{ opacity }}>
      <Sequence durationInFrames={lead} layout="none">
        <Freeze frame={0}>{clip}</Freeze>
      </Sequence>
      <Sequence from={lead} durationInFrames={slot.clipDuration} layout="none">
        {clip}
      </Sequence>
      <Sequence from={lead + slot.clipDuration} durationInFrames={tail} layout="none">
        <Freeze frame={slot.clipDuration - 1}>{clip}</Freeze>
      </Sequence>
    </AbsoluteFill>
  )
}

/** Renders `render(slot, index, progress)` for whichever slot is active. */
export function PerSlot({ slots, render, style }: { slots: Slot[]; style?: CSSProperties; render: (slot: Slot, index: number, local: number) => React.ReactNode }) {
  return (
    <>
      {slots.map((s, i) => (
        <Sequence key={s.chapter.id} from={s.from} durationInFrames={s.duration} layout="none">
          <Local slot={s} index={i} render={render} style={style} />
        </Sequence>
      ))}
    </>
  )
}

function Local({ slot, index, render, style }: { slot: Slot; index: number; style?: CSSProperties; render: (slot: Slot, index: number, local: number) => React.ReactNode }) {
  const frame = useCurrentFrame()
  return <div style={style}>{render(slot, index, frame)}</div>
}
