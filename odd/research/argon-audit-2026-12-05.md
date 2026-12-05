Here is an independent read-only audit of **Brújula**, grounded in the source code, [PRODUCT.md](PRODUCT.md), and all desktop/mobile screenshots.

---

## 1. Top 10 Quality Problems (Ranked by Demo-Day Impact)

1. **Watchlist rows silently open the wrong instrument (credibility killer)**
   - **Where:** [Home.tsx](src/app/screens/Home.tsx#L125-L141), [Trade.tsx](src/app/screens/Trade.tsx#L13), [store.tsx](src/app/store.tsx#L116), [desk-03-home.png](.audit/app/desk-03-home.png)
   - **Problem:** Home lists `USD/CLP`, `COBRE`, and `S&P 500`, but every row only calls `go('trade')`, and `Trade` / `store.tsx` hardcode `INSTRUMENTS[0]`. If a panelist taps `COBRE` or `S&P 500`, it opens `USD/CLP`. The math in [risk.ts](src/shared/risk.ts#L24-L58) already supports all three instruments—not wiring `selectedSymbol` wastes it.

2. **P1's core CTA and "Maximum loss" row are buried below the fold on Trade**
   - **Where:** [Trade.tsx](src/app/screens/Trade.tsx#L97-L125), [desk-04-trade.png](.audit/app/desk-04-trade.png), [mob-04-trade.png](.audit/app/mob-04-trade.png)
   - **Problem:** At 390×844, the quote card is sliced off above the tab bar; both `Pérdida máxima si toca el stop` and the primary `Revisar compra` button require scrolling. On the screen that proves P1, the signature promise and CTA must be visible without hunting. Also `.link-btn` (`¿Por qué no lotes?`, `¿Qué es?`) wraps onto a new line with `margin-left: 8px`, breaking left alignment ([mob-04-trade.png](.audit/app/mob-04-trade.png)).

3. **Conflicting money numbers visible simultaneously on the same frame**
   - **Where:** [Trade.tsx](src/app/screens/Trade.tsx#L163-L180), [Phone.tsx](src/app/Phone.tsx#L50), [Money.tsx](src/app/screens/Money.tsx#L147), [desk-09-alert-sheet.png](.audit/app/desk-09-alert-sheet.png), [desk-15-retiro-hora-a-hora.png](.audit/app/desk-15-retiro-hora-a-hora.png)
   - **Problem:** Three separate math mismatches:
     - `PositionScreen` adds local `wobble` (`-$15.826`) while `Phone.tsx`'s alert sheet reads `accountView(state)` without wobble (`$16.100`)—both appear together in [desk-09-alert-sheet.png](.audit/app/desk-09-alert-sheet.png).
     - `Withdraw` computes `available = balance - margin` (`$81.822` in [desk-15-retiro-hora-a-hora.png](.audit/app/desk-15-retiro-hora-a-hora.png)) instead of `equity - margin` (`$65.722`), allowing withdrawal of unrealized losses.
     - `Chart.tsx` rounds stop pill to 1 decimal (`SL 944,8`) while quote/sheet show `944,75`.

4. **Price-drop demo creates an artificial vertical cliff on the chart**
   - **Where:** [Chart.tsx](src/app/Chart.tsx#L28-L36), [desk-08-alert-push.png](.audit/app/desk-08-alert-push.png)
   - **Problem:** `values = [...series, last]` appends a single shifted point to a static 64-point array, so triggering `"El precio cae"` draws a 90° vertical drop at the right edge. Looks like an SVG bug, not a market move.

5. **Landing page relies on stock moodboard photos instead of showing the app**
   - **Where:** [Hero.tsx](src/landing/Hero.tsx), [Showcase.tsx](src/landing/Showcase.tsx#L122-L145), [Proof.tsx](src/landing/Proof.tsx#L17-L41), [desktop-fold.jpg](.audit/desktop-fold.jpg), [desktop-page-01.jpg](.audit/desktop-page-01.jpg), [desktop-page-02.jpg](.audit/desktop-page-02.jpg)
   - **Problem:** The antique compass, 20.000 CLP bill, 14th-century portolan map, and Santiago skyline occupy huge visual real estate and read like a university slide deck. Meanwhile, the visitor never sees the mobile app or its interactive chart/alerts until leaving the landing page, and the hero's left side is ~65% empty black void with a `32px` max headline (`clamp(1.625rem, 2.15vw, 2rem)`).

6. **Broken personalization & dead-end routing across Landing → App**
   - **Where:** [Cta.tsx](src/landing/Cta.tsx#L4-L11), [store.tsx](src/app/store.tsx#L69-L102), [Verify.tsx](src/app/screens/Verify.tsx#L76), [Money.tsx](src/app/screens/Money.tsx#L105), [Account.tsx](src/app/screens/Account.tsx#L24)
   - **Problem:** Submitting `"Crea tu cuenta de práctica"` on the landing CTA only supports Chile/México (app supports 4 countries) and drops the user on `Welcome`—forcing them to re-do SignUp. Worse, `Verify`, `Deposit`, and `Account` hardcode `${state.name} Rojas`, so typing `"Martín Silva"` turns the user into `"Martín Rojas"`.

7. **Copilot UI crowding, stale suggestions, and state-overwrite bug**
   - **Where:** [Copilot.tsx](src/app/screens/Copilot.tsx#L24-L27), [desk-10-copilot.png](.audit/app/desk-10-copilot.png)
   - **Problem:** `"Hablar con una persona"` wraps to 2 lines inside a 38px pill; suggestion chips keep offering questions the user already asked; and `send()` uses `[...state.chat, userMsg, botMsg]` inside `setTimeout`—a stale closure that overwrites a `handoff` message if clicked during the 900ms typing delay.

8. **Welcome screen and Account/Executive navigation gaps**
   - **Where:** [Onboarding.tsx](src/app/screens/Onboarding.tsx#L6-L35), [screens.ts](src/app/screens.ts), [Account.tsx](src/app/screens/Account.tsx), [desk-01-welcome.png](.audit/app/desk-01-welcome.png), [mob-01-welcome.png](.audit/app/mob-01-welcome.png)
   - **Problem:** Welcome has ~50% blank space in the center with no visual preview of Brújula's core promise. `Account` is missing from `SCREENS` in `screens.ts`, so tapping the `Cuenta` tab blanks out the presenter guide's "current screen" card. And `Executive` (`Vista de la ejecutiva`) is completely unreachable from inside the phone (no link after Copilot handoff or in Account).

9. **Fourth-wall breaks & unconvincing placeholder copy on trust/journal screens**
   - **Where:** [Trust.tsx](src/app/screens/Trust.tsx#L7-L28), [Journal.tsx](src/app/screens/Journal.tsx#L61-L73), [Proof.tsx](src/landing/Proof.tsx#L3), [desk-13-diario-semanal.png](.audit/app/desk-13-diario-semanal.png), [desk-14--con-qui-n-estoy-operando-.png](.audit/app/desk-14--con-qui-n-estoy-operando-.png)
   - **Problem:** `Trust` shows `"Entidad local en Chile"` / `"por confirmar"` / `"Banco de ejemplo"` — placeholders that undercut P5 ("verifiable trust"); realistic clearly-labeled mock entities (e.g., `Brújula Corredores SpA (simulado)` + `Registro CMF N° 0000 · enlace verificable`) prove the UX pattern far better. `Journal` embeds a user-research note (`"En el test con usuarios esta respuesta mide..."`) inside the app UI. Also `Proof.tsx` says `520 reseñas de MT5` while [PRODUCT.md](PRODUCT.md#L15) says `517`.

10. **Landing geometry & design-system mismatch**
    - **Where:** [landing.css](src/landing/landing.css#L78-L86), [landing.css](src/landing/landing.css#L873-L940), [landing.css](src/landing/landing.css#L1328-L1335), [desktop-page-02.jpg](.audit/desktop-page-02.jpg), [mobile-page-02.jpg](.audit/mobile-page-02.jpg)
    - **Problem:** `.btn-action` is sharp-cornered (`border-radius: 0`), hero inputs are `6px`, app buttons are `999px` pills; `.footer-section` has `padding-top: 30svh` creating a massive blank white void at the bottom of the page; `.features-grid` alternating `.is-reversed` cells visually break row alignment and create jagged dark-card rhythm.

---

## 2. Motion System

Standardize on `motion/react` tokens (aligned with [tokens.css](src/shared/tokens.css#L36-L43)), animating **only compositor properties** (`transform`, `opacity`, `clip-path`). Avoid `blur` on moving full-screen layers (causes frame drops on mobile Safari and looks muddy on `#1a1a1a`).

| Interaction | What animates | Duration | Easing / Spring | Details |
| :--- | :--- | :--- | :--- | :--- |
| **Screen push** | Incoming: `x: 100% → 0`, `opacity: 1`; Outgoing: `x: 0 → -24%`, `opacity: 1 → 0.55` | `320ms` | `[0.32, 0.72, 0, 1]` | Add subtle left edge shadow on incoming layer; preserve scroll via per-screen wrapper. |
| **Screen pop (back)** | Outgoing: `x: 0 → 100%`; Incoming: `x: -24% → 0`, `opacity: 0.55 → 1` | `280ms` | `[0.32, 0.72, 0, 1]` | Slightly faster exit than push so back feels immediate. |
| **Tab switch** | Cross-fade `opacity: 0 → 1` + micro-lift `y: 4px → 0` (no horizontal slide) | `150ms` | `[0.23, 1, 0.32, 1]` | Add `layoutId="tab-indicator"` pill/dot under active icon (`spring`, `duration: 0.28`, `bounce: 0.15`). |
| **Bottom sheets** (`Sheet`) | Sheet: `y: 100% → 0`; Scrim: `opacity: 0 → 1`; Background `.stack-viewport`: `scale: 1 → 0.965`, `border-radius: 0 → 16px` | Enter `360ms`, Exit `240ms` | `[0.32, 0.72, 0, 1]` | Existing `420ms` feels slightly sluggish on dismiss; tighten exit to `240ms`. |
| **Toasts / Push banner** | `y: -16px → 0`, `opacity: 0 → 1`, `scale: 0.96 → 1` | Enter `280ms`, Exit `180ms` | Spring `{ stiffness: 420, damping: 32 }` | Swipe-up to dismiss on push banner; bottom toast floats `12px` above tabbar. |
| **List / row entrances** | `opacity: 0 → 1`, `y: 8px → 0`, staggered `30ms` per item (cap total stagger at `180ms`) | `220ms` | `[0.23, 1, 0.32, 1]` | Use on onboarding checklist, watchlist, and weekly journal sections on first mount only (`initial` not re-triggered on tab revisit). |
| **Number changes (balances, P&L, quote)** | Rolling tabular digits or spring-interpolated integer (`useSpring` over `180ms`) + subtle background flash (`gain`/`loss` at 12% alpha fading out over `450ms`) | `180ms` numeric / `450ms` tint | `[0.23, 1, 0.32, 1]` | Apply to `Trade` quote values when dragging SL or tapping quick chips, and to `PositionScreen` live P&L ticks. |
| **Success moments** (order filled, KYC approved, deposit available, withdrawal arrived) | Checkmark SVG `pathLength: 0 → 1` (`260ms`, `100ms` delay) inside badge scaling `0.7 → 1` (`spring`, `bounce: 0.35`) | `380ms` total | Spring `{ stiffness: 360, damping: 24 }` | Calm and restrained—never confetti (violates Brújula's sober, no-hype risk tone in [PRODUCT.md](PRODUCT.md#L36)). |
| **Button & card press** | `transform: scale(0.97)` on `.btn`, `scale(0.985)` on `.card-button`, `scale(0.94)` on `.icon-btn` / `.tab` | `100ms` in, `160ms` out | `[0.23, 1, 0.32, 1]` | Already mostly in [app.css](src/app/app.css#L374-L376)—add to `.path-item`, `.menu-item`, `.watch-row`. |

**What should NOT animate:**
- **Stop-loss drag line & risk fill zone ([Chart.tsx](src/app/Chart.tsx)):** Must track the finger 1:1 with `0ms` transition; any lag destroys direct manipulation feel.
- **Typed input characters & caret:** Zero animation on money input typing.
- **Mandatory CFD risk disclaimers & error banners:** Appear immediately (or `120ms` opacity only), never bounce or fade in slowly.
- **Persistent status bar, TopBar title, and TabBar container:** Keep anchored so the phone feels native.
- **Presenter guide (`Guide.tsx`) jump list:** Instant state highlight; never animate the whole sidebar.

---

## 3. Loading & Simulated Latency

Simulated latency should reinforce realism and communicate *trustworthy verification/execution* without slowing down a 5-minute demo.

| Location | Pattern | Fake Delay | Rationale |
| :--- | :--- | :--- | :--- |
| **App launch (`#/app` first load only)** | Minimal splash overlay inside phone: `Mark` + `"Brújula"` pulse-in (`opacity`/`scale`), then reveal `Welcome` (skip if launched via landing CTA params) | `550ms` | Gives native app feel on desktop demo stage without delaying presenters who jump via URL. |
| **SignUp submit** ([Onboarding.tsx](src/app/screens/Onboarding.tsx#L53)) | Button spinner + text `"Creando cuenta..."` → brief Home skeleton (`300ms`) | `600ms` + `300ms` | Already `700ms`; adding `"Creando cuenta..."` next to the spinner explains what's happening. |
| **Home watchlist & position refresh** (pull-to-refresh or account switch `Práctica ↔ Real`) | Inline shimmer skeletons on balance & watchlist rows (`height: 18px/40px`, `--night-2` → `--night-3` sweep) | `350ms` | Makes the Practice/Real account toggle feel like switching real ledgers, not flipping a JS boolean. |
| **Order confirmation** ([Trade.tsx](src/app/screens/Trade.tsx#L35)) | Button spinner `"Enviando orden..."` → brief inline check state inside sheet (`350ms`: `"Orden ejecutada a 948,75"`) → push to `PositionScreen` | `550ms` + `350ms` | Currently snaps straight to `PositionScreen` with `-$1.380`; the 350ms receipt moment bridges the click to the live P&L. |
| **Close half / Close all** ([Trade.tsx](src/app/screens/Trade.tsx#L223-L234)) | Optimistic button loading (`"Cerrando..."`) → confirmation toast (`"Cerraste la mitad · margen libre subió a $174.811"`) | `450ms` | Currently instant with zero feedback—easy to miss during a live demo! |
| **KYC document scan & selfie** ([Verify.tsx](src/app/screens/Verify.tsx#L25-L38)) | Scan beam (`1400ms`), selfie check (`1100ms`), review auto-approval (`3000ms` + visible `"Aprobar ahora (demo)"` skip link) | `1400ms` / `1100ms` / `3000ms` | Slightly tighten current `1800ms`/`1400ms`/`3500ms` so presenters aren't talking over dead air. |
| **Deposit & Withdrawal trackers** ([Money.tsx](src/app/screens/Money.tsx#L19-L25), [L155](src/app/screens/Money.tsx#L155)) | Auto-advance tracker steps + subtle `"Simulando paso siguiente..."` progress bar, plus manual `"Avanzar etapa"` tap target for presenter control | `2200ms` / step | Lets the presenter either narrate passively or click forward on cue. |
| **Copilot reply** ([Copilot.tsx](src/app/screens/Copilot.tsx#L27)) | Typing dots (`650ms`) then word-chunk reveal (`180ms`) | `650ms` | Faster than `900ms` while preserving conversational cadence. |
| **Copy bank details / referral link** ([Money.tsx](src/app/screens/Money.tsx#L110), [L222](src/app/screens/Money.tsx#L222)) | Optimistic instant checkmark + bottom toast (`"Datos de cuenta copiados"`) | `0ms` | Instant feedback; currently `Withdraw`'s `"Copiar mi enlace"` never resets `shared` back to `false`. |

---

## 4. Icons

**Recommendation: Switch to `lucide-react` (24px grid, `strokeWidth={1.75}`)**—or **Phosphor (`@phosphor-icons/react`, `regular` + `fill` weights)** if you want filled active tab icons. Given Vite tree-shaking, `lucide-react` adds <8 KB gzipped for ~25 icons, guarantees optical consistency across 14px–32px sizes, and eliminates hand-coding SVG paths for new states.

**What's wrong or missing in the current hand-authored set ([ui.tsx](src/app/ui.tsx#L7-L61)):**
- **Duplicate/awkward icons:** `user` and `person` are nearly identical silhouettes; `send` is a plain right arrow (`→`) instead of a send/paper-plane or up-arrow-in-circle; `gift` has a messy bezier bow path; `journal` looks like a generic clipboard/box at 22px in [desk-03-home.png](.audit/app/desk-03-home.png) (a panelist won't recognize it means "Weekly Habits Journal").
- **Missing active states:** Tab bar icons stay outline-only when active ([Phone.tsx](src/app/Phone.tsx#L104)); switching to filled/duotone icons on the active tab improves scanability.
- **Missing icons needed for the next iteration:**
  - `AlertTriangle` / `ShieldAlert` (margin warning, error states, third-party transfer rejection)
  - `Clock` / `Timer` (withdrawal delayed, market closed, review ETA)
  - `Camera` / `ScanLine` / `RefreshCw` (KYC capture, blurry-photo retry, pull-to-refresh)
  - `ExternalLink` (verifiable CMF registry link on `Trust`)
  - `TrendingUp` / `TrendingDown` (instrument direction / P&L badges)
  - `SlidersHorizontal` or `HelpCircle` (contextual help tooltips replacing raw underlined `.link-btn`)
  - `WifiOff` (offline/connection-lost edge state)
  - `BarChart2` or `BookOpen` (clearer icon for `Diario semanal`)
  - `Play` / `SkipForward` / `RotateCcw` (presenter guide demo controls)

---

## 5. Colour & Theme

**Assessment of the current palette ([tokens.css](src/shared/tokens.css#L3-L28)):**
- **Strengths:** The dark app (`--night: #1a1a1a`, `--night-1: #232323`, `--night-2: #2d2d2d`, `--night-ink: #f5f5f5`) with mint `--accent: #a1ffcb` and distinct semantic trading colours (`--gain: #3ddc84`, `--loss: #ff6b5e`, `--warn: #ffc94d`) is **legitimately strong**—restrained, calm at night (matches the persona in [PRODUCT.md](PRODUCT.md#L11)), and separates brand mint from P&L green cleanly. Contrast of `#232323` on `#a1ffcb` is **13.2:1** (AAA), `#f5f5f5` on `#1a1a1a` is **15.8:1**, `#a3a3a3` on `#1a1a1a` is **6.8:1** (AA+).
- **Weaknesses & exact token changes:**
  1. **Elevation separation is too flat on `#1a1a1a` → `#232323`:** On projectors (demo day!), `#232323` cards on `#1a1a1a` nearly vanish ([desk-03-home.png](.audit/app/desk-03-home.png), [desk-14--con-qui-n-estoy-operando-.png](.audit/app/desk-14--con-qui-n-estoy-operando-.png)). Deepen the canvas to `--night: #121212` (or `#141414`), keep `--night-1: #1d1d1d`, `--night-2: #282828`, `--night-3: #363636`, and add a subtle hairline border token `--night-border: rgb(255 255 255 / 0.08)` on cards, sheets, and the tabbar top edge.
  2. **Semantic tint tokens are hardcoded inline:** `rgb(255 107 94 / 0.14)`, `rgb(255 201 77 / 0.12)`, `rgb(161 255 203 / 0.12)` are scattered in [app.css](src/app/app.css#L411). Promote to tokens: `--gain-soft: rgb(61 220 132 / 0.14)`, `--loss-soft: rgb(255 107 94 / 0.14)`, `--warn-soft: rgb(255 201 77 / 0.14)`, `--accent-soft: rgb(161 255 203 / 0.14)`, plus `--loss-border: rgb(255 107 94 / 0.35)` and `--warn-border: rgb(255 201 77 / 0.35)` so warning cards (`card-warn`, `note-warn`) pop clearly on bright conference-room projectors.
  3. **Muted text contrast inside `--night-2` / `--night-3`:** `#a3a3a3` on `#3a3a3a` (`.push` banner in [desk-08-alert-push.png](.audit/app/desk-08-alert-push.png)) drops to **3.9:1** (fails WCAG AA 4.5:1 for `14px` text!). Bump `--night-muted` to `#b0b0b0` (achieves 4.6:1 on `#363636`) and use `#d4d4d4` for `.push-body`.
  4. **Landing light/dark cohesion:** The landing hero is dark (`#1a1a1a`), then snaps abruptly to pure `#ffffff` (`Showcase`), then `#f3f3f3` (`HowItWorks`), then `#ffffff`, then full-bleed `#a1ffcb` (`Cta`). Keep the dark hero + light editorial body, **but** align radii (`border-radius: 999px` on `.btn-action` or a consistent `12px` system across both) and soften the full-bleed mint `Cta` or add a dark framed container so the transition from `Proof` feels intentional rather than jarring.

- **Should the app offer a light theme toggle for the demo? No.**
  - **Why:** Demo day is 5–7 minutes. A theme toggle adds zero validation to P1–P5, risks untested contrast bugs across 13 screens, and dilutes the deliberate "calm night-session" persona ([PRODUCT.md](PRODUCT.md#L11)). Keep the app dark-only and invest that polish time in projector-proof elevation borders.

---

## 6. Missing or Weak Components

| Component | Status | Target Screen(s) | Why It Matters for Hypotheses P1–P5 |
| :--- | :--- | :--- | :--- |
| **Toast notification system** | Missing | Global (`Phone.tsx`) | Confirms actions (`Cerrar la mitad`, `Copiar datos`, `Orden ejecutada`, `Identidad aprobada`) so live-demo audiences immediately see state changes (P1, P2, P4). |
| **Animated numeric counter (`AnimatedNumber`)** | Missing | `Trade`, `PositionScreen`, `Home`, Landing `Hero` | Makes the "money → lots/margin/max loss" linkage visceral as the user drags the stop loss or changes risk (P1). |
| **Instrument switcher / detail header + timeframe pills (`1H`, `1D`, `1S`)** | Missing | `Trade`, `Home` | Tapping `COBRE` or `S&P 500` on Home must switch the active instrument with its own price series, leverage, and suggested stop (P1 credibility). |
| **Sticky bottom action bar on Trade** | Missing | `Trade` | Keeps `Pérdida máxima: $19.780` + `Revisar compra` pinned above the tabbar so the P1 thesis is never cut off below the fold. |
| **Inline "Spread explained" micro-note on new Position** | Missing | `PositionScreen` | Explains why a brand-new trade opens at `-$1.380` (`"Partes en -$1.380 por el spread de entrada"`), eliminating beginner panic (P1, P3). |
| **Contextual "Explain this" popover / tooltip** | Weak (jumps out of Trade to Copilot!) | `Trade`, `PositionScreen` | Currently tapping `¿Qué es?` kicks the user off `Trade` into `Copilot`, losing their trade ticket state! Use a lightweight inline explanation sheet with a `"Seguir preguntando en Copiloto"` escalation button (P1 + P3). |
| **Notification center / Alert inbox badge** | Missing | `Home` header (bell icon with dot when alert/update exists) | Once the 7-second push banner disappears ([Phone.tsx](src/app/Phone.tsx#L60)), the margin alert has **no persistent entry point**! A bell icon with a yellow badge lets the user re-open the alert sheet anytime (P4). |
| **Skeleton shimmer primitive (`Skeleton`)** | Missing | `Home` (on account switch/refresh), `Journal` | Signals real data fetching rather than static HTML. |
| **Inline Error / Diagnostic Card (`AlertCard`)** | Weak (plain `.note-warn` text) | `Verify`, `Deposit`, `Withdraw`, `Trade` | Structured diagnosis (`title` + `reason` + `action button`) is essential for P2 (KYC retry, deposit mismatch) and P1 (margin/market errors). |
| **Welcome hero visual (mini risk preview card)** | Missing | `Welcome` | Replaces the 50% empty black void in [mob-01-welcome.png](.audit/app/mob-01-welcome.png) with an immediately legible visual of `"Arriesgas $20.000 → Stop automático"` (P1 + P5). |
| **Interactive stop-loss editor on open Position** | Missing | `PositionScreen` | The margin alert sheet offers `"Revisar mi stop loss"` ([Phone.tsx](src/app/Phone.tsx#L153)), which sends the user to `PositionScreen`—where `Chart` is **non-draggable** (`onStopChange` omitted)! That's a broken promise. Make SL adjustable on `PositionScreen`. |
| **Pull-to-refresh** | Missing (nice-to-have) | `Home` | Nice tactile touch on mobile, low demo-day impact—deprioritize behind the items above. |

---

## 7. Error & Edge States with Highest Demo Value

In a 5–7 minute panel demo, showing **5 targeted recovery states** proves the team thought past the happy path (especially addressing the 517 MT5/broker complaints). Triggerable either naturally or via a compact "Escenarios" menu in the presenter guide:

1. **KYC blurry/glare photo → instant diagnosis & retry** *(Highest value — proves P2)*
   - **Behavior:** On `Verify` Step 2, add a demo toggle (or first-attempt option `"Simular foto con reflejo"`). Scanner finishes with an amber diagnostic card: `"Detectamos reflejo sobre tu RUN — inclina el carnet 15° y evita luz directa"` + `"Volver a sacar foto"`. Second scan succeeds cleanly. Directly counters generic KYC rejection frustration.
2. **Third-party bank transfer blocked with clear resolution** *(High value — proves P2 + P5)*
   - **Behavior:** On `Deposit` (triggerable from guide or a secondary link `"¿Y si transfiero desde otra cuenta?"`), show a held-transfer tracker step: `"Transferencia recibida de cuenta de tercero · retenida por normativa"` with automatic return ETA (`"Se devuelve a la cuenta de origen en 24 h hábiles"`) + `"Hablar con Daniela"`. Directly addresses Chile AML/broker friction.
3. **Insufficient margin on Trade (already partially coded, make actionable)** *(High value — proves P1)*
   - **Behavior:** Currently [Trade.tsx](src/app/screens/Trade.tsx#L117) only disables the button with warning text. Upgrade it with a one-tap fix button: `"Ajustar riesgo al máximo disponible ($X)"` so the user is guided, never dead-ended.
4. **Withdrawal delayed beyond 4 h SLA → proactive transparency** *(High value — proves P5)*
   - **Behavior:** On `Withdraw`, a guide trigger flips step 2 to amber: `"Tu banco está procesando el abono (retraso estimado +2 h). Tu plata ya salió de Brújula · Comprobante #BRJ-4821"` + `"Ver comprobante"` / `"Avisar a Daniela"`. Proves trust survives when things go slow.
5. **Market closed (weekend / after-hours on S&P 500 or Cobre)** *(Medium-high value — proves realism for night-session persona)*
   - **Behavior:** Selecting `S&P 500` (or toggling `"Mercado cerrado"` in guide) shows a calm pill `"Mercado cerrado · abre lunes 09:30"`, disables immediate execution, and explains `"No puedes abrir al precio actual; puedes practicar en USD/CLP o dejar una alerta"`.
6. **Skip for now:** *Lost connection (`offline`)* — generic across all mobile apps and proves none of P1–P5 uniquely.

---

## 8. Video & Images

### Video (Playwright screen recording of the live prototype)
- **Where to place it:**
  1. **Landing — New `HowItWorks` right-column stage (or replacing the static dark fragment cards in [HowItWorks.tsx](src/landing/HowItWorks.tsx)):** Put a real phone mockup playing a crisp **18–22 second muted, looping MP4/WebM** recorded via Playwright at `390×844` (`2x` DPR, `30fps`) showing the signature 3-beat arc: *(1) dragging the red stop-loss line on USD/CLP while max loss & margin update live → (2) confirming the trade → (3) margin alert push sliding down and tapping "Cerrar la mitad"*. Keep play/pause + 4-chapter scrub buttons underneath.
  2. **Optional short loop (8–10s) in Hero:** Keep the interactive calculator in Hero (it's genuinely cool!), OR pair the Hero left copy with a compact `"Ver demo en 20s"` modal/scroll anchor to the phone recording so visitors immediately see the real mobile UI above or right below the fold.
- **Poster frame:** High-res crisp PNG of the `Trade` screen with the red stop-loss drag grip and `$19.780` max loss clearly visible (captured on frame 1 of the Playwright script so there is zero layout jump before video loads).
- **Technical rules:** `<video autoplay muted loop playsinline preload="metadata" poster="./landing/demo-poster.png">` with H.264 `.mp4` + `.webm` fallback, target `< 1.8 MB`.

### Images
- **Remove/replace on Landing:** Drop the 4 Wikimedia moodboard photos ([Showcase.tsx](src/landing/Showcase.tsx#L122-L145) antique compass + 20k bill; [Proof.tsx](src/landing/Proof.tsx#L17-L41) portolan chart + Santiago skyline). They dilute product credibility and bloat the footer with 12 lines of Wikimedia credits ([Footer.tsx](src/landing/Footer.tsx#L10-L28)). Replace the `Showcase` right column with an actual **phone screenshot or live mini-preview of the Executive handoff view**, and replace the `Proof` world-band with **3 concise research evidence cards** from the 517 MT5 reviews (e.g., actual quoted friction themes + which hypothesis solves them).
- **Add inside the App:**
  1. **Executive avatar (Daniela):** A warm, realistic open-license portrait (e.g., Unsplash CC0/free commercial license portrait, 96×96px WebP, cropped to face with green online dot) in `Copilot` header/handoff card, `Account` header (`"Ejecutiva: Daniela Morales"`), and `Executive` view. Humanizes P3 instantly.
  2. **Instrument badges (SVG):** Crisp 32×32 circular badges for `USD/CLP` (paired US/CL flag or clean `$` currency mark), `COBRE` (`Cu` element badge in copper tint `#d98a5b`), and `S&P 500` (`500` index badge) in `Home` watchlist and `Trade` header. Makes the watchlist look like a real trading app instead of plain text rows.

---

## 9. Usability

- **Navigation model (tabs, stack, back):**
  - Current `store.tsx` L136 clears `history` when switching tabs, which is good—**except** `position` is treated as a pushed screen without tabs (`showTabs = TABS.includes(state.screen)`), so once a user confirms a trade, they land on `PositionScreen` with no tab bar and a back arrow that returns to `Trade` (re-showing the order form they just submitted!). **Fix:** After confirming an order, replace stack history with `['home']` so tapping Back from `PositionScreen` returns to `Home` (where the open position card now lives).
  - Add `"Ver vista de ejecutiva (demo)"` link inside the `Copilot` handoff system bubble (`"Daniela recibió este resumen → Ver lo que ve Daniela"`) so panelists exploring only inside the phone can discover `Executive`.
- **Discoverability of key features:**
  - **Journal (`Diario semanal`):** Currently hidden behind an unrecognizable clipboard icon in the top-right of `Home` ([desk-03-home.png](.audit/app/desk-03-home.png)) and buried 4th in `Account`. **Fix:** Add a compact `"Tu semana"` summary card on `Home` (below the onboarding path or once a trade is opened) AND change the top-right icon to a labelled pill or recognizable bar-chart icon + bell notification button.
  - **Trust (`¿Con quién estoy operando?`):** Prominent on `Welcome` (good!), invisible on `Home`, buried 5th in `Account`. **Fix:** Add a subtle trust badge/link on `Deposit` (`"Tus fondos van a cuenta separada · Ver regulación →"`) right at the peak anxiety moment before depositing.
  - **Copilot:** Good tab placement + Home card, plus inline `"¿Qué es?"` links on `Trade`. Fix those Trade links so they open an inline bottom sheet instead of wiping the user's Trade form state.
- **Thumb reach & tap targets:**
  - `Trade` primary CTA (`Revisar compra`) is below the fold → move into a sticky bottom bar inside `.screen-tabbed` (always in thumb zone).
  - `.link-btn` (`¿Por qué no lotes?`, `¿Qué es?`) has `padding: 0`, giving ~18px vertical hit target (fails 44px Apple HIG / Material minimum). Convert to inline pill chips (`min-height: 32px`, `padding: 4px 10px`) or `24px` info icon buttons with `44px` hit area.
  - `Home` watchlist `.watch-row` has `padding: 12px 0` (height ~60px — good), `Segmented` is `40px` (bump to `44px`), `chip` is `~34px` (bump to `38px`).
  - `Copilot` header `"Hablar con una persona"` wraps to 2 lines ([desk-10-copilot.png](.audit/app/desk-10-copilot.png)) → shorten to `"Ejecutiva"` or `"Persona"` with Daniela's 24px avatar + `white-space: nowrap`.
- **Spanish (Chile) copy clarity:**
  - Overall tone is **excellent**—natural Chilean neutral *"tú"*, clear, empathetic, zero hype.
  - Specific fixes:
    - `Welcome` ([Onboarding.tsx](src/app/screens/Onboarding.tsx#L17)): `"Practica con $500.000 simulados"` breaks grammatically when non-CL (`"Practica con un saldo simulados"` — singular/plural mismatch!). Fix to `"Practica con saldo simulado"` for non-CL.
    - `Home` ([Home.tsx](src/app/screens/Home.tsx#L74)): `"Saldo realista, no millones de fantasía"` sounds like a pitch deck jab at competitors rather than consumer UI. Change to `"Saldo simulado para practicar sin riesgo"`.
    - `Journal` ([Journal.tsx](src/app/screens/Journal.tsx#L73)): Remove `"En el test con usuarios esta respuesta mide..."` from inside the app; replace with `"Gracias, usaremos esto para ajustar tu próximo resumen."`
    - `Trade` ([Trade.tsx](src/app/screens/Trade.tsx#L98)): `"a 4,00 por dólar"` → `"a $4,00 del precio de entrada"` (clearer, works across `COBRE` and `S&P 500` using `instrument.unitLabel`).
    - `Hero` ([Hero.tsx](src/landing/Hero.tsx#L144)): `"la orden real vive en #/app"` → `"Prueba la orden completa en el prototipo →"` (never expose raw hash URLs `#/app` to users).

---

## 10. Presenter Guide on Desktop

**Current effectiveness:** Partially effective. The `.guide-now` dark card clearly ties each screen to its hypothesis (`P1–P5`) and frictions (`F1–F17`), and the 5 demo controls are genuinely useful. **However, it breaks down in a live presentation for 4 reasons:**
1. **Unordered, flat jump list:** All 12 screens sit in one flat list at the bottom—often scrolled out of view ([desk-01-welcome.png](.audit/app/desk-01-welcome.png) cuts off after screen 2). And `Account` isn't in `SCREENS`, so the dark card disappears completely when tapping the `Cuenta` tab.
2. **Demo controls look disconnected from the story:** `"El precio cae: alerta de margen"` is highlighted in bright mint even while on `Welcome`—tempting accidental clicks out of order.
3. **No narrative stepper or keyboard navigation:** During a live pitch, clicking tiny sidebar items with a trackpad breaks eye contact with the panel.
4. **No edge-case triggers:** Presenters can't trigger KYC glare retry, delayed withdrawal, or third-party deposit rejection on cue during Q&A.

**How to make the demo flow effortless:**
- **Add a 6-step Guided Demo Story bar at the top of `Guide.tsx`** with `← Anterior` / `Siguiente →` buttons and keyboard shortcuts (`←` / `→` or `1–6`, `R` to reset, `M` for margin alert, only active when no `<input>` is focused):
  1. *Confianza antes de entrar (P5)* → `welcome` → `trust`
  2. *Practicar sin papeles (P2)* → `signup` → `home`
  3. *Orden en pesos (P1)* → `trade` (pre-focused) → `position`
  4. *Alerta protectora (P4)* → triggers price drop + push banner + alert sheet
  5. *Copiloto y ejecutiva (P3)* → `copilot` (pre-seeded Q&A + handoff) → `executive`
  6. *Verificar, depositar y retirar (P2 + P5)* → `verify` → `deposit` → `withdraw` → `journal`
- **Collapse the 13-screen jump list + edge-case triggers into an expandable `"Explorar libremente / Casos borde"` section** below the active step card, so the sidebar fits in a single viewport without scrolling during the main demo.
- **Show one-line presenter cue** inside `.guide-now` (e.g., *"Prueba arrastrar la línea roja en el gráfico"*) so anyone on the student team can present smoothly.

---

## 11. Landing Page: Biggest Weaknesses & 5 Highest-Value Improvements

**Biggest weaknesses:**
1. **Invisible product:** No phone mockup, no real app screenshot, and no video anywhere on the page—just isolated dark widgets and 4 unrelated Wikimedia photos.
2. **Underwhelming above-the-fold Hero ([desktop-fold.jpg](.audit/desktop-fold.jpg)):** 65% empty black void on the left, tiny `32px` headline, sharp `0px` radius CTA button that clashes with the rounded app, and a dead `"Confirmar compra"` button on the right widget.
3. **Broken funnel in the bottom CTA ([Cta.tsx](src/landing/Cta.tsx)):** Only 2 of 4 countries, and submitting lands on `Welcome` instead of entering `Home` already set up.
4. **Excessive vertical dead space & visual inconsistency:** `footer-section` has `padding-top: 30svh` ([desktop-page-02.jpg](.audit/desktop-page-02.jpg), [mobile-page-02.jpg](.audit/mobile-page-02.jpg)), `Features` alternating `.is-reversed` cells feel disorganized, and `Proof` mentions `520 reseñas` instead of `517`.
5. **No clear audience/context framing at top:** A Capitaria judge landing on `/` doesn't immediately see the 3-bullet problem context (Trust · Money in transit · MT5 lots) before diving into widgets.

**5 Highest-Value Improvements:**
1. **Upgrade the Hero into a real value-prop + live-handoff funnel ([Hero.tsx](src/landing/Hero.tsx), [landing.css](src/landing/landing.css)):** Scale `.hero-headline` to `clamp(2.5rem, 4.5vw, 4.25rem)`, center-align the left column vertically (eliminating the black void), add a small eyebrow pill (`"Prototipo · Capitaria App Challenge 2026"`), use consistent rounded pill/12px buttons, and wire `"Confirmar compra"` to launch `#/app?screen=trade&risk=...&stop=...` directly with the user's configured trade preloaded.
2. **Embed a Playwright-recorded prototype video inside a phone frame in `HowItWorks` ([HowItWorks.tsx](src/landing/HowItWorks.tsx)):** Replace the static dark boxes with a phone mockup playing the 20s muted loop of the real app (stop-loss drag → confirm → margin alert), with the 4 stage buttons jumping to matching poster/timestamp chapters.
3. **Replace the 4 Wikimedia stock photos with product proof & research evidence ([Showcase.tsx](src/landing/Showcase.tsx), [Proof.tsx](src/landing/Proof.tsx)):** Remove compass/bill/map/skyline photos (and the long attribution wall in `Footer.tsx`). Put a live preview of `Vista de la ejecutiva` beside the `Showcase` Copilot, and turn `Proof` into 3 crisp cards tying the **517 MT5 reviews** directly to Brújula's fixes.
4. **Fix the bottom CTA handoff + 4-country selector ([Cta.tsx](src/landing/Cta.tsx), [store.tsx](src/app/store.tsx)):** Include Chile, México, Perú, Uruguay, and pass `?name=...&country=...&screen=home` so submitting `"Empezar a practicar"` lands directly inside the user's ready-to-use `Home` screen.
5. **Tighten layout rhythm and `Features` grid alignment ([landing.css](src/landing/landing.css)):** Make all 6 `.feature-cell` cards consistently structured (text top, dark UI card docked bottom), cut `.footer-section` `padding-top` from `30svh` to `4rem`, and standardize radii (`12px` cards, `999px` primary CTAs) to match the app.

---

## 12. Prioritized Spec for One Implementation Pass (1–2 Days)

### Must (12 items)

| ID | Surface | What to build | Acceptance criterion | Files touched |
| :--- | :--- | :--- | :--- | :--- |
| **Q1** | app | **Multi-instrument support (`USD/CLP`, `COBRE`, `S&P 500`)**: add `symbol` to store state, wire `Home` watchlist clicks and a selector pill on `Trade`, update `openPosition`, `livePrice`, `positionPnl`, and `Chart` to use the active instrument + unit labels. | Tapping `COBRE` or `S&P 500` on `Home` opens `Trade` with that instrument's price, chart, leverage, suggested stop, and unit label; opening a position tracks P&L for that symbol. | `src/app/store.tsx`, `src/app/screens/Home.tsx`, `src/app/screens/Trade.tsx`, `src/app/Chart.tsx` |
| **Q2** | app | **Unify live price & equity math**: move live price `wobble` into store/shared selector (or pause wobble while sheet is open), use `view.freeMargin` (`equity - margin`) in `Withdraw`, and format `Chart` SL pill to match `Trade` decimals (`944,75`). | On `desk-09-alert-sheet`, loss behind sheet equals loss in sheet text to the exact peso; `Withdraw` available matches `freeMargin`; `SL` pill matches quote row. | `src/app/store.tsx`, `src/app/Phone.tsx`, `src/app/screens/Trade.tsx`, `src/app/screens/Money.tsx`, `src/app/Chart.tsx` |
| **Q3** | app | **Trade screen above-the-fold layout + sticky CTA bar**: tighten chart height to `155px`, fix `.link-btn` alignment as inline help chips (`32px+` hit target), and pin a sticky bottom summary (`Pérdida máxima` + `Revisar compra`) above the tabbar. | At `390×844`, chart, Buy/Sell, risk input, max loss, and `Revisar compra` are all visible without scrolling; insufficient-margin warning includes a 1-tap `"Ajustar al máximo"` fix button. | `src/app/screens/Trade.tsx`, `src/app/app.css` |
| **Q4** | app | **Realistic chart drop + draggable SL on open Position**: distribute `priceShift` smoothly across the last 8–10 chart points (not a single vertical cliff) and enable `onStopChange` on `PositionScreen` with a `update-stop` store action. | Triggering `"El precio cae"` animates a believable downward leg; tapping `"Revisar mi stop loss"` from the alert sheet lets the user drag the red SL line on `PositionScreen` and updates `maxLoss`. | `src/app/Chart.tsx`, `src/app/store.tsx`, `src/app/screens/Trade.tsx` |
| **Q5** | app | **Global Toast + Notification Bell + Spread hint**: build `Toast` component in `ui.tsx`/`Phone.tsx`, add a bell icon with warning badge in `Home` header when an alert is active, add toast feedback on `close-half`, `close`, `copy`, and `order filled`, and show `"Incluye $1.380 de spread"` on newly opened positions. | Closing half/all or copying bank details shows a bottom toast (`2.6s`); dismissing the push banner keeps a clickable amber bell indicator on `Home` that reopens the margin sheet. | `src/app/ui.tsx`, `src/app/Phone.tsx`, `src/app/screens/Home.tsx`, `src/app/screens/Trade.tsx`, `src/app/screens/Money.tsx`, `src/app/app.css` |
| **Q6** | app | **Fix Copilot bugs, crowding & Executive discoverability**: fix stale closure in `send()` via functional reducer action `add-chat`, hide already-asked suggestion chips, shorten header button to `"Ejecutiva"` (single-line, with Daniela avatar), add `"Ver vista de ejecutiva →"` inside handoff message, and add `account` metadata to `screens.ts`. | Clicking `"Ejecutiva"` during the typing indicator preserves both messages; header button never wraps on `390px`; tapping `Cuenta` updates the presenter guide; handoff bubble links directly to `Executive`. | `src/app/store.tsx`, `src/app/screens/Copilot.tsx`, `src/app/screens.ts`, `src/app/screens/Account.tsx`, `src/app/app.css` |
| **Q7** | app | **Fix user name handling, Welcome void & Trust/Journal credibility copy**: store full name properly (no hardcoded `"Rojas"`), add a visual mini-risk card to `Welcome`, replace `"Entidad local"/"Banco de ejemplo"` with clearly labeled realistic mock data + verifiable CMF badge on `Trust`, and remove user-test meta copy from `Journal`. | Typing `"Martín Silva"` shows `"Martín Silva"` in Verify/Deposit/Account; `Welcome` has balanced visual hierarchy with no 50% empty gap; `Journal` & `Trust` stay in-character. | `src/app/store.tsx`, `src/app/screens/Onboarding.tsx`, `src/app/screens/Verify.tsx`, `src/app/screens/Money.tsx`, `src/app/screens/Trust.tsx`, `src/app/screens/Journal.tsx`, `src/app/screens/Account.tsx` |
| **Q8** | app | **Upgrade Presenter Guide with 6-step Demo Script & keyboard shortcuts**: add `Anterior`/`Siguiente` story stepper with 1-line presenter cues, `←`/`→`/`R`/`M` hotkeys, and a collapsible `"Casos borde"` panel triggering KYC glare retry, third-party deposit hold, withdrawal delay, and market closed. | Presenter can walk the entire 6-beat demo using only `→` / `←` without scrolling the sidebar; all 4 edge states render realistic diagnostic cards with recovery actions. | `src/app/Guide.tsx`, `src/app/screens.ts`, `src/app/store.tsx`, `src/app/screens/Verify.tsx`, `src/app/screens/Money.tsx`, `src/app/screens/Trade.tsx`, `src/app/app.css` |
| **Q9** | app | **Projector-proof dark elevation & `lucide-react` icon migration**: install `lucide-react`, replace hand-authored `ICONS` (with clearer `BarChart2` for Journal, `AlertTriangle`, `Clock`, `Camera`, `ExternalLink`), deepen `--night` to `#121212`, add `--night-border` hairlines, and bump `--night-muted` to `#b0b0b0`. | All cards, sheets, and tabbar edges read clearly on low-contrast screens; `.push-body` passes WCAG AA (`≥4.5:1`); zero broken or duplicate SVGs. | `package.json`, `src/shared/tokens.css`, `src/app/ui.tsx`, `src/app/app.css` |
| **Q10** | landing | **Hero redesign + real interactive handoff**: scale headline to `clamp(2.5rem, 4.5vw, 4.25rem)`, vertically center left copy, align CTA radii with app, and wire `"Confirmar compra"` to open `#/app?screen=trade&risk=...&stop=...`. | Zero empty left-column void at `1440×900`; typing `$35.000` and clicking `"Confirmar compra"` opens the app directly on `Trade` with `$35.000` and the chosen stop prefilled. | `src/landing/Hero.tsx`, `src/landing/landing.css`, `src/app/store.tsx` |
| **Q11** | landing | **Playwright prototype demo video in `HowItWorks` + remove stock moodboard photos**: record a 20s `390×844` muted looping MP4/WebM + poster frame of the prototype (drag SL → confirm → margin alert), embed in a phone frame in `HowItWorks`, remove the 4 Wikimedia photos from `Showcase`/`Proof`/`Footer`, and replace with Executive preview + 517-review evidence cards. | Video autoplays muted on desktop & mobile (`< 1.8 MB`) with crisp poster frame; zero Wikimedia moodboard photos remain; `Proof` cites `517 reseñas de MT5` matching `PRODUCT.md`. | `src/landing/HowItWorks.tsx`, `src/landing/Showcase.tsx`, `src/landing/Proof.tsx`, `src/landing/Footer.tsx`, `src/landing/landing.css`, `public/landing/*` |
| **Q12** | landing | **Fix CTA funnel, Features grid alignment & footer whitespace**: add all 4 countries to `Cta.tsx`, route submit directly to `#/app?name=...&country=...&screen=home`, remove alternating `.is-reversed` misalignment in `Features`, and reduce `.footer-section` `padding-top` from `30svh` to `4rem`. | Submitting CTA enters `Home` immediately with chosen name & country; all 6 feature cards align cleanly across rows; no blank `30svh` gap above footer on desktop or mobile. | `src/landing/Cta.tsx`, `src/landing/Features.tsx`, `src/landing/landing.css`, `src/app/store.tsx` |

### Should (8 items)

| ID | Surface | What to build | Acceptance criterion | Files touched |
| :--- | :--- | :--- | :--- | :--- |
| **Q13** | app | **Animated numeric readouts (`AnimatedNumber`) + flash tint**: spring-interpolate CLP/lot readouts on `Trade` quote card and `PositionScreen` P&L ticks using `motion/react` `useSpring`. | Dragging stop loss or ticking P&L smoothly updates digits with tabular-nums stability and zero layout jitter; respects `prefers-reduced-motion`. | `src/app/ui.tsx`, `src/app/screens/Trade.tsx`, `src/app/app.css` |
| **Q14** | app | **Inline "Explain this" bottom sheet on `Trade`**: tapping `¿Por qué no lotes?` or `¿Qué es margen?` opens a concise sheet keeping the trade ticket intact, with a secondary button `"Preguntar más al copiloto"`. | User reads the explanation and dismisses the sheet without losing their entered risk amount or stop distance. | `src/app/screens/Trade.tsx`, `src/app/ui.tsx` |
| **Q15** | app | **Executive avatar (Daniela) & instrument badges**: add an open-license portrait WebP for Daniela (`Copilot`, `Account`, `Executive`) and SVG badges for `USD/CLP`, `COBRE`, and `S&P 500` (`Home`, `Trade`). | Daniela's avatar renders crisply with online dot on all 3 touchpoints; watchlist rows display distinct 32px instrument badges. | `public/app/daniela.webp`, `src/app/ui.tsx`, `src/app/screens/Home.tsx`, `src/app/screens/Trade.tsx`, `src/app/screens/Copilot.tsx`, `src/app/screens/Account.tsx` |
| **Q16** | app | **Home discoverability upgrades**: add a `"Tu semana"` preview card on `Home` (linking to `Journal`), a `"Ver regulación"` trust link on `Deposit`, and a `Home` balance/watchlist shimmer skeleton (`350ms`) when toggling `Práctica ↔ Real`. | Panelist can reach `Journal` from `Home` without guessing the header icon; switching `Práctica ↔ Real` renders a crisp `350ms` shimmer transition. | `src/app/screens/Home.tsx`, `src/app/screens/Money.tsx`, `src/app/ui.tsx`, `src/app/app.css` |
| **Q17** | app | **Polish motion system & success checkmarks**: tighten `Sheet` exit to `240ms`, add `layoutId` active tab indicator, add animated SVG checkmark `pathLength` on order fill / KYC approved / deposit complete, and add a `550ms` launch splash on direct `#/app` open. | All transitions run at 60fps using transform/opacity only; `prefers-reduced-motion` disables motion cleanly. | `src/app/Phone.tsx`, `src/app/ui.tsx`, `src/app/screens/Trade.tsx`, `src/app/screens/Verify.tsx`, `src/app/app.css` |
| **Q18** | app | **Chart timeframe pills (`1H`, `1D`, `1S`)**: add 3 lightweight timeframe chips above `Chart` that switch deterministic `priceSeries` seeds/volatility ranges. | Tapping `1H` / `1D` / `1S` updates the curve cleanly while preserving current entry and stop-loss price levels. | `src/app/Chart.tsx`, `src/shared/risk.ts`, `src/app/screens/Trade.tsx` |
| **Q19** | app | **Manual step-advance on Deposit/Withdraw trackers + re-runnable Verify**: add subtle `"Avanzar etapa"` button on active trackers and `"Simular de nuevo"` button on completed `Verify` screen. | Presenters never wait awkwardly for timers during Q&A and can re-demo KYC without resetting the whole app. | `src/app/screens/Money.tsx`, `src/app/screens/Verify.tsx` |
| **Q20** | both | **Navigation stack polish**: pushing `PositionScreen` after order confirmation resets back target to `Home` (not `Trade`); add subtle top fade mask to `Copilot` chat list so scrolled bubbles don't hard-clip. | Back arrow from `PositionScreen` returns to `Home` showing the open position card; top of `Copilot` message list fades smoothly beneath the header. | `src/app/store.tsx`, `src/app/screens/Trade.tsx`, `src/app/app.css` |

### Won't Now (Explicitly Out of Scope for This Pass)

- **Light theme toggle in the mobile app** — adds QA risk across 13 screens with zero hypothesis value for demo day.
- **Lost-connection / offline simulation** — generic mobile state that doesn't differentiate P1–P5.
- **Pull-to-refresh gesture on Home** — low visibility on desktop demo stage; the account-toggle skeleton already demonstrates loading state.
- **Full candlestick / indicator charting library (TradingView / Lightweight Charts)** — contradicts the "calm, anti-MT5 beginner" thesis; the clean SVG line + draggable stop-loss zone is a strength once the cliff drop and timeframes are fixed.
- **Multi-position portfolio management or full order history ledger** — one open position at a time keeps demo state deterministic and easy to narrate.
- **Real form persistence (`localStorage`)** — refreshing into a clean state is actually safer for live demo resets.
