// In-memory prototype state. Nothing persists and nothing leaves the browser.
import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { INSTRUMENTS, quoteFromRisk, type Side } from '../shared/risk'

export type Country = 'cl' | 'mx' | 'pe' | 'uy'

export type ScreenId =
  | 'welcome'
  | 'signup'
  | 'home'
  | 'trade'
  | 'position'
  | 'copilot'
  | 'account'
  | 'verify'
  | 'deposit'
  | 'withdraw'
  | 'trust'
  | 'journal'
  | 'executive'

export const TABS: ScreenId[] = ['home', 'trade', 'copilot', 'account']

export interface Position {
  symbol: string
  side: Side
  lots: number
  units: number
  entry: number
  stopPrice: number
  margin: number
  maxLoss: number
  risk: number
}

export interface ChatMessage {
  from: 'user' | 'bot' | 'system'
  text: string
  handoff?: boolean
}

export interface State {
  name: string
  country: Country
  screen: ScreenId
  history: ScreenId[]
  nav: 'push' | 'back' | 'tab'
  account: 'practice' | 'real'
  practiceBalance: number
  realBalance: number
  identity: 'none' | 'review' | 'approved'
  deposit: 'none' | 'received' | 'matched' | 'available'
  position: Position | null
  /** Simulated price move in CLP applied on top of the mock price. */
  priceShift: number
  alert: 'margin' | null
  alertSheet: boolean
  withdrawal: 'none' | 'requested' | 'approved' | 'sent' | 'arrived'
  chat: ChatMessage[]
  handoff: boolean
  copilotDraft: string
  guideOpen: boolean
  practiceTrades: number
}

const COUNTRY_NAMES: Record<Country, string> = { cl: 'Chile', mx: 'México', pe: 'Perú', uy: 'Uruguay' }
export const countryName = (c: Country) => COUNTRY_NAMES[c]

function readHashParams(): { name: string; country: Country } {
  const query = window.location.hash.split('?')[1] ?? ''
  const params = new URLSearchParams(query)
  const name = (params.get('name') ?? '').trim().slice(0, 24) || 'Camila'
  const raw = params.get('country')
  const country: Country = raw === 'mx' || raw === 'pe' || raw === 'uy' ? raw : 'cl'
  return { name, country }
}

export function initialState(): State {
  const { name, country } = readHashParams()
  return {
    name,
    country,
    screen: 'welcome',
    history: [],
    nav: 'tab',
    account: 'practice',
    practiceBalance: 500_000,
    realBalance: 0,
    identity: 'none',
    deposit: 'none',
    position: null,
    priceShift: 0,
    alert: null,
    alertSheet: false,
    withdrawal: 'none',
    chat: [],
    handoff: false,
    copilotDraft: '',
    guideOpen: false,
    practiceTrades: 0,
  }
}

export type Action =
  | { type: 'go'; screen: ScreenId }
  | { type: 'back' }
  | { type: 'patch'; patch: Partial<State> }
  | { type: 'open'; side: Side; risk: number; stop: number }
  | { type: 'close-half' }
  | { type: 'close' }
  | { type: 'preset'; preset: Preset }

export type Preset = 'start' | 'practice-open' | 'real-open'

function openPosition(state: State, side: Side, risk: number, stop: number): Position {
  const instrument = INSTRUMENTS[0]
  const q = quoteFromRisk(instrument, risk, stop, side)
  void state
  return {
    symbol: instrument.symbol,
    side,
    lots: q.lots,
    units: q.units,
    entry: q.entry,
    stopPrice: q.stopPrice,
    margin: q.margin,
    maxLoss: q.maxLoss,
    risk,
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'go': {
      if (action.screen === state.screen) return state
      if (TABS.includes(action.screen) && (TABS.includes(state.screen) || state.screen === 'position')) {
        return { ...state, screen: action.screen, history: [], nav: 'tab' }
      }
      return { ...state, screen: action.screen, history: [...state.history, state.screen], nav: 'push' }
    }
    case 'back': {
      const history = [...state.history]
      const previous = history.pop() ?? 'home'
      return { ...state, screen: previous, history, nav: 'back' }
    }
    case 'patch':
      return { ...state, ...action.patch }
    case 'open':
      return {
        ...state,
        position: openPosition(state, action.side, action.risk, action.stop),
        priceShift: 0,
        alert: null,
        practiceTrades: state.account === 'practice' ? state.practiceTrades + 1 : state.practiceTrades,
      }
    case 'close-half': {
      if (!state.position) return state
      const p = state.position
      const lots = Math.max(0.01, Math.round((p.lots / 2) * 100) / 100)
      const ratio = lots / p.lots
      return {
        ...state,
        position: { ...p, lots, units: p.units * ratio, margin: p.margin * ratio, maxLoss: p.maxLoss * ratio, risk: p.risk * ratio },
        alert: null,
        alertSheet: false,
      }
    }
    case 'close': {
      if (!state.position) return state
      const pnl = positionPnl(state.position, state.priceShift)
      const key = state.account === 'practice' ? 'practiceBalance' : 'realBalance'
      return { ...state, [key]: state[key] + pnl, position: null, priceShift: 0, alert: null, alertSheet: false }
    }
    case 'preset': {
      const base = { ...initialState(), name: state.name, country: state.country, guideOpen: state.guideOpen }
      if (action.preset === 'start') return base
      const withPosition = (s: State): State => ({ ...s, position: openPosition(s, 'buy', 20_000, 4) })
      if (action.preset === 'practice-open') {
        return withPosition({ ...base, screen: 'position', history: [], account: 'practice', practiceTrades: 1 })
      }
      return withPosition({
        ...base,
        screen: 'position',
        history: [],
        account: 'real',
        identity: 'approved',
        deposit: 'available',
        realBalance: 300_000,
        practiceTrades: 2,
      })
    }
    default:
      return state
  }
}

/** Live price: mock mid price plus the simulated shift. */
export function livePrice(shift: number): number {
  return INSTRUMENTS[0].price + shift
}

export function positionPnl(p: Position, shift: number): number {
  const instrument = INSTRUMENTS[0]
  const mark = p.side === 'buy' ? livePrice(shift) - instrument.spread / 2 : livePrice(shift) + instrument.spread / 2
  return (p.side === 'buy' ? mark - p.entry : p.entry - mark) * p.units
}

export interface AccountView {
  balance: number
  equity: number
  margin: number
  freeMargin: number
  /** MT5-style margin level: equity / margin * 100. Infinity with no position. */
  marginLevel: number
  pnl: number
}

export function accountView(state: State): AccountView {
  const balance = state.account === 'practice' ? state.practiceBalance : state.realBalance
  const pnl = state.position ? positionPnl(state.position, state.priceShift) : 0
  const margin = state.position?.margin ?? 0
  const equity = balance + pnl
  return {
    balance,
    equity,
    margin,
    freeMargin: equity - margin,
    marginLevel: margin > 0 ? (equity / margin) * 100 : Number.POSITIVE_INFINITY,
    pnl,
  }
}

const StoreContext = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
