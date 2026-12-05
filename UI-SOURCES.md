# UI sources

External component sources wired into the agent harness, and how to use them in this
prototype. All are free tier.

## Rule: reference, never paste

This prototype has no Tailwind and no shadcn. Styling lives in `src/shared/tokens.css`
plus plain CSS, and animation uses `motion`. Every external component is read as a
reference and translated:

- Tailwind classes become CSS that uses the tokens in `tokens.css`.
- `framer-motion` imports become `motion/react`.
- `cn()` from `@/lib/utils` is dropped; join class names directly.
- Brand rules in `BRAND.md` win over the source's look (colors, fonts, the green rule).
- Never run `shadcn add`: it would write files under `src/components` that assume Tailwind.

## Sources

| Source | Access | Use it for |
|---|---|---|
| 21st.dev | MCP `21st` (`search`, `get_component`; free tier allows a few fetches a day) | First look for any screen or section: broad catalog with thumbnails |
| Magic UI | registry `@magicui` via MCP `shadcn` | Landing motion: number ticker, marquee, bento, device mockups |
| Cult UI (MIT) | registry `@cult-ui` via MCP `shadcn` | Tactile app micro-interactions: buttons, cards, text reveals |
| Componentry | registry `@componentry` via MCP `shadcn` | One-off landing effects only; many use WebGL, too heavy for the phone mock |
| Loading UI | registry `@loading-ui` via MCP `shadcn` | Loading states: copilot thinking, risk calculation, skeletons |
| SwiftPieces | MCP `swiftpieces` (SwiftUI, iOS 17+) | Only for a future native iOS app; not for this web prototype |
| dqnamo Lab | Manual: https://www.dqnamo.com/lab | Inspiration for tactile details (tactile button, detent knob, scramble text). No license is stated: take the idea, write the code yourself |

## Setup

- `components.json` exists only to declare the registries for the `shadcn` MCP and CLI.
- Browse from the shell: `npx shadcn@latest search @cult-ui -q button` and
  `npx shadcn@latest view @loading-ui/ring` (prints the source as JSON).
- The MCP servers are registered at user scope in Claude Code (`claude mcp list`).
  The `shadcn` server is started with `sh -c 'cd <this repo> && npx shadcn mcp'`:
  its `--cwd` flag does not change where it looks for `components.json`.

## Used in the app

| Piece | Source | Where |
|---|---|---|
| Text shimmer | Loading UI `@loading-ui/text-shimmer` | `.text-shimmer` in `src/shared/tokens.css`; copilot "thinking" state in `src/app/screens/Copilot.tsx` and `src/landing/Showcase.tsx` |
| Marquee | Magic UI `@magicui/marquee` | Sources strip in `src/landing/Proof.tsx` |

Reviewed and skipped: Cult UI `rolling-number` (the existing `AnimatedNumber` in
`src/app/ui.tsx` already handles reduced motion and gain/loss flashes), Magic UI
`confetti` (celebrating a trade works against a risk-first CFD app), Cult UI
`halo-segmented` (adds `@base-ui/react` for a control the app already has).
