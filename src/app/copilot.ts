// Canned copilot answers (hypothesis P3). The rule the prototype demonstrates:
// explain with the client's own numbers, never recommend what to buy, hand off to a person when unsure.
import { formatClp } from '../shared/format'
import type { AccountView } from './store'

export interface CopilotAnswer {
  text: string
  handoff?: boolean
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

export const SUGGESTIONS = [
  '¿Qué es el margen libre?',
  '¿Compro dólares hoy?',
  '¿Qué es un lote?',
  '¿Cuándo llega mi depósito?',
  '¿Cómo recupero lo que perdí?',
]

export function answer(question: string, view: AccountView, accountLabel: string): CopilotAnswer {
  const q = normalize(question)
  if (/(recuper|desquit)/.test(q)) {
    return {
      text: 'Entiendo la frustración. Intentar recuperar rápido suele llevar a operar más grande, y eso aumenta el riesgo. No puedo decirte qué hacer con tu plata, pero sí puedo conectarte con tu ejecutiva para revisar tu situación con calma.',
      handoff: true,
    }
  }
  if (/(compro|comprar|vendo|vender|conviene|recomienda|deberia|invierto)/.test(q)) {
    return {
      text: 'No puedo decirte qué comprar ni cuándo: eso sería asesoría de inversión. Sí puedo mostrarte cuánto arriesgas con cada monto antes de que confirmes, o pasarte con tu ejecutiva.',
      handoff: true,
    }
  }
  if (/margen/.test(q)) {
    if (view.margin > 0) {
      return {
        text: `El margen es la parte de tu saldo que queda reservada mientras tu operación sigue abierta. En tu cuenta ${accountLabel} tienes ${formatClp(view.margin)} reservados y ${formatClp(view.freeMargin)} libres. Si el margen libre llega a cero, ya no puedes abrir nada más y te acercas a un margin call.`,
      }
    }
    return {
      text: `El margen es la parte de tu saldo que queda reservada mientras una operación está abierta. Hoy no tienes operaciones, así que tus ${formatClp(view.balance)} están libres. Cuando abras una, te muestro cuánto queda reservado antes de confirmar.`,
    }
  }
  if (/lote/.test(q)) {
    return {
      text: 'Un lote es una unidad de tamaño. En el dólar, un lote son 10.000 dólares. Por eso en Brújula no eliges lotes: escribes cuánto estás dispuesto a perder y la app calcula el tamaño por ti.',
    }
  }
  if (/(stop|cerraron|cerro)/.test(q)) {
    return {
      text: 'El stop loss es el precio en que tu operación se cierra sola para que no pierdas más de lo que definiste. En Brújula siempre viene sugerido y lo puedes mover en el gráfico antes de confirmar.',
    }
  }
  if (/(deposit|transfer|plata|llega)/.test(q)) {
    return {
      text: 'Cuando transfieres a tu cuenta personal Brújula, la plata se asocia sola: no necesitas enviar comprobante. En la pantalla Depositar ves cada etapa con su hora.',
    }
  }
  if (/(spread|swap|comision|costo)/.test(q)) {
    return {
      text: 'El spread es la diferencia entre el precio de compra y el de venta, y es lo que pagas al entrar. Antes de confirmar te lo mostramos en pesos, no en puntos.',
    }
  }
  if (/(regul|cmf|confia|estafa|segur)/.test(q)) {
    return {
      text: 'En «¿Con quién estoy operando?» ves qué entidad te atiende en tu país, su regulador y cómo se ejecuta tu orden. Si te queda alguna duda, tu ejecutiva te la responde.',
    }
  }
  return {
    text: 'Esa no la sé responder bien todavía. Te paso con tu ejecutiva con un resumen de esta conversación, para que no tengas que repetir nada.',
    handoff: true,
  }
}
