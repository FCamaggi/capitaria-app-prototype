# Landing: 21st sections

Objective: integrate eight 21st.dev references into the Brújula landing, adapted to `src/shared/tokens.css`, `motion` and BRAND.md (no Tailwind, no new dependencies, no `shadcn add`).
Branch: `feat/landing-21st-sections` · Delivery: one commit after user confirmation, then push to `main` (Pages) only if asked · Test runner: none; checks are `npm run build`, `npm run lint` (16 baseline warnings) and Playwright screenshots at 1440 and 390 px.

## Specs

Shared rules for every spec: copy in Spanish (neutral, "tú"), sourced facts only (no invented metrics or testimonials), never name other brokers in comparisons, brand green `#43b649` only on the chevron, respect `prefers-reduced-motion`, no horizontal overflow at 360 px, each section's CSS in its own file `src/landing/<section>.css` imported by its component.

- S1 Versus (new section between Hero and Launch), reference https://21st.dev/@mohammadshehadeh/components/comparison-03: muted column «Con lotes»: «Compras 0,11 lotes», «El margen aparece después», «La pérdida la calculas tú», «El stop es un precio». Marked column «Con Brújula»: «Pones tu límite: $20.000», «Ves el margen antes de confirmar», «Tu tope en pesos, en grande», «Mueves el stop arrastrando». Closing strip: «520 reseñas de MT5 piden lo mismo: saber cuánta plata arriesgan». On mobile a Antes/Después switch.
- S2 Showcase tab switcher (copilot section), reference https://21st.dev/@mohammadshehadeh/components/feature-11: vertical tabs «Orden en pesos», «Alerta de margen», «Copiloto», «Depósito»; each tab changes the phone screen (existing `public/landing/shot-*.png`; the copilot tab keeps the existing animated chat); arrow keys move between tabs (ARIA tabs pattern).
- S3 HowItWorks timeline, reference https://21st.dev/@olewandowski1/components/how-it-works-2: vertical timeline with icons for the existing stages; the line fills with scroll (`useScroll` from motion) and the chevron marks the current stage. Keep the section's existing copy.
- S4 Stats (new section before Proof), reference https://21st.dev/@uilayout.contact/components/stats-bold: big figure «74–89%» with «de las cuentas minoristas de CFD en Europa pierde dinero (ESMA)»; support row «520 reseñas de MT5» and «6 fuentes revisadas»; the original gradient block becomes the compass needle (chevron) drawn large.
- S5 Proof comparison slider, reference https://21st.dev/@ziegfiroyt/components/reveal2: the first evidence card becomes a draggable before/after between a generic lot-based order ticket (drawn by us in HTML/SVG, no MT5 or other broker branding) and the Brújula ticket (`shot-trade.png`); keyboard operable; highlights: tamaño calculado, margen antes de confirmar, pérdida máxima.
- S6 FAQ (new section before Cta), reference https://21st.dev/@vamsiy78/components/faq-1: native `<details>` accordion; questions «¿Qué es un CFD?», «¿Por qué pesos y no lotes?», «¿Puedo perder más de lo que deposito?», «¿Esto es una app real?»; the last answers that it is a prototype for the Capitaria App Challenge and nothing is sent to a market; risk answers stay factual and point to «¿Con quién estoy operando?» for country rules.
- S7 Cta with Us vs Them, reference https://21st.dev/@olewandowski1/components/comparison-2: next to the existing «Parte practicando» CTA (keep its form and flow), two cards: «Brújula» with checks and the CTA button with chevron; «La orden en lotes» with crosses. Decision L2: Hirael comparison goes up top (S1), 7ovr cards close the page at the CTA.
- S8 Footer large name, reference https://21st.dev/@arihantcodes_1f7b8c4d/components/large-name-footer: huge «brújula» wordmark at the foot whose ú accent is the green chevron pointing up, acting as "back to top"; columns Prototipo, Video, Wiki del caso; line «Concepto para el Capitaria App Challenge».

## Tasks

| ID | Specs | Route | Status | Evidence |
|---|---|---|---|---|
| T1 | S1, S4, S6 (new sections + Landing.tsx order) | inline (parent owns Landing.tsx) | done | build ok, Playwright 1440/390/360 no overflow |
| T2 | S2 | delegated agy hydrogen-high, worktree (quota split) | done | accepted as is |
| T3 | S3 | delegated agy hydrogen-high, worktree | done | accepted as is |
| T4 | S5 | delegated agy hydrogen-high, worktree | done | accepted as is |
| T5 | S7, S8 | delegated agy hydrogen-high, worktree | done | corrected: wordmark crop hid the j descender |

## Log

- L1 (2026-12-05, user, verbatim): "Integrar en la landing de Brújula: - Comparison Section (Hirael) en Lotes vs. pesos … - Us vs Them Comparison (7ovr) en Lotes vs. pesos … - Comparison Slider with Highlights (ziegfiroyt) en Evidencia y fuentes … - Feature Tab Switcher (Hirael) en Copiloto · «Un copiloto que usa tus números» … - How It Works Timeline (7ovr) en Etapas · «De la práctica a tu primera operación» … - Bold Stats (UI Layouts) en La cifra de ESMA … - FAQ Accordion Section (ballmac) en Preguntas frecuentes … - Large Name Footer (Spectrum UI) en Footer …" (links in Specs). The per-option copy comes from the options artifact https://claude.ai/artifact/MZ2VPcpT8ZnPa74HZ6wwW4 the user selected from.
- L2 (2026-12-05, user choice): "Hirael arriba, 7ovr en el CTA (Recomendado)".
- L3 (2026-12-05, user, verbatim): "me parece un error que usemos la frase de \"elige cuanto perder\" es como que te avisa que vas a perder, es un desacierto". Applied app-wide: the control is now «Tu límite en pesos» (Trade, Hero, Guide, copilot, Onboarding, Showcase); S1 copy rewritten.
- L4 (2026-12-05): dead landing.css rules for the replaced copilot list, stage accordion and old footer removed (171 lines). Build ok, lint 0 errors, Playwright 0 console errors.
