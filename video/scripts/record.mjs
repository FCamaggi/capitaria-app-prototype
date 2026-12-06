// Records one phone-sized clip per walkthrough chapter from the built prototype.
//
// Usage (from video/):
//   node scripts/record.mjs                 # every chapter
//   node scripts/record.mjs trade copilot   # only these chapters, manifest updated in place
//
// Needs the production build served locally, e.g. from the repo root:
//   npm run build && npx vite preview --port 4174 --strictPort
//
// Env:
//   BASE_URL           app origin (default http://localhost:4174/)
//   PLAYWRIGHT_MODULE  path to Playwright's index.mjs (default: the copy in ~/code/cotizaciones)
//   FFMPEG             ffmpeg binary (default /usr/bin/ffmpeg)
//
// Every chapter starts from a fresh browser context, so chapters can be recorded independently.
// Off-camera setup (for example verifying identity before the deposit chapter) uses the same UI
// a real user would; only the frames of the chapter itself are kept.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const CLIPS_DIR = path.resolve(HERE, '../public/clips')
const MANIFEST = path.join(CLIPS_DIR, 'manifest.json')

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4174/'
const PLAYWRIGHT_MODULE = process.env.PLAYWRIGHT_MODULE ?? '/home/fabrizio/code/cotizaciones/node_modules/playwright/index.mjs'
const FFMPEG = process.env.FFMPEG ?? '/usr/bin/ffmpeg'

const FPS = 30
const VIEWPORT = { width: 390, height: 844 }
const SCALE = 2
const OUT_W = VIEWPORT.width * SCALE // 780
const OUT_H = VIEWPORT.height * SCALE // 1688
const USER = { name: 'Camila Rojas', country: 'cl' }

// Contract order (odd/tasks/remotion-walkthrough.md, "Chapters").
const CHAPTER_IDS = ['welcome', 'signup', 'home', 'trade', 'position', 'copilot', 'verify', 'deposit', 'journal', 'withdraw']

// Anything that is not the app itself stays out of the frame: the presenter guide pill and drawer,
// and desktop scrollbars a phone would not draw.
const HIDE_CSS = `
.guide-pill, .guide-drawer { display: none !important; }
* { scrollbar-width: none !important; }
*::-webkit-scrollbar { display: none !important; }
`

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const DEBUG = Boolean(process.env.REC_DEBUG)

/** With REC_DEBUG=1, logs how long each input helper really took (pacing is wall-clock in the clip). */
function timed(name, fn) {
  return async (...args) => {
    const t = Date.now()
    const result = await fn(...args)
    if (DEBUG) console.log(`  ${name} ${Date.now() - t} ms`)
    return result
  }
}

function appUrl(extra = {}) {
  const params = new URLSearchParams({ name: USER.name, country: USER.country, ...extra })
  return new URL(`#/app?${params.toString().replace(/\+/g, '%20')}`, BASE_URL).toString()
}

// ---------------------------------------------------------------------------
// Recording: CDP screencast -> timestamped JPEGs -> constant 30 fps -> H.264
// ---------------------------------------------------------------------------

class Recorder {
  constructor(page, workDir) {
    this.page = page
    this.workDir = workDir
    this.rawDir = path.join(workDir, 'raw')
    this.seqDir = path.join(workDir, 'seq')
    fs.mkdirSync(this.rawDir, { recursive: true })
    fs.mkdirSync(this.seqDir, { recursive: true })
    this.frames = []
    this.active = false
  }

  async start() {
    this.cdp = await this.page.context().newCDPSession(this.page)
    this.cdp.on('Page.screencastFrame', (frame) => {
      if (this.active) {
        const file = path.join(this.rawDir, `raw_${String(this.frames.length).padStart(6, '0')}.jpg`)
        fs.writeFileSync(file, Buffer.from(frame.data, 'base64'))
        this.frames.push({ file, ts: frame.metadata.timestamp })
      }
      this.cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {})
    })
    this.active = true
    this.startedAt = Date.now() / 1000
    await this.cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: OUT_W, maxHeight: OUT_H, everyNthFrame: 1 })
  }

  /** Stops capturing, resamples to constant FPS and encodes. Returns the clip length in frames. */
  async stop(outFile) {
    const endedAt = Date.now() / 1000
    this.active = false
    await this.cdp.send('Page.stopScreencast').catch(() => {})
    await this.cdp.detach().catch(() => {})
    if (this.frames.length === 0) throw new Error('screencast produced no frames')

    const frames = this.frames.filter((f) => typeof f.ts === 'number').sort((a, b) => a.ts - b.ts)
    const t0 = frames[0].ts
    const count = Math.max(1, Math.round((endedAt - t0) * FPS))
    let j = 0
    for (let i = 0; i < count; i++) {
      const t = t0 + i / FPS
      while (j + 1 < frames.length && frames[j + 1].ts <= t) j++
      fs.linkSync(frames[j].file, path.join(this.seqDir, `f_${String(i).padStart(6, '0')}.jpg`))
    }

    execFileSync(
      FFMPEG,
      [
        '-y', '-loglevel', 'error',
        '-framerate', String(FPS),
        '-i', path.join(this.seqDir, 'f_%06d.jpg'),
        '-vf', `scale=${OUT_W}:${OUT_H}:flags=lanczos`,
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium',
        '-r', String(FPS), '-movflags', '+faststart',
        outFile,
      ],
      { stdio: 'inherit' },
    )
    return { durationInFrames: count, sourceFrames: frames.length }
  }
}

// ---------------------------------------------------------------------------
// Human-paced input helpers
// ---------------------------------------------------------------------------

/** Keeps the target inside the visible area (above the tab bar or sticky CTA) with a smooth wheel scroll. */
const reveal = timed('reveal', async function reveal(page, locator, { extraBottom = 0 } = {}) {
  await locator.waitFor({ state: 'visible' })
  // Pinned UI (sticky CTA, sheets, tab bar, banners, composer) never scrolls; elsewhere, find the
  // visible band of the scrolling screen: below the top bar, above the tab bar or sticky CTA.
  const band = await locator.evaluate((el) => {
    if (el.closest('.sticky-cta, .sheet-layer, .tabbar, .push, .chat-compose, .toast-host, .topbar, .home-head')) return null
    const layer = el.closest('.stack-layer')
    if (!layer) return null
    const top = layer.querySelector('.topbar')?.getBoundingClientRect().bottom ?? layer.getBoundingClientRect().top
    const covers = [...document.querySelectorAll('.tabbar, .sticky-cta')].map((n) => n.getBoundingClientRect().top)
    const bottom = Math.min(layer.getBoundingClientRect().bottom, ...covers)
    return { top: top + 8, bottom: bottom - 12 }
  })
  if (!band) return
  let lastY = null
  for (let attempt = 0; attempt < 3; attempt++) {
    const box = await locator.boundingBox()
    if (!box || box.y === lastY) return // nothing left to scroll
    lastY = box.y
    let delta = 0
    if (box.y + box.height > band.bottom - extraBottom) delta = box.y + box.height - (band.bottom - extraBottom) + 24
    else if (box.y < band.top) delta = box.y - band.top - 24
    if (Math.abs(delta) < 2) return
    await smoothScroll(page, delta)
    await sleep(200)
  }
})

/**
 * Wheel scroll with an eased, time-based gesture so it reads as a finger swipe. Time-based (not
 * step-based) so the gesture keeps its length even when each input round trip is slow.
 */
const smoothScroll = timed('smoothScroll', async function smoothScroll(page, delta, { x = VIEWPORT.width / 2, y = VIEWPORT.height * 0.45, duration } = {}) {
  await page.mouse.move(x, y)
  const ms = duration ?? Math.min(1400, Math.max(450, Math.abs(delta) * 2.2))
  const start = Date.now()
  let done = 0
  while (done !== delta) {
    const k = Math.min(1, (Date.now() - start) / ms)
    const target = delta * (0.5 - 0.5 * Math.cos(Math.PI * k))
    const step = k >= 1 ? delta - done : target - done
    if (Math.abs(step) >= 1 || k >= 1) {
      await page.mouse.wheel(0, step)
      done += step
    }
    await sleep(12)
  }
})

/** Tap after scrolling the target into view, then give the viewer time to read the result. */
const tap = timed('tap', async function tap(page, locator, after = 1400) {
  await reveal(page, locator)
  await locator.click()
  if (after) await sleep(after)
})

/** Press, move in many small eased steps (time-based), release. */
const drag = timed('drag', async function drag(page, from, to, durationMs = 1200) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await sleep(120)
  const start = Date.now()
  for (;;) {
    const k = Math.min(1, (Date.now() - start) / durationMs)
    const e = 0.5 - 0.5 * Math.cos(Math.PI * k)
    await page.mouse.move(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e)
    if (k >= 1) break
    await sleep(10)
  }
  await sleep(120)
  await page.mouse.up()
})

const typeInto = timed('typeInto', async function typeInto(page, locator, text, delay = 95) {
  await reveal(page, locator)
  await locator.click()
  await page.keyboard.press('ControlOrMeta+A')
  await sleep(250)
  await locator.pressSequentially(text, { delay })
})

const byText = (page, selector, text) => page.locator(selector, { hasText: text }).first()

/** Opens the app straight on Home (deep link, no splash) and waits for it to settle. */
async function openHome(page) {
  await page.goto(appUrl({ screen: 'home' }))
  await page.locator('.home-head').waitFor()
  await sleep(1200)
}

/** Off-camera: completes the guided verification and waits for the automatic approval. */
async function completeVerification(page) {
  await byText(page, '.path-item', 'Verifica tu identidad').click()
  await byText(page, 'button', 'Están bien').click()
  await byText(page, 'button', 'Simular foto del documento').click()
  await byText(page, 'button', 'Continuar').click({ timeout: 8000 })
  await byText(page, 'button', 'Simular selfie').click()
  await byText(page, 'button', 'Enviar a revisión').click({ timeout: 8000 })
  await page.getByText('Identidad verificada').waitFor({ timeout: 10000 })
}

/** Off-camera: from the approved verification, makes the first deposit and waits until it is available. */
async function completeDeposit(page) {
  await byText(page, 'button', 'Hacer mi primer depósito').click()
  await byText(page, 'button', 'Simular transferencia').click()
  await byText(page, 'button', 'Operar con mi cuenta real').waitFor({ timeout: 10000 })
}

// ---------------------------------------------------------------------------
// Chapters. `setup` runs off-camera; `run` is what the clip shows.
// ---------------------------------------------------------------------------

const CHAPTERS = {
  welcome: {
    // Splash, welcome screen, then «¿Con quién estoy operando?» and its per-country answer.
    async setup() {},
    async run(page, rec) {
      const loaded = page.goto(appUrl())
      await page.locator('.splash').waitFor({ timeout: 10000 })
      await rec.start()
      await loaded
      await page.locator('.screen-welcome').waitFor()
      await sleep(3400)
      await tap(page, byText(page, 'button', '¿Con quién estoy operando?'), 2400)
      await tap(page, byText(page, '.segmented button, [role="radio"]', 'México'), 1900)
      await tap(page, byText(page, '.segmented button, [role="radio"]', 'Chile'), 1200)
      await smoothScroll(page, 360)
      await sleep(2000)
    },
  },

  signup: {
    // Registration with only name, e-mail and country.
    async setup(page) {
      await page.goto(appUrl())
      await page.locator('.screen-welcome').waitFor()
      await page.locator('.splash').waitFor({ state: 'detached', timeout: 10000 })
      await sleep(900)
    },
    async run(page, rec) {
      await rec.start()
      await sleep(1000)
      await tap(page, byText(page, 'button', 'Crear cuenta de práctica'), 1800)
      await typeInto(page, page.locator('.field', { hasText: 'Nombre y apellido' }).locator('input'), USER.name)
      await sleep(700)
      await typeInto(page, page.locator('input[type="email"]'), 'camila@ejemplo.cl', 75)
      await sleep(1100)
      await tap(page, byText(page, 'button[type="submit"]', 'Crear cuenta de práctica'), 0)
      await page.locator('.home-head').waitFor({ timeout: 8000 })
      await sleep(2300)
    },
  },

  home: {
    // Home with the practice account, the path to the first deposit, markets and the week.
    async setup() {},
    async run(page, rec) {
      const loaded = page.goto(appUrl({ screen: 'home' }))
      await page.locator('.home-head').waitFor()
      await rec.start()
      await loaded
      await sleep(2600)
      await smoothScroll(page, 420)
      await sleep(1800)
      await smoothScroll(page, 420)
      await sleep(2000)
      await smoothScroll(page, -840)
      await sleep(1500)
    },
  },

  trade: {
    // Order in pesos: set the limit, drag the stop on the chart, review and confirm.
    async setup(page) {
      await openHome(page)
    },
    async run(page, rec) {
      await rec.start()
      await sleep(700)
      await tap(page, byText(page, '.path-item', 'Haz tu primera operación de práctica'), 1400)

      // Slide the limit up one stop to show the risk warning, then type the limit back in pesos.
      const track = page.locator('.amount-track')
      await reveal(page, track, { extraBottom: 20 })
      const tb = await track.boundingBox()
      const thumb = await page.locator('.amount-thumb').boundingBox()
      const stopStep = (tb.width - thumb.width) / 7
      const tx = thumb.x + thumb.width / 2
      const ty = thumb.y + thumb.height / 2
      await drag(page, { x: tx, y: ty }, { x: tx + stopStep, y: ty }, 800)
      await sleep(1400)
      await typeInto(page, page.locator('#risk-input'), '20000', 90)
      await sleep(300)
      await page.locator('.quote').first().click() // tap outside the field, as a user would to dismiss the keyboard
      await sleep(900)

      // Drag the red stop-loss line further from the entry.
      const chart = page.locator('.chart')
      await smoothScroll(page, -600, { duration: 700 }) // back to the top: the ticket header and the chart
      await sleep(400)
      const line = await page.locator('.chart-stop-line').boundingBox()
      const cb = await chart.boundingBox()
      const sx = cb.x + cb.width * 0.42
      const sy = line.y + line.height / 2
      await drag(page, { x: sx, y: sy }, { x: sx, y: sy + 36 }, 1300)
      await sleep(1500)

      await tap(page, byText(page, '.sticky-cta button', 'Revisar'), 2300)
      await tap(page, byText(page, '.sheet button', 'Confirmar'), 0)
      await page.locator('.balance-value').first().waitFor({ timeout: 8000 })
      await page.getByText('Tu operación', { exact: true }).waitFor({ timeout: 8000 })
      await sleep(1900)
    },
  },

  position: {
    // Open position; the price falls, the margin alert arrives and offers its two exits.
    async setup(page) {
      await openHome(page)
      // The price drop is a presenter control: it lives in the guide (hidden from the frame by HIDE_CSS).
      // «Alerta protectora» opens the real-account position and starts the simulated fall.
      await page.evaluate(() => document.querySelector('.guide-pill')?.click())
      await page.waitForFunction(() => [...document.querySelectorAll('.guide-beat')].some((b) => b.textContent.includes('Alerta protectora')))
      await page.evaluate(() => [...document.querySelectorAll('.guide-beat')].find((b) => b.textContent.includes('Alerta protectora')).click())
      await page.getByText('Tu operación', { exact: true }).waitFor()
      await sleep(450)
    },
    async run(page, rec) {
      await rec.start()
      await page.locator('.push').waitFor({ timeout: 20000 })
      await sleep(2300)
      await tap(page, page.locator('.push'), 3600)
      await tap(page, byText(page, '.sheet button', 'Cerrar la mitad'), 3000)
    },
  },

  copilot: {
    // Ask a question, read the answer, hand off to the executive with context.
    async setup(page) {
      await openHome(page)
    },
    async run(page, rec) {
      await rec.start()
      await sleep(900)
      await tap(page, byText(page, '.tabbar button', 'Copiloto'), 1800)
      await typeInto(page, page.getByLabel('Tu pregunta'), '¿Compro dólares hoy?', 85)
      await sleep(500)
      await page.keyboard.press('Enter')
      const handoff = byText(page, '.bubble button', 'Hablar con mi ejecutiva')
      await handoff.waitFor({ timeout: 8000 })
      await sleep(2600)
      await tap(page, handoff, 2600)
      await tap(page, byText(page, '.inline-link', 'Ver lo que recibió Daniela'), 2400)
    },
  },

  verify: {
    // Guided identity verification in three steps, then the automatic approval.
    async setup(page) {
      await openHome(page)
    },
    async run(page, rec) {
      await rec.start()
      await sleep(900)
      await tap(page, byText(page, '.path-item', 'Verifica tu identidad'), 2000)
      await tap(page, byText(page, 'button', 'Están bien'), 1100)
      await tap(page, byText(page, 'button', 'Simular foto del documento'), 0)
      await byText(page, 'button', 'Continuar').waitFor({ timeout: 8000 })
      await sleep(1700)
      await tap(page, byText(page, 'button', 'Continuar'), 1100)
      await tap(page, byText(page, 'button', 'Simular selfie'), 0)
      await byText(page, 'button', 'Enviar a revisión').waitFor({ timeout: 8000 })
      await sleep(700)
      await tap(page, byText(page, 'button', 'Enviar a revisión'), 0)
      await page.getByText('Identidad verificada').waitFor({ timeout: 10000 })
      await sleep(1800)
    },
  },

  deposit: {
    // Deposit options with the card cost shown up front, then the transfer status stage by stage.
    async setup(page) {
      await openHome(page)
      await completeVerification(page)
      await byText(page, 'button', 'Hacer mi primer depósito').click()
      await page.getByRole('heading', { name: 'Tu primer depósito' }).waitFor()
      await sleep(700)
    },
    async run(page, rec) {
      await rec.start()
      await sleep(2000)
      await tap(page, byText(page, '.segmented button, [role="radio"]', 'Tarjeta'), 2200)
      await tap(page, byText(page, 'button', 'Mejor transfiero'), 1200)
      await tap(page, byText(page, 'button', 'Simular transferencia'), 0)
      await byText(page, 'button', 'Operar con mi cuenta real').waitFor({ timeout: 10000 })
      await sleep(2300)
    },
  },

  journal: {
    // Weekly journal: time in loss vs gain, spread paid, one pattern, and the usefulness question.
    async setup(page) {
      await openHome(page)
    },
    async run(page, rec) {
      await rec.start()
      await sleep(900)
      await tap(page, page.getByLabel('Tu semana'), 3000)
      await smoothScroll(page, 330)
      await sleep(2500)
      await tap(page, byText(page, '.scale-item', '6'), 700)
      await smoothScroll(page, 160)
      await sleep(1600)
    },
  },

  withdraw: {
    // Withdrawal followed hour by hour, ending with the referral invitation.
    async setup(page) {
      await openHome(page)
      await completeVerification(page)
      await completeDeposit(page)
      await page.getByLabel('Volver').click()
      await sleep(500)
      await page.getByLabel('Volver').click()
      await page.locator('.home-head').waitFor()
      await byText(page, '.tabbar button', 'Cuenta').click()
      await page.locator('.menu').waitFor()
      await page.locator('.toast').waitFor({ state: 'detached', timeout: 8000 })
      await sleep(900)
    },
    async run(page, rec) {
      await rec.start()
      await sleep(1300)
      await tap(page, byText(page, '.menu-item', 'Retirar'), 2000)
      await tap(page, byText(page, 'button', 'Retirar $'), 0)
      await page.getByText('¿Conoces a alguien que quiera aprender?').waitFor({ timeout: 12000 })
      await sleep(2600)
      await tap(page, byText(page, 'button', 'Copiar mi enlace'), 1600)
    },
  },
}

// ---------------------------------------------------------------------------

function readManifest() {
  try {
    return JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))
  } catch {
    return null
  }
}

function writeManifest(recorded) {
  const previous = readManifest()
  const byId = new Map((previous?.chapters ?? []).map((c) => [c.id, c]))
  for (const c of recorded) byId.set(c.id, c)
  const chapters = CHAPTER_IDS.filter((id) => byId.has(id) && fs.existsSync(path.join(CLIPS_DIR, `${id}.mp4`))).map((id) => {
    const { file, durationInFrames } = byId.get(id)
    return { id, file, durationInFrames }
  })
  const manifest = { fps: FPS, width: OUT_W, height: OUT_H, chapters }
  fs.writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`)
  return manifest
}

async function main() {
  const requested = process.argv.slice(2)
  const unknown = requested.filter((id) => !CHAPTER_IDS.includes(id))
  if (unknown.length) {
    console.error(`Unknown chapter(s): ${unknown.join(', ')}. Known: ${CHAPTER_IDS.join(', ')}`)
    process.exit(2)
  }
  const ids = requested.length ? CHAPTER_IDS.filter((id) => requested.includes(id)) : CHAPTER_IDS

  const { chromium } = await import(pathToFileURL(PLAYWRIGHT_MODULE).href)
  fs.mkdirSync(CLIPS_DIR, { recursive: true })
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'brujula-record-'))
  const browser = await chromium.launch({ headless: true })
  const recorded = []
  const failed = []

  try {
    for (const id of ids) {
      const chapter = CHAPTERS[id]
      const workDir = path.join(tmpRoot, id)
      const context = await browser.newContext({
        viewport: VIEWPORT,
        deviceScaleFactor: SCALE,
        reducedMotion: 'no-preference',
        locale: 'es-CL',
        timezoneId: 'America/Santiago',
        colorScheme: 'dark',
      })
      await context.addInitScript((css) => {
        const inject = () => {
          const style = document.createElement('style')
          style.dataset.recorder = 'hide'
          style.textContent = css
          document.head.appendChild(style)
        }
        if (document.head) inject()
        else document.addEventListener('DOMContentLoaded', inject, { once: true })
      }, HIDE_CSS)
      const page = await context.newPage()
      page.setDefaultTimeout(15000)
      const rec = new Recorder(page, workDir)
      const started = Date.now()
      try {
        await chapter.setup(page)
        const runStart = Date.now()
        await chapter.run(page, rec)
        console.log(`${id}: run took ${((Date.now() - runStart) / 1000).toFixed(1)} s of wall time`)
        const out = path.join(CLIPS_DIR, `${id}.mp4`)
        const { durationInFrames, sourceFrames } = await rec.stop(out)
        recorded.push({ id, file: `clips/${id}.mp4`, durationInFrames })
        console.log(`${id}: ${durationInFrames} frames (${(durationInFrames / FPS).toFixed(1)} s, ${sourceFrames} captured) in ${((Date.now() - started) / 1000).toFixed(0)} s`)
      } catch (err) {
        failed.push(id)
        console.error(`${id}: FAILED — ${err.message}`)
        await page.screenshot({ path: path.join(tmpRoot, `${id}-failure.png`) }).catch(() => {})
      } finally {
        await context.close()
        if (!failed.includes(id)) fs.rmSync(workDir, { recursive: true, force: true })
      }
    }
  } finally {
    await browser.close()
  }

  const manifest = writeManifest(recorded)
  console.log(`manifest: ${manifest.chapters.length} chapter(s) -> ${path.relative(process.cwd(), MANIFEST)}`)
  if (failed.length) {
    console.error(`Failed: ${failed.join(', ')}. Debug files kept in ${tmpRoot}`)
    process.exit(1)
  }
  fs.rmSync(tmpRoot, { recursive: true, force: true })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
