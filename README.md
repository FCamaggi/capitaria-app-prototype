# Brújula — concept prototype

A mock mobile trading app for first-time CFD traders in Chile, plus its landing page. Built by a team as a proposal for the **Capitaria App Challenge 2026** (Ingeniería UC). It is **not** a Capitaria product and is not affiliated with Capitaria. Everything is simulated: no accounts, no identity checks, no payments, no market data.

- Landing: `/`
- Prototype: `/#/app` (on desktop, a presenter guide sits next to the phone with demo controls)

## What the prototype shows

One complete path, from sign-up to first trade, with the layers that support it. Each screen maps to a product hypothesis:

| Hypothesis | Screens |
|---|---|
| **P1** Order in money: type how much you are willing to lose; the app computes lots, margin, spread cost and maximum loss, with a draggable stop loss | Trade ticket, open position |
| **P2** Try before verifying: practice account with a realistic balance, guided verification per country, deposit with visible status | Sign-up, home, verification, deposit |
| **P3** Copilot that explains with the client's numbers, never advises, and hands off to a person with context | Copilot, executive view |
| **P4** Protective alerts and a weekly habits journal | Margin alert, weekly journal |
| **P5** Verifiable trust: who you trade with, by country; withdrawal tracking; referral after a successful withdrawal | Who am I trading with, withdrawal |

## Stack

- [Vite](https://vite.dev) + React 19 + TypeScript
- [Motion](https://motion.dev) for transitions (bottom sheets, screen stack, notifications)
- Plain CSS with shared tokens (`src/shared/tokens.css`), Bricolage Grotesque from Google Fonts
- Hash routing, so the static build works on GitHub Pages
- Deployed by GitHub Actions to GitHub Pages (`.github/workflows/deploy.yml`)

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # static build in dist/
npm run preview  # serve the build
```

## Layout

| Path | What it holds |
|---|---|
| `src/shared/` | Tokens, Chilean number formatting, and the simulated market and risk math (`risk.ts`) used by both surfaces |
| `src/landing/` | The landing page |
| `src/app/` | The prototype: in-memory store, screens, phone frame, presenter guide |
| `PRODUCT.md` | Product context: audience, problem, hypotheses, tone |
| `odd/tasks/` | Feature document: specs, tasks and decisions log |
| `public/landing/` | Open-licence images used on the landing (credits on the page) |

## Image credits

- "Antique gold compass (Unsplash)" by Barby Dalbosco, CC0, via Wikimedia Commons
- "20 Mil Pesos" by Robert Motecinos Holda, CC0, via Wikimedia Commons
- "Mediterranean chart fourteenth century2", public domain, via Wikimedia Commons
- "Santiago's skyline from the Cerro Santa Lucía" by Jorge Láscar, CC BY 2.0, via Wikimedia Commons

## Disclaimer

CFDs are leveraged products and most retail accounts lose money. Entity and regulator data on the "Who am I trading with?" screen are placeholders to be replaced with official information.
