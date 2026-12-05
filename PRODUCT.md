# Brújula — product context

## What it is

Brújula is a concept prototype of a mobile trading app for first-time CFD traders in Chile, built as a team proposal for the Capitaria App Challenge 2026 (Ingeniería UC). It is not a Capitaria product and it is not affiliated with Capitaria. Everything is simulated: no real accounts, no identity checks, no payments, no market connection.

The prototype exists to show potential on demo day (December 18, 2026): a complete path from sign-up to first trade, plus support layers.

## Who it is for

A 30–45 year-old professional in Chile, referred by a friend, who has never traded CFDs. They distrust brokers, do not know what a lot or margin is, and are afraid of losing more than they intended. They use the app on their phone, in short sessions, often at night.

## The problem it answers

Public research (520 MT5 Play Store reviews, competitor benchmarks, regulation) points at three drops in the journey:

1. Trust before the first deposit: who is the legal entity, is it regulated, will I get my money back.
2. Money in transit: the deposit requires emailing a receipt; nobody tells you where your money is.
3. MT5 at the first trade: orders are in lots, risk is not shown in money, a second app with other credentials.

## Product hypotheses shown in the prototype

- **P1 Order in money:** the client types how much money they risk; the app converts to lots and shows margin, spread cost and maximum loss before confirming. Suggested stop loss.
- **P2 Try before verifying:** practice account with a realistic balance before identity verification; guided verification per country with simulated document reading; deposit with visible status.
- **P3 Copilot with hand-off:** an assistant that explains concepts using the client's own account data, never recommends what to buy, and hands off to a human executive with a summary.
- **P4 Protective alerts and a habits journal:** margin-at-risk alert with two clear actions; weekly summary of time in losses vs gains and spread paid.
- **P5 Verifiable trust:** "Who am I trading with?" screen that changes by country; withdrawal tracking by stage; referral invite after a successful withdrawal.

## Surfaces

- **Landing page** (`/`) — mode: Persuade. Gets a panel member or a curious visitor to open the prototype.
- **App prototype** (`#/app`) — mode: Operate. A phone-sized app; on desktop it sits in a device frame next to a short guide of what each screen proves.

## Tone

Calm, plain Spanish (Chile, neutral register, "tú"). Numbers in Chilean pesos with dot thousands separators. No hype, no promises of profit. Risk is always visible. Every screen carries the honesty of a prototype: simulated data is labeled as such.

## Constraints

- Static site on GitHub Pages; no backend.
- No real forms that collect credentials or payment data. Inputs are prefilled with fictional data.
- Mandatory disclaimer: CFDs are leveraged products and most retail accounts lose money.
