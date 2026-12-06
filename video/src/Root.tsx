import { Composition, staticFile } from 'remotion'
import type { ClipManifest } from './chapters'
import { Launch } from './Launch'
import { FPS } from './theme'
import { LAUNCH, launchLayout, WALK, walkthroughLayout, type CutProps } from './timeline'
import { Walkthrough } from './Walkthrough'

async function loadManifest(): Promise<ClipManifest | null> {
  try {
    const res = await fetch(staticFile('clips/manifest.json'))
    return res.ok ? ((await res.json()) as ClipManifest) : null
  } catch {
    return null
  }
}

async function music(file: string) {
  try {
    return (await fetch(staticFile(file), { method: 'HEAD' })).ok ? file : null
  } catch {
    return null
  }
}

const defaults: CutProps = { manifest: null, music: null }

export function Root() {
  return (
    <>
      <Composition
        id="Walkthrough"
        component={Walkthrough}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={300}
        defaultProps={defaults}
        calculateMetadata={async () => {
          const manifest = await loadManifest()
          return { durationInFrames: walkthroughLayout(manifest).end + WALK.outro, props: { manifest, music: await music('music-walkthrough.wav') } }
        }}
      />
      <Composition
        id="Launch"
        component={Launch}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={300}
        defaultProps={defaults}
        calculateMetadata={async () => {
          const manifest = await loadManifest()
          return { durationInFrames: launchLayout(manifest).end + LAUNCH.outro, props: { manifest, music: await music('music-launch.wav') } }
        }}
      />
    </>
  )
}
