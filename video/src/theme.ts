import { loadFont } from '@remotion/google-fonts/BricolageGrotesque'

const { fontFamily } = loadFont('normal', { weights: ['400', '500', '600'], subsets: ['latin', 'latin-ext'] })

// Brand values from BRAND.md: green only on the chevron, never on text or fills.
export const theme = {
  font: fontFamily,
  bg: '#0a0a0a',
  bg2: '#141414',
  line: 'rgba(255,255,255,0.12)',
  ink: '#f5f5f5',
  muted: '#a3a3a3',
  faint: '#6e6e6e',
  brand: '#43b649',
}

export const FPS = 30

export const URL_TEXT = 'fcamaggi.github.io/capitaria-app-prototype'
