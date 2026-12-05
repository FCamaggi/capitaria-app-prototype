# Brújula quality v2 — feature document

Objective: raise the whole mock (app + landing) one product step: motion, transitions, usability, icons, colour, components, video, images, simulated loading and states. Still mocked, no real functionality.
Branch: `feat/quality-v2` from `main` (8dfcd46). Delivery: one PR-sized slice per unit, commits only with user confirmation. Test runner: none (mock UI); checks are `npm run build`, Playwright walk with zero page errors, taste `lint.mjs`/`inspect.mjs`, impeccable `detect`.
Source of the specs: independent read-only audit by agy **Orchestrator (Argon)**, stored verbatim in `odd/research/argon-audit-2026-12-05.md` (questions 1–12, prioritized spec Q1–Q20).

## Specs

User intent (verbatim, see L1): "animaciones, transiciones, usabilidad, iconos, colores, ui/ux, componentes, videos, imagenes, loading animations (simuladas), estados, todo. todo esto mocked como dijimos y sin funcionalidad real, solo quiero verlo".

Each S# adopts the Argon item of the same number; the audit file holds the full acceptance criterion and files.

- **S1 (Q1)** Multi-instrument: tapping `COBRE` or `S&P 500` on Home opens Trade with that instrument's price, chart, leverage, suggested stop and unit label; the position tracks P&L for that symbol.
- **S2 (Q2)** One source of truth for live price and equity: the loss behind the alert sheet equals the loss in its text; Withdraw available = free margin (equity − margin); SL pill shows the same decimals as the quote.
- **S3 (Q3)** Trade above the fold at 390×844: chart, buy/sell, risk input, maximum loss and "Revisar compra" visible without scrolling (sticky summary bar); help links become ≥32px chips; insufficient margin offers a one-tap "Ajustar al máximo".
- **S4 (Q4)** Price drop draws a believable downward leg (not a vertical cliff); the stop loss is draggable on the open position.
- **S5 (Q5)** Global toast; bell with badge on Home while an alert is active (reopens the sheet); toasts on close half, close, copy and order filled; spread hint on a new position.
- **S6 (Q6)** Copilot: no stale-closure overwrite, asked suggestions disappear, header button never wraps, handoff bubble links to the executive view; Account appears in the guide.
- **S7 (Q7)** Full name kept everywhere (no hardcoded "Rojas"); Welcome gets a visual risk preview; Trust uses clearly labelled realistic mock data; Journal stays in character.
- **S8 (Q8)** Presenter guide: 6-step demo script with Anterior/Siguiente, cues, hotkeys (←/→, R, M), collapsible "Casos borde": KYC glare retry, third-party transfer held, withdrawal delayed, market closed.
- **S9 (Q9)** Icons from `lucide-react`; projector-proof dark elevation (`--night` #121212, border tokens, muted #b0b0b0, semantic soft tokens); push body passes AA.
- **S10 (Q10)** Landing hero: larger headline, no left void, CTA radii aligned, "Confirmar compra" opens `#/app?screen=trade&risk=…&stop=…` prefilled.
- **S11 (Q11)** Landing: Playwright recording of the prototype as a muted loop with poster in a phone frame; the four Wikimedia photos replaced by real app screenshots (raster, so the taste picture floor still holds); proof cites 520 MT5 reviews.
- **S12 (Q12)** Landing CTA with 4 countries straight into Home (`screen=home`); features grid aligned; footer gap reduced.
- **S13 (Q13)** Animated number readouts with a gain/loss flash, reduced-motion safe.
- **S14 (Q14)** Inline "explain" sheet on Trade that keeps the ticket state, with "Seguir preguntando al copiloto".
- **S15 (Q15)** Executive avatar and instrument badges. Decision: the avatar is an illustrated/initials avatar, not a photo of a real person presented as a fictional employee.
- **S16 (Q16)** Home discoverability: "Tu semana" card, trust link on Deposit, skeleton shimmer when switching Práctica ↔ Real.
- **S17 (Q17)** Motion polish: sheet exit 240ms with background scale, tab indicator `layoutId`, animated checkmark on success moments, 550ms launch splash on direct `#/app` open.
- **S18 (Q18)** Chart timeframe pills 1H / 1D / 1S that keep entry and stop levels.
- **S19 (Q19)** "Avanzar etapa" on trackers and "Simular de nuevo" on Verify.
- **S20 (Q20)** After confirming an order, Back from the position returns Home; copilot list fades under the header.

Rejected from the audit (with reason): the hero "eyebrow pill" (banned by the taste house rules); a light theme toggle, offline state, pull-to-refresh, candlestick library, multi-position, persistence (Argon's own "Won't now").

## Tasks

| ID | Specs | Route | Status | Evidence |
|---|---|---|---|---|
| T1 | S1–S9, S13–S20 | inline in a scratch copy while agy held the repo lock, then copied in | done | build green; Playwright walk of 32 states (onboarding, instruments, explain, margin error, order phases, alert, close half, copilot handoff, executive, 4 edge cases) with zero page errors; impeccable detect `[]` |
| T2 | S10–S12 (structure) | agy hydrogen-medium, in-repo with lock (route run 4ccb34e663e1) | done (corrected) | agy: lint 0/0, inspect 0 FAIL; Claude fixed copy capitalization, trust fragment data, image ratios and moved the video out of `data-ui` |
| T3 | S11 (video + screenshots) | inline, after T1 | done | `public/landing/demo.webm` 20 s, 370×824, VP9, 560 KB, four 5 s chapters (practicar, verificar, depositar, operar) from a CDP screencast; 5 real screenshots at 1.5x; taste inspect 0 FAIL / 2 WARN (card-rows, size-count) |
| T4 | all | independent verifier agy Argon, plan mode (route run 5a5682d36808; router said hydrogen-high, Argon chosen per policy v3 for audits) | done | Argon: 15 MET, 5 PARTIAL, 2 blockers + 8 should-fix; all fixed (see L6); rerun walk 32 states with zero page errors, taste lint 0/0, inspect 0 FAIL / 2 WARN, impeccable detect `[]` |

## Log

- **L1** (2026-12-05, user, verbatim): "demos un paso mas adelante en la calidad de la app en general, todo lo que hicimos, apliquemos el harness para esto, ademas ahora quiero que si o si hagas las preguntas y las responda argón de agy, este es mi si explicito para que hagas un compact (para que no te sesgues en lo que hiciste recien) y hagas un paso mas alla de producto de este mock, te hablo de animacione, transiciones, usabilidad, iconos, colores, ui/ux, componentes, videos, imagenes, loadong aninations (simuladas), estados, todo. todo esto mocked como dijimos y sin funcionalidad real, solo quiero verlo"
- **L2** `/compact` cannot be triggered by Claude; the anti-bias goal is met by Argon's independent read-only audit (Claude's reasoning was not passed to it). Model id that works in agy: `Orchestrator (Argon)` (the router's `gemini-4-argon-*` ids are not installed; Argon does not accept `effort`; plan mode refuses shell commands, so the prompt must forbid them).
- **L3** Verified Argon's "517 vs 520" claim: the raw dataset has 520 reviews; `PRODUCT.md` (517) was the typo and was fixed.
- **L4** Recording: Playwright's `recordVideo` needs ffmpeg-1011 with VP8; only ffmpeg-1013 (VP9, image2pipe + mjpeg only) exists. Worked around with a CDP screencast → 30 fps cropped JPEG sequence → `image2pipe` → VP9, using a scratch `PLAYWRIGHT_BROWSERS_PATH`, without touching the user's cache.
- **L5** Bugs found by the walk and fixed: accented names produced an invalid prefilled email (blocked sign-up); trade blocking alerts sat below the fold; copilot subtitle overlapped the executive button; a one-word name still got a default surname.
- **L6** Argon verification fixes: presets now clear edge-case flags (edge-case buttons set the flag after their preset); the third-party recovery clears its flag (verified: no hold after recovery, no active flags after `R`); S&P 500 units show decimals; the alert sheet's "Cerrar la mitad" shows a toast; landing phone classes namespaced `lp-` (CSS collision with the app); the withdrawal toast uses the real amount; switching account is blocked while a position is open; an open position's stop cannot cross the live price; help chips 32px; `MotionConfig reducedMotion="user"`; the copilot picks up a handed-over question while mounted; Proof card 2 shows a real deposit screenshot.
- **L7** (2026-12-05, user, verbatim): "otra cosa a usar es su logo, no se si lo has tenido en cuenta, ademas de la flecha esa verde, la usan harto, quizas pensar en el nobre con eso, utilizarlo en el nombre y logo o elementos, solo lo menciono, no lo ordeno, evalualo". Evaluation: do not put Capitaria's logo, wordmark or exact green in the public prototype (it would pass as the company's real trading app); use it only in the pitch deck. Proposed instead an original chevron motif (compass needle as chevron, `›` for progress). Pending the user's decision.
