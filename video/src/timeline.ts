import { CHAPTERS, LAUNCH_IDS, type Chapter, type ChapterId, type ClipManifest } from './chapters'
import { FPS } from './theme'

export type Slot = { chapter: Chapter; file: string | null; from: number; duration: number; clipFrom: number; clipDuration: number }

const PLACEHOLDER = 10 * FPS

/**
 * Lays chapters end to end. Each slot holds its clip plus `pad` frames of air (half before, half after),
 * so text can arrive before the clip moves and the last frame can rest.
 */
export function layout(manifest: ClipManifest | null, ids: ChapterId[], opts: { start: number; pad: number; maxClip?: number }) {
  let cursor = opts.start
  const slots: Slot[] = ids.map((id) => {
    const chapter = CHAPTERS.find((c) => c.id === id)!
    const entry = manifest?.chapters.find((c) => c.id === id)
    const full = entry?.durationInFrames ?? PLACEHOLDER
    const clipFrom = opts.maxClip ? Math.min(Math.round((chapter.launchFrom ?? 0) * FPS), Math.max(0, full - opts.maxClip)) : 0
    const clipDuration = opts.maxClip ? Math.min(full - clipFrom, opts.maxClip) : full
    const slot = { chapter, file: entry?.file ?? null, from: cursor, duration: clipDuration + opts.pad, clipFrom, clipDuration }
    cursor += slot.duration
    return slot
  })
  return { slots, end: cursor }
}

export type CutProps = { manifest: ClipManifest | null; music: string | null }

export const WALK = { intro: 150, pad: 36, outro: 270 }
export const LAUNCH = { intro: 90, pad: 24, outro: 210, maxClip: 7 * FPS }

export const walkthroughLayout = (m: ClipManifest | null) => layout(m, CHAPTERS.map((c) => c.id), { start: WALK.intro, pad: WALK.pad })
export const launchLayout = (m: ClipManifest | null) => layout(m, LAUNCH_IDS, { start: LAUNCH.intro, pad: LAUNCH.pad, maxClip: LAUNCH.maxClip })
