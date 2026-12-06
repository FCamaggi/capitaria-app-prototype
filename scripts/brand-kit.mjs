// Generates the Brújula brand kit from HTML templates rendered with Playwright at exact pixel sizes.
// Web assets go to public/ (served by Pages); store, social and logo files go to brand/.
// Store screenshots are frames of the recorded walkthrough clips (video/public/clips, see video/scripts/record.mjs).
//
// Usage: node scripts/brand-kit.mjs
// Env: PLAYWRIGHT_MODULE (default: the cotizaciones copy of Playwright 1.65).
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PUBLIC = join(ROOT, 'public')
const BRAND = join(ROOT, 'brand')
const CLIPS = join(ROOT, 'video/public/clips')
const PW = process.env.PLAYWRIGHT_MODULE ?? '/home/fabrizio/code/cotizaciones/node_modules/playwright/index.mjs'
const { chromium } = await import(PW)

const C = { bg: '#0a0a0a', disc: '#161616', ink: '#f5f5f5', muted: '#a3a3a3', faint: '#6e6e6e', brand: '#43b649' }
const CHEVRON = '57.5,0 116.4,130.1 72.9,217.6 15.4,217.6 58.8,130.1 0,0'
const FONT = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600&display=swap"

/**
 * The mark: compass bezel (disc, ring, four ticks) with the chevron needle pointing forward.
 * `disc: false` drops the disc for use on an already dark tile; `ticks: false` for tiny sizes.
 */
function markSvg({ size, disc = true, ticks = true, ring = true, stroke = 1 } = {}) {
  const tw = 1.1 * stroke
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">
  ${disc ? `<circle cx="16" cy="16" r="16" fill="${C.disc}"/>` : ''}
  ${ring ? `<circle cx="16" cy="16" r="12.25" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="${0.75 * stroke}"/>` : ''}
  ${
    ticks
      ? `<g stroke="rgba(255,255,255,0.55)" stroke-width="${tw}" stroke-linecap="round">
    <line x1="16" y1="2.9" x2="16" y2="4.9"/><line x1="16" y1="27.1" x2="16" y2="29.1"/>
    <line x1="2.9" y1="16" x2="4.9" y2="16"/><line x1="27.1" y1="16" x2="29.1" y2="16"/></g>`
      : ''
  }
  <svg x="11.7" y="8" width="8.6" height="16" viewBox="0 0 116.4 217.6"><polygon points="${CHEVRON}" fill="${C.brand}"/></svg>
</svg>`
}

const page = (body, { w, h, bg = C.bg, extraCss = '' }) => `<!doctype html><html><head><meta charset="utf-8">
<link href="${FONT}" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
html,body{width:${w}px;height:${h}px;background:${bg};overflow:hidden}
body{font-family:'Bricolage Grotesque',system-ui,sans-serif;color:${C.ink};-webkit-font-smoothing:antialiased}
.word{font-weight:600;letter-spacing:-0.04em;line-height:1}
${extraCss}
</style></head><body>${body}</body></html>`

function frameFromClip(id, seconds, outDir) {
  const out = join(outDir, `${id}-${seconds}.png`)
  execFileSync('/usr/bin/ffmpeg', ['-v', 'error', '-y', '-ss', String(seconds), '-i', join(CLIPS, `${id}.mp4`), '-frames:v', '1', out])
  return `data:image/png;base64,${readFileSync(out).toString('base64')}`
}

/** Phone mock around a screenshot (780x1688 ratio). */
const phone = (src, screenH) => {
  const w = Math.round((screenH * 780) / 1688)
  const bez = Math.round(screenH * 0.016)
  const r = Math.round(screenH * 0.075)
  return `<div style="padding:${bez}px;border-radius:${r + bez}px;background:#1a1a1a;box-shadow:0 0 0 2px rgba(255,255,255,.1),0 40px 120px rgba(0,0,0,.6);width:${w + bez * 2}px">
  <img src="${src}" style="display:block;width:${w}px;height:${screenH}px;border-radius:${r}px;object-fit:cover"></div>`
}

const STORE_SHOTS = [
  { id: 'home', t: 1, title: 'Practica con saldo simulado', sub: 'Sin papeles para empezar.' },
  { id: 'trade', t: 6, title: 'Tu límite, en pesos', sub: 'La app calcula lotes, margen y spread.' },
  { id: 'position', t: 4, title: 'Un aviso antes del margin call', sub: 'Con salidas claras y tu ejecutiva al tanto.' },
  { id: 'copilot', t: 11, title: 'Un copiloto con tus números', sub: 'Y una persona cuando la necesitas.' },
  { id: 'deposit', t: 12.3, title: 'Deposita sin comprobantes', sub: 'Cada etapa con su hora.' },
  { id: 'withdraw', t: 13.5, title: 'Tu retiro, hora a hora', sub: 'Sabes cuándo llega a tu banco.' },
]

const browser = await chromium.launch()
const ctx = await browser.newContext({ deviceScaleFactor: 1 })
const tab = await ctx.newPage()

async function render(html, w, h, file, { omitBackground = false } = {}) {
  await tab.setViewportSize({ width: w, height: h })
  await tab.setContent(html, { waitUntil: 'networkidle' })
  await tab.evaluate(() => document.fonts.ready)
  mkdirSync(join(file, '..'), { recursive: true })
  await tab.screenshot({ path: file, omitBackground, type: 'png' })
  console.log('wrote', file.replace(ROOT, ''), `${w}x${h}`)
}

const centered = (inner) => `<div style="width:100%;height:100%;display:grid;place-items:center">${inner}</div>`

// --- Logo files -------------------------------------------------------------
mkdirSync(BRAND, { recursive: true })
writeFileSync(join(BRAND, 'logo-mark.svg'), markSvg({ size: 512 }) + '\n')
writeFileSync(join(PUBLIC, 'favicon.svg'), markSvg({ size: 32, stroke: 1.4 }) + '\n')
await render(page(centered(markSvg({ size: 1024 })), { w: 1024, h: 1024, bg: 'transparent' }), 1024, 1024, join(BRAND, 'logo-mark-1024.png'), { omitBackground: true })
for (const [name, bg, ink] of [
  ['logo-lockup-dark.png', C.bg, C.ink],
  ['logo-lockup-light.png', '#ffffff', '#0a0a0a'],
]) {
  const body = `<div style="height:100%;display:flex;align-items:center;justify-content:center;gap:56px">${markSvg({ size: 240 })}<span class="word" style="font-size:220px;color:${ink}">Brújula</span></div>`
  await render(page(body, { w: 1600, h: 480, bg }), 1600, 480, join(BRAND, name))
}

// --- Web icons ----------------------------------------------------------------
// Opaque tiles: the bezel sits on the brand black; the disc is dropped so the tile itself is the compass face.
const tile = (size, markRatio, bg = C.bg) =>
  page(centered(markSvg({ size: Math.round(size * markRatio), disc: false, stroke: size < 64 ? 1.6 : 1 })), { w: size, h: size, bg })
await render(tile(180, 0.82), 180, 180, join(PUBLIC, 'apple-touch-icon.png'))
await render(tile(192, 0.86), 192, 192, join(PUBLIC, 'icon-192.png'))
await render(tile(512, 0.86), 512, 512, join(PUBLIC, 'icon-512.png'))
// Maskable: everything important inside the 409 px safe circle (80%).
await render(tile(512, 0.72), 512, 512, join(PUBLIC, 'icon-maskable-512.png'))
const scratch = mkdtempSync(join(tmpdir(), 'brujula-kit-'))
for (const s of [16, 32, 48]) {
  await render(page(centered(markSvg({ size: s, stroke: s <= 16 ? 2 : 1.5, ticks: s >= 32 })), { w: s, h: s, bg: 'transparent' }), s, s, join(scratch, `ico-${s}.png`), {
    omitBackground: true,
  })
}
execFileSync('python3', [
  '-I',
  '-c',
  'import sys;from PIL import Image;d=sys.argv[1];ims=[Image.open(f"{d}/ico-{s}.png").convert("RGBA") for s in (48,32,16)];ims[0].save(sys.argv[2],sizes=[(48,48),(32,32),(16,16)],append_images=ims[1:])',
  scratch,
  join(PUBLIC, 'favicon.ico'),
])
console.log('wrote /public/favicon.ico 16/32/48')

// --- Store icons ----------------------------------------------------------------
await render(tile(1024, 0.86), 1024, 1024, join(BRAND, 'store/app-icon-ios-1024.png'))
await render(tile(512, 0.86), 512, 512, join(BRAND, 'store/play-icon-512.png'))
// Android adaptive icon at 4x: 108 dp = 432 px, safe zone 66 dp = 264 px, logo ~60 dp.
await render(page(centered(markSvg({ size: 240, disc: false })), { w: 432, h: 432, bg: 'transparent' }), 432, 432, join(BRAND, 'store/android-adaptive-foreground.png'), {
  omitBackground: true,
})
await render(page('', { w: 432, h: 432, bg: C.bg }), 432, 432, join(BRAND, 'store/android-adaptive-background.png'))

// --- Social card and feature graphic ------------------------------------------------
const hasClips = existsSync(join(CLIPS, 'trade.mp4'))
const shots = Object.fromEntries(hasClips ? STORE_SHOTS.map((s) => [s.id, frameFromClip(s.id, s.t, scratch)]) : [])
const heroShot = shots.trade
const lockup = (markSize, fontSize) =>
  `<div style="display:flex;align-items:center;gap:${Math.round(markSize * 0.3)}px">${markSvg({ size: markSize })}<span class="word" style="font-size:${fontSize}px">Brújula</span></div>`

const og = `<div style="position:relative;height:100%;padding:80px 90px;display:flex;flex-direction:column;justify-content:center;background:radial-gradient(90% 120% at 80% 40%,#161616 0%,${C.bg} 60%)">
  ${lockup(84, 78)}
  <p style="font-size:52px;font-weight:600;letter-spacing:-0.03em;line-height:1.08;margin-top:44px;max-width:620px">Opera sabiendo dónde estás.</p>
  <p style="font-size:26px;color:${C.muted};margin-top:20px;max-width:600px;line-height:1.35">Prototipo para el Capitaria App Challenge: tu límite en pesos, avisos antes del margin call y tu plata a la vista.</p>
  ${heroShot ? `<div style="position:absolute;right:90px;top:70px">${phone(heroShot, 760)}</div>` : ''}
</div>`
await render(page(og, { w: 1200, h: 630 }), 1200, 630, join(PUBLIC, 'og-image.png'))

const feature = `<div style="height:100%;display:flex;align-items:center;justify-content:space-between;padding:0 80px;background:radial-gradient(90% 140% at 75% 50%,#161616 0%,${C.bg} 60%);position:relative">
  <div>${lockup(84, 80)}<p style="font-size:32px;color:${C.muted};margin-top:24px;max-width:440px">Opera sabiendo dónde estás.</p></div>
  ${heroShot ? `<div style="position:absolute;right:70px;top:56px">${phone(heroShot, 700)}</div>` : ''}
</div>`
await render(page(feature, { w: 1024, h: 500 }), 1024, 500, join(BRAND, 'store/play-feature-graphic-1024x500.png'))

// --- Store screenshots ----------------------------------------------------------------
if (!hasClips) {
  console.warn('skip store screenshots: no clips in video/public/clips (run `npm run record` in video/)')
} else {
  for (const [dir, w, h] of [
    ['ios-6.9', 1320, 2868],
    ['play-phone', 1080, 1920],
  ]) {
    const k = w / 1320
    const screenH = Math.round(dir === 'play-phone' ? h * 0.66 : h * 0.7)
    for (const [i, s] of STORE_SHOTS.entries()) {
      const body = `<div style="height:100%;display:flex;flex-direction:column;align-items:center;padding-top:${Math.round(h * 0.07)}px;background:radial-gradient(100% 70% at 50% 75%,#171717 0%,${C.bg} 70%)">
        <p class="word" style="font-size:${Math.round(108 * k)}px;text-align:center;max-width:${Math.round(w * 0.86)}px;letter-spacing:-0.035em;line-height:1.04">${s.title}</p>
        <p style="font-size:${Math.round(52 * k)}px;color:${C.muted};margin-top:${Math.round(28 * k)}px;text-align:center">${s.sub}</p>
        <div style="margin-top:${Math.round(h * 0.05)}px">${phone(shots[s.id], screenH)}</div>
      </div>`
      await render(page(body, { w, h }), w, h, join(BRAND, `store/screenshots/${dir}/${String(i + 1).padStart(2, '0')}-${s.id}.png`))
    }
  }
}

// --- Landing media ------------------------------------------------------------------
// The landing's phone screenshots (740x1648) and the stages video (370x824, 4 stages x 5 s) come from the same
// clips, so they never show outdated copy. Clips are 780x1688: scale to height, then center-crop the width.
if (hasClips) {
  const LANDING = join(PUBLIC, 'landing')
  for (const [name, id, t] of [
    ['shot-trade.png', 'trade', 1],
    ['shot-alert.png', 'position', 4],
    ['shot-deposit.png', 'deposit', 1],
  ]) {
    execFileSync('/usr/bin/ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', join(CLIPS, `${id}.mp4`), '-frames:v', '1', '-vf', 'scale=-2:1648,crop=740:1648', join(LANDING, name)])
    console.log('wrote', `/public/landing/${name}`, '740x1648')
  }
  // Stage order matches HowItWorks: Practicar, Verificar, Depositar, Operar.
  const stages = [
    ['home', 0.5],
    ['verify', 5],
    ['deposit', 6],
    ['trade', 6],
  ]
  const inputs = stages.flatMap(([id, t]) => ['-ss', String(t), '-t', '5', '-i', join(CLIPS, `${id}.mp4`)])
  const filter =
    stages.map((_, i) => `[${i}:v]scale=-2:824,crop=370:824,fps=30,setsar=1[v${i}]`).join(';') + `;${stages.map((_, i) => `[v${i}]`).join('')}concat=n=4:v=1:a=0[out]`
  execFileSync('/usr/bin/ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', filter, '-map', '[out]', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '34', '-row-mt', '1', '-an', join(LANDING, 'demo.webm')])
  execFileSync('/usr/bin/ffmpeg', ['-v', 'error', '-y', '-ss', '0.5', '-i', join(CLIPS, 'home.mp4'), '-frames:v', '1', '-vf', 'scale=-2:1648,crop=740:1648', join(LANDING, 'demo-poster.png')])
  console.log('wrote /public/landing/demo.webm 370x824 20 s and demo-poster.png')
}

await browser.close()
rmSync(scratch, { recursive: true, force: true })

// Apple rejects screenshots and app icons with an alpha channel: flatten every opaque store asset.
execFileSync('python3', [
  '-I',
  '-c',
  `import sys,glob
from PIL import Image
for f in glob.glob(sys.argv[1]+'/store/**/*.png',recursive=True):
    if 'foreground' in f: continue
    im=Image.open(f)
    if im.mode!='RGB': im.convert('RGB').save(f)
for f in [sys.argv[2]+'/og-image.png',sys.argv[2]+'/apple-touch-icon.png']:
    im=Image.open(f)
    if im.mode!='RGB': im.convert('RGB').save(f)`,
  BRAND,
  PUBLIC,
])
console.log('flattened opaque store and social assets to RGB')
