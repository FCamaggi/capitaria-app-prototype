// Generates one music bed per composition, sized to its current duration (run after recording).
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const OUTRO_FRAMES = { Walkthrough: 270, Launch: 210 }
const FILES = { Walkthrough: 'public/music-walkthrough.wav', Launch: 'public/music-launch.wav' }

const out = execFileSync('npx', ['remotion', 'compositions', 'src/index.ts'], { cwd: root, encoding: 'utf8' })
for (const id of Object.keys(OUTRO_FRAMES)) {
  const line = out.split('\n').find((l) => l.trim().startsWith(id + ' '))
  if (!line) throw new Error(`composition ${id} not found in:\n${out}`)
  const [fps, , frames] = line.trim().split(/\s+/).slice(1, 4).map(Number)
  const duration = frames / fps
  const outro = (frames - OUTRO_FRAMES[id]) / fps
  console.log(execFileSync('python3', ['-I', 'tools/music.py', FILES[id], String(duration), String(outro)], { cwd: root, encoding: 'utf8' }).trim())
}
