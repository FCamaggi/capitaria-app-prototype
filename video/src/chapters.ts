// One chapter per journey stage. `id` matches the recorded clip in public/clips/<id>.mp4.
// Copy describes what is on screen in plain words; no slogans, no promises.
export type ChapterId = 'welcome' | 'signup' | 'home' | 'trade' | 'position' | 'copilot' | 'verify' | 'deposit' | 'journal' | 'withdraw'

export type Chapter = {
  id: ChapterId
  title: string
  body: string
  /** Seconds into the clip where the vertical launch cut starts. */
  launchFrom?: number
}

export const CHAPTERS: Chapter[] = [
  { id: 'welcome', title: 'Antes de registrarte', body: 'Ves con quién operas en tu país: la entidad, su regulador y dónde queda tu plata.' },
  { id: 'signup', title: 'Registro', body: 'Nombre, correo y país. Practicas sin verificar tu identidad.' },
  { id: 'home', title: 'Cuenta de práctica', body: 'Saldo simulado para probar sin presión y el camino a tu primer depósito a la vista.' },
  { id: 'trade', title: 'Orden en pesos', body: 'Pones tu límite en pesos y la app calcula lotes, margen y spread. El stop se arrastra en el gráfico.', launchFrom: 8 },
  { id: 'position', title: 'Operación abierta', body: 'Cuánto de tu límite ya se usó, el margen libre y un aviso antes del margin call.' },
  { id: 'copilot', title: 'Copiloto', body: 'Responde con los datos de tu cuenta, no recomienda qué comprar y te pasa con una persona.', launchFrom: 4 },
  { id: 'verify', title: 'Verificación', body: 'Tres pasos con progreso: documento según tu país, selfie y el porqué de cada dato.' },
  { id: 'deposit', title: 'Depósito', body: 'Transfieres a una cuenta a tu nombre, sin enviar comprobante, y sigues cada etapa con su hora.', launchFrom: 5 },
  { id: 'journal', title: 'Diario semanal', body: 'Tu semana en números: tiempo en pérdida y en ganancia, spread pagado y un patrón.' },
  { id: 'withdraw', title: 'Retiro', body: 'Cada etapa del retiro con su hora, hasta que la plata llega a tu banco.', launchFrom: 6 },
]

/** Subset and order for the vertical launch cut. */
export const LAUNCH_IDS: ChapterId[] = ['home', 'trade', 'position', 'copilot', 'deposit', 'withdraw']

export type ClipManifest = {
  fps: number
  width: number
  height: number
  chapters: { id: ChapterId; file: string; durationInFrames: number }[]
}
