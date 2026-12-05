// What each screen proves, for the presenter guide.
import type { ScreenId } from './store'

export interface ScreenMeta {
  id: ScreenId
  title: string
  stage: string
  hypothesis: string
  frictions: string
  proves: string
}

export const SCREENS: ScreenMeta[] = [
  {
    id: 'welcome',
    title: 'Bienvenida',
    stage: 'Etapa 2 · Evalúa si confiar',
    hypothesis: 'P5',
    frictions: 'F2 · F3',
    proves: 'La confianza se resuelve antes del registro: el acceso a «¿Con quién estoy operando?» está en la primera pantalla.',
  },
  {
    id: 'trust',
    title: '¿Con quién estoy operando?',
    stage: 'Etapa 2 · Evalúa si confiar',
    hypothesis: 'P5',
    frictions: 'F2 · F3 · F4',
    proves: 'Entidad, regulador, dónde está la plata y cómo se ejecuta la orden, según el país. Mide la confianza declarada antes y después.',
  },
  {
    id: 'signup',
    title: 'Registro en un minuto',
    stage: 'Etapa 3 · Se registra',
    hypothesis: 'P2',
    frictions: 'F5 · F7',
    proves: 'Solo nombre, correo y país. El valor llega antes que los requisitos: se practica sin verificar.',
  },
  {
    id: 'home',
    title: 'Inicio',
    stage: 'Etapas 4 a 7',
    hypothesis: 'P2',
    frictions: 'F7 · F8',
    proves: 'Cuenta de práctica con saldo realista y el camino al primer depósito siempre visible.',
  },
  {
    id: 'trade',
    title: 'Orden en dinero',
    stage: 'Etapa 6 · Primera operación',
    hypothesis: 'P1',
    frictions: 'F11 · F12 · F15',
    proves: 'El cliente escribe cuánto está dispuesto a perder; la app calcula lotes, margen, spread y pérdida máxima. El stop loss se arrastra en el gráfico.',
  },
  {
    id: 'position',
    title: 'Operación abierta',
    stage: 'Etapa 7 · Opera',
    hypothesis: 'P1 · P4',
    frictions: 'F13 · F14',
    proves: 'Cuánto de la pérdida máxima ya se usó, margen libre y nivel de margen a la vista, sin indicadores escondidos.',
  },
  {
    id: 'copilot',
    title: 'Copiloto',
    stage: 'Todas las etapas',
    hypothesis: 'P3',
    frictions: 'F5 · F6',
    proves: 'Responde al instante con los datos de la cuenta, se niega a recomendar qué comprar y pasa a una persona con contexto.',
  },
  {
    id: 'verify',
    title: 'Verificación guiada',
    stage: 'Etapa 4 · Verifica su identidad',
    hypothesis: 'P2',
    frictions: 'F7',
    proves: 'Tres pasos con progreso, documento según el país, lectura simulada y el porqué de cada dato.',
  },
  {
    id: 'deposit',
    title: 'Depósito con estado visible',
    stage: 'Etapa 5 · Primer depósito',
    hypothesis: 'P2',
    frictions: 'F9 · F10',
    proves: 'Cuenta propia para transferir, sin comprobante, con cada etapa y su hora. El costo de la tarjeta se ve antes de elegir.',
  },
  {
    id: 'journal',
    title: 'Diario semanal',
    stage: 'Etapa 7 · Opera',
    hypothesis: 'P4',
    frictions: 'F14',
    proves: 'Tiempo en pérdida frente a ganancia, spread pagado y un patrón, sin sermones. Pregunta si se siente útil o paternalista.',
  },
  {
    id: 'withdraw',
    title: 'Retiro hora a hora',
    stage: 'Etapa 8 · Retira o refiere',
    hypothesis: 'P5',
    frictions: 'F16 · F17 · F1',
    proves: 'Cada etapa del retiro con su hora y, justo después de un retiro exitoso, la invitación a referir con el beneficio explicado.',
  },
  {
    id: 'account',
    title: 'Cuenta',
    stage: 'Todas las etapas',
    hypothesis: 'P3 · P5',
    frictions: 'F5 · F6 · F2',
    proves: 'Todo lo del cliente en un lugar: identidad, depósitos, retiros, su semana, la entidad que lo atiende y su ejecutiva con nombre.',
  },
  {
    id: 'executive',
    title: 'Vista de la ejecutiva',
    stage: 'Proceso comercial',
    hypothesis: 'P3 · P4',
    frictions: 'F5 · F6',
    proves: 'La ficha que recibe la ejecutiva: etapa, saldo, operación, nivel de margen y lo que preguntó el cliente.',
  },
]

export const metaFor = (id: ScreenId): ScreenMeta | undefined => SCREENS.find((s) => s.id === id)
