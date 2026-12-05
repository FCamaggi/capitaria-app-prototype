# Brújula prototype — feature document

Objective: a mock, non-functional mobile app prototype plus its landing page, published to a new GitHub repo and GitHub Pages.
Branch: `main` (new repo). Delivery: `single-pr` not needed; direct push requested by the user. Test runner: none (mock UI); checks are `npm run build`, taste `lint.mjs` + `inspect.mjs`, impeccable `detect`, and screenshots.

## Specs

- **S1** Mock app of "nuestro prototipo ideal", "que no funcione realmente, es solo para ver potencial". Flow from the vault (`Flujo del prototipo`): P2 sign-up → practice account → guided verification → deposit status; P1 order in money; P3 copilot layer; P4 margin alert + weekly journal; P5 "¿Con quién estoy operando?" + withdrawal tracking + referral.
- **S2** "toda funcionalidad mock o hardcoded para que salga rapido y poder verlo".
- **S3** "quiero la landing de la app con emilkowalski (o taste, no me acuerdo cual era la de landings)" → landing built with the `design-taste-frontend` skill (taste); Emil Kowalski motion principles applied (no skill installed for it).
- **S4** "una impeccable tambien" → `impeccable` skill for the app UI and a polish pass.
- **S5** "autoresponde las preguntas o mandaselas a gemini para que las responda sin sesgo" → decisions are auto-answered and logged below.
- **S6** "luego la subes a un nuevo repo git y a un git page del mismo".

## Tasks

| ID | Specs | Route | Status | Evidence |
|---|---|---|---|---|
| T1 | S2 | inline | done | Scaffold, shared tokens, risk math, hash router; `npm run build` green |
| T2 | S1 S2 S4 | inline (route_task → tier claude, run 203831330c0c) | done | 13 screens in `src/app/`; build green; Playwright walk at 1440 and 390 with no page errors; `impeccable detect` → `[]` |
| T3 | S3 | agy hydrogen-medium, in-repo with lock (route_task run 055ee34f840f) | done (corrected) | agy: lint 0 FAIL/0 WARN, inspect 0 FAIL/3 WARN; Claude fixed copy figures to match `risk.ts` |
| T4 | S3 S4 | inline | done | inspect 0 FAIL / 3 WARN (no-footage, grey-body @768, size-count @390); screenshots reviewed |
| T5 | S6 | inline | done | commit 8dfcd46 (user confirmed); repo https://github.com/FCamaggi/capitaria-app-prototype ; Pages run 47500213482 success; live smoke test OK |

## Log

- **L1** (2026-12-05, user, verbatim): "Quiero desarrollar una app mock de lo que seria nuestro prototipo ideal, que no funcione realmente, es solo para ver potencial, usa todo el harness, quiero la landing de la app con emilkowalski (o taste, no me acuerdo cual era la de landings) una impeccable tambien, autoresponde las preguntas o mandaselas a gemini para que las responda sin sesgo, toda funcionalidad mock o hardcoded para que salga rapido y poder verlo, luego la subes a un nuevo repo git y a un git page del mismo"
- **L2** Auto-answered decisions (S5):
  - Name: **Brújula**, an original working name. The page says it is a concept for the Capitaria App Challenge, not a Capitaria product, with simulated data. No Capitaria logo or brand assets.
  - Language: UI copy in neutral Chilean Spanish (the audience and the challenge are Chilean); code and docs in English.
  - Stack: Vite + React + TypeScript + `motion`, static, hash routing (`#/app`), relative base for Pages.
  - Landing direction (taste draw, seed 1056783829): "The product performs", Bricolage Grotesque, greys and mint. Idea: the amount in pesos a beginner is willing to lose becomes the control that drives the hero (P1).
  - App: dark near-black surfaces with mint accent; gains and losses use their own green and coral, never the brand mint. On desktop the app sits centred with a side guide of which hypothesis each screen proves.
  - No real forms: inputs are prefilled with fictional data; nothing is sent anywhere.
  - Repo: public `capitaria-app-prototype` under the user's GitHub account (Pages on a free plan needs a public repo), deployed by a GitHub Actions Pages workflow.
- **L3** The first scaffold commit was refused by the auto-mode classifier (user rule: confirm every commit). The landing therefore ran in the repo under the agy lock instead of an isolated worktree; the app was drafted in the scratchpad and copied in after agy finished.
- **L4** `quoteFromRisk` now counts the spread inside the risk: lots = risk / ((stop + spread) × contract), so the maximum loss never exceeds the typed amount (20.000 → 0,46 lots, maximum loss 19.780).
- **L5** Remaining taste WARNs, defended: no honest video clip for a fintech concept (the live fragments carry the motion); grey-body at 768 is the muted proof lead only; size-count at 390 comes from fluid steps plus `data-ui` interface sizes.
