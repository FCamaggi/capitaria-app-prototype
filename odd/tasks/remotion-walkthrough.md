# Remotion walkthrough video

Objective: replace the 20 s brag clip with a complete, professional app video built in Remotion from scripted Playwright recordings of the real prototype, covering the whole journey instead of a few features and slogans.
Branch: `feat/remotion-walkthrough` · Delivery: commit after user confirmation; push only on explicit request; swapping the landing video is a user decision · Checks: `npx tsc --noEmit` and `npx remotion render` in `video/`, frame contact sheets, root `npm run build` unaffected.

## Specs

- S1 (L1) Scope: "el video es muy corto y termina muy abruptamente, hay otra forma de hacer un video de la app más completo, profesional, sin sesgarse en unas pocas funcionalidades y frases como lo hace el actual?" → one chapter per journey stage, each with a short factual caption of what is on screen; no slogan stack; a calm outro (logo, URL, disclaimer, fade) so it does not end abruptly.
- S2 (L2) Tool: "dale, arranca con el video en Remotion" → Remotion 4 project in `video/` with its own package.json, isolated from the Vite app.
- S3 Recording: `video/scripts/record.mjs` drives the deployed-equivalent local build (`vite preview`) with Playwright at a phone viewport and writes one H.264 clip per chapter to `video/public/clips/<id>.mp4` plus `video/public/clips/manifest.json` (id, file, durationInFrames at 30 fps). Re-runnable after UI changes. Fictional user «Camila Rojas», simulated data only.
- S4 Walkthrough composition (16:9, 1920×1080, 30 fps, target 2:00–2:45): intro (compass mark, «Brújula», «Un recorrido por el prototipo», disclaimer) → chapters → outro. Each chapter: phone frame playing its clip, chapter number and title, one or two plain-language lines. Brand per BRAND.md: dark #0a0a0a, ink #f5f5f5, Bricolage Grotesque, green #43b649 only on the chevron. Copy rule from the landing feature: say «tu límite en pesos», never "cuánto estás dispuesto a perder".
- S5 Launch cut (9:16, 1080×1920, 45–60 s) from the same chapter components, fewer chapters, same outro.
- S6 Sound: background music bed with a proper ending (fade/resolve), no abrupt cut; burned-in captions instead of voice-over.

Chapters (contract between recorder and compositions; ids are clip file names):
1 `welcome` Bienvenida y «¿Con quién estoy operando?» · 2 `signup` Registro en un minuto · 3 `home` Inicio con cuenta de práctica · 4 `trade` Orden en pesos: límite, stop arrastrable, revisión · 5 `position` Operación abierta y alerta de margen · 6 `copilot` Copiloto y paso a una persona · 7 `verify` Verificación guiada · 8 `deposit` Depósito con estado visible · 9 `journal` Diario semanal · 10 `withdraw` Retiro hora a hora.

## Tasks

| ID | Specs | Route | Status | Evidence |
|---|---|---|---|---|
| T1 | S2 scaffold `video/` (deps, Root, fonts) | inline | done | remotion 4.0.548 isolated in video/; tsc clean |
| T2 | S3 recorder + clips | delegated native subagent (route_task said tier claude; parallel with T3, surface `video/scripts/**`, `video/public/clips/**`) | done | 10 clips h264 780x1688; margin alert via hidden guide beat |
| T3 | S4 walkthrough composition | inline, parallel with T2 | done | out/brujula-walkthrough.mp4 1920x1080 153.7 s |
| T4 | S5, S6 launch cut + music | inline | done | out/brujula-launch.mp4 1080x1920 56.8 s; audio −91 dB in last 0.5 s |
| T5 | render, contact sheets, landing swap decision | inline | contact sheets ok; landing swap waits for user | |

## Log

- L1 (2026-12-05, user, verbatim): "el video es muy corto y termina muy abruptamente, hay otra forma de hacer un video de la app más completo, profesional, sin sesgarse en unas pocas funcionalidades y frases como lo hace el actual? investiga al menos 3 opciones relevantes y como hacerlos"
- L2 (2026-12-05, user, verbatim): "dale, arranca con el video en Remotion" (after research recommended Remotion + Playwright clips).
- L3 (2026-12-05): previous recording needed a CDP screencast workaround because Playwright's bundled ffmpeg lacked VP8; system `/usr/bin/ffmpeg` is now available for H.264 encoding.
- L4 (2026-12-05): WSL crashed on the first render (3 GB RAM); rendering with --concurrency=1 and a 256 MB OffthreadVideo cache finished both cuts.
