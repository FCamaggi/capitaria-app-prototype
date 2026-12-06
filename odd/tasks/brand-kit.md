# Brand kit and landing notes

Objective: define the Brújula logo (compass bezel with the chevron needle) and generate the brand kit (web icons, manifest, social card, store icons, feature graphic, store screenshots, short guide) from one re-runnable script; apply the user's landing notes.
Branch: `feat/brand-kit` · Delivery: commit after user confirmation, push only on request · Checks: `npm run build`, `npm run lint` (16 baseline), image sizes verified with PIL, visual review of every asset.

## Specs

- S1 (L1) Logo: "hay que definir bien el logo de la brujula, me gustaba ese del video que giraba el < dentro de la brujula, ademas si parece brujula ese" → the official mark is the compass bezel (dark disc, thin ring, four ticks) with the green chevron as needle; the animated version swings the needle in and settles pointing forward. Green only on the needle.
- S2 (L1) Brand kit: "arma el kit de marca" (earlier: "el logo en el navegador, fotos para tiendas, etc.") → favicon.svg/.ico, apple-touch-icon 180, PWA icons 192/512 + maskable 512, manifest.webmanifest, theme-color, og-image 1200x630 with OG/Twitter meta; iOS app icon 1024 (no alpha), Android adaptive foreground/background 432 px (108 dp at 4x, logo inside the 66 dp safe zone), Play icon 512, Play feature graphic 1024x500; store screenshots iPhone 6.9" 1320x2868 and Play phone 1080x1920 from the recorded clips; BRAND-KIT.md guide.
- S3 (L1) "en la seccion de Un copiloto que usa tus números. tiene como 4 secciones, y parte en la 3era del copiloto, las otras 3, orden en pesos, alerta de margen y deposito porque van ahi?" → the section heading now covers all four tabs («Lo que cambia al operar con Brújula.») and starts on the first tab.
- S4 (L1) "en la parte de Parte practicando. hay 2 botones iguales en dos partes diferentes a lo que pareceria ser lo mismo" → one primary action: the comparison card loses its button; the form keeps «Empezar a practicar».
- S5 (L1) "74–89% … esto tambien es un desacierto mostrarlo tanto, es un negativo para los clientes nuevos … ademas la brujula de la derecha no se ve como brujula" → remove the Stats section (big ESMA figure and its dial). Copy rule: do not headline loss statistics; the regulatory disclaimer stays.

## Tasks

| ID | Specs | Route | Status | Evidence |
|---|---|---|---|---|
| T1 | S3, S4, S5 landing fixes | inline | done | build ok |
| T2 | S1, S2 logo + generator `scripts/brand-kit.mjs` | inline | done | all sizes verified; no alpha in opaque store assets; visual review |
| T3 | S2 wire icons/manifest/OG into index.html; BRAND-KIT.md | inline | done | build ok, lint 16, manifest 200, 0 console errors |

## Log

- L1 (2026-12-05, user, verbatim): "mientras tanto arma el kit de marca / notas: - en la seccion de Un copiloto que usa tus números. tiene como 4 secciones, y parte en la 3era del copiloto, las otras 3, orden en pesos, alerta de margen y deposito porque van ahi? - en la parte de Parte practicando. hay 2 botones iguales en dos partes diferentes a lo que pareceria ser lo mismo - una seccion menciona 74–89% de las cuentas minoristas de CFD en Europa pierde dinero, según ESMA. Por eso Brújula pone el riesgo en pesos antes de cada orden. esto tambien es un desacierto mostrarlo tanto, es un negativo para los clientes nuevos, "el 74-89% de ustedes va a perder" ademas la brujula de la derecha no se ve como brujula, hay que definir bien el logo de la brujula, me gustaba ese del video que giraba el < dentro de la brujula, ademas si parece brujula ese"
- L2 (2026-12-05): WSL crashed during a Remotion render (3 GB RAM, 4 cores); renders now run with `--concurrency=1` and a capped OffthreadVideo cache.
- L3 (2026-12-05): the landing lockup now uses the compass mark; landing screenshots and demo.webm still showed «¿Cuánto estás dispuesto a perder?», so the generator also recuts them from the walkthrough clips.
