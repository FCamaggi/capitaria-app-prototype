# Brand rules

Brújula is presented as a concept for the Capitaria App Challenge. It uses Capitaria's visual language: black, white and the green chevron. It is a mock; no real broker, account or money is involved.

## The chevron
- Geometry: Capitaria's chevron, asymmetric, with the tip at 60% of the height (`src/shared/brand.tsx`).
- Meaning in Brújula: the compass needle. It points to the next step.
- Where it appears: the app mark (a compass bezel with the chevron as its needle), the lockup, the trailing chevron on forward actions (`<Button next>`, landing CTAs) and step markers.
- It is never decoration. If it doesn't point somewhere, don't use it.

## Colour
| Token | Value | Use |
|---|---|---|
| `--brand` | `#43b649` | Only the chevron shape. Never on money figures, fills or backgrounds. |
| `--ink` / `--night` | `#0a0a0a` | Text on light surfaces; the app background. |
| `--accent` | `#f5f5f5` on dark, `--ink` on light | Primary actions. The landing switches it by section surface. |
| `--gain` / `--loss` | `#3ddc84` / `#ff6b5e` | Money moves only, always with a sign. |

Why the brand green is restricted: it is close to the gain green, and a green action reads as "profit". Restricting it to the chevron keeps risk unambiguous.

## Logo
The logo is the compass mark: a dark disc, a thin ring, four ticks and the green chevron as the needle, pointing forward. The bare chevron is not the logo; it is the needle and the forward cue on actions.

## Lockup
`<Lockup />`: compass mark + "Brújula" + "POR CAPITARIA". Minimum size `sm`. Keep a clear space of half the mark's diameter around it. Files and the full kit: `BRAND-KIT.md`.

## Motion
On the launch splash the needle swings in and settles pointing forward (spring, about 0.6 s). It respects `prefers-reduced-motion`.
