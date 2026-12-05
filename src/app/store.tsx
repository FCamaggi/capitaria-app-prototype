// In-memory prototype state. Nothing persists and nothing leaves the browser.
// One source of truth for prices and equity: every screen reads livePrice/accountView from here.
import { createContext, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { instrumentBySymbol, quoteFromRisk, type Side } from '../shared/risk'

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
  stopDistance: number
  margin: number
  maxLoss: number
  spreadCost: number
  risk: number
}

export interface ChatMessage {
  id: number
  from: 'user' | 'bot' | 'system'
  text: string
  handoff?: boolean
  executiveLink?: boolean
}

export interface Toast {
  id: number
  text: string
  tone?: 'gain' | 'loss' | 'info'
}

export interface Scenarios {
  kycGlare: boolean
  thirdParty: boolean
  withdrawDelay: boolean
  marketClosed: boolean
}

export interface State {
  fullName: string
  country: Country
  screen: ScreenId
  history: ScreenId[]
  nav: 'push' | 'back' | 'tab'
  symbol: string
  account: 'practice' | 'real'
  accountLoading: boolean
  practiceBalance: number
  realBalance: number
  identity: 'none' | 'review' | 'approved'
  deposit: 'none' | 'received' | 'held' | 'matched' | 'available'
  position: Position | null
  /** Simulated move as a fraction of the instrument's suggested stop; animates toward shiftTarget. */
  shiftRatio: number
  shiftTarget: number
  tick: number
  alert: 'margin' | null
  alertSheet: boolean
  withdrawal: 'none' | 'requested' | 'approved' | 'sent' | 'delayed' | 'arrived'
  withdrawAmount: number
  chat: ChatMessage[]
  handoff: boolean
  copilotDraft: string
  practiceTrades: number
  toast: Toast | null
  scenarios: Scenarios
  tradeDraft: { risk: number; stop: number } | null
  /** True when the app was opened straight from the landing with a target screen (no splash). */
  deepLinked: boolean
}

const COUNTRY_NAMES: Record<Country, string> = { cl: 'Chile', mx: 'México', pe: 'Perú', uy: 'Uruguay' }
export const countryName = (c: Country) => COUNTRY_NAMES[c]
export const firstName = (s: State) => s.fullName.split(' ')[0] || 'Camila'

let seq = 1
export const nextId = () => seq++

function readHashParams() {
  const query = window.location.hash.split('?')[1] ?? ''
  const params = new URLSearchParams(query)
  const rawName = (params.get('name') ?? '').trim().slice(0, 32)
  const fullName = rawName || 'Camila Rojas'
  const raw = params.get('country')
  const country: Country = raw === 'mx' || raw === 'pe' || raw === 'uy' ? raw : 'cl'
  const screenParam = params.get('screen')
  const screen: ScreenId | null = screenParam === 'home' || screenParam === 'trade' ? screenParam : null
  const risk = Number(params.get('risk'))
  const stop = Number(params.get('stop'))
  const tradeDraft = screen === 'trade' && risk > 0 && stop > 0 ? { risk: Math.round(risk), stop } : null
  return { fullName, country, screen, tradeDraft }
}

const NO_SCENARIOS: Scenarios = { kycGlare: false, thirdParty: false, withdrawDelay: false, marketClosed: false }

export function initialState(): State {
  const { fullName, country, screen, tradeDraft } = readHashParams()
  return {
    fullName,
    country,
    screen: screen ?? 'welcome',
    history: [],
    nav: 'tab',
    symbol: 'USD/CLP',
    account: 'practice',
    accountLoading: false,
    practiceBalance: 500_000,
    realBalance: 0,
    identity: 'none',
    deposit: 'none',
    position: null,
    shiftRatio: 0,
    shiftTarget: 0,
    tick: 0,
    alert: null,
    alertSheet: false,
    withdrawal: 'none',
    withdrawAmount: 0,
    chat: [],
    handoff: false,
    copilotDraft: '',
    practiceTrades: 0,
    toast: null,
    scenarios: NO_SCENARIOS,
    tradeDraft,
    deepLinked: screen !== null,
  }
}

export type Preset = 'start' | 'practice-open' | 'real-open'

export type Action =
  | { type: 'go'; screen: ScreenId }
  | { type: 'back' }
  | { type: 'jump'; screen: ScreenId }
  | { type: 'patch'; patch: Partial<State> }
  | { type: 'tick' }
  | { type: 'open'; side: Side; risk: number; stop: number }
  | { type: 'update-stop'; distance: number }
  | { type: 'close-half' }
  | { type: 'close' }
  | { type: 'preset'; preset: Preset }
  | { type: 'chat-add'; messages: Omit<ChatMessage, 'id'>[] }
  | { type: 'toast'; text: string; tone?: Toast['tone'] }
  | { type: 'scenario'; key: keyof Scenarios; value: boolean }
  | { type: 'switch-account'; account: State['account'] }
  | { type: 'drop' }

function buildPosition(symbol: string, side: Side, risk: number, stop: number): Position {
  const instrument = instrumentBySymbol(symbol)
  const q = quoteFromRisk(instrument, risk, stop, side)
  return {
    symbol: instrument.symbol,
    side,
    lots: q.lots,
    units: q.units,
    entry: q.entry,
    stopPrice: q.stopPrice,
    stopDistance: stop,
    margin: q.margin,
    maxLoss: q.maxLoss,
    spreadCost: q.spreadCost,
    risk,
  }
}

/** Small deterministic wobble so prices feel alive; identical for every screen in the same tick. */
function wobble(tick: number, symbol: string): number {
  const instrument = instrumentBySymbol(symbol)
  return Math.sin(tick * 1.3 + symbol.length) * instrument.spread * 0.25
}

export function livePrice(state: Pick<State, 'tick' | 'shiftRatio' | 'position'>, symbol: string): number {
  const instrument = instrumentBySymbol(symbol)
  const shifted = (state.position?.symbol ?? 'USD/CLP') === symbol ? state.shiftRatio * instrument.suggestedStop : 0
  return instrument.price + shifted + wobble(state.tick, symbol)
}

export function positionPnl(p: Position, state: Pick<State, 'tick' | 'shiftRatio' | 'position'>): number {
  const instrument = instrumentBySymbol(p.symbol)
  const mid = livePrice(state, p.symbol)
  const mark = p.side === 'buy' ? mid - instrument.spread / 2 : mid + instrument.spread / 2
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
  const pnl = state.position ? positionPnl(state.position, state) : 0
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
    case 'jump':
      return {
        ...state,
        screen: action.screen,
        history: TABS.includes(action.screen) || action.screen === 'welcome' ? [] : ['home'],
        nav: 'tab',
      }
    case 'patch':
      return { ...state, ...action.patch }
    case 'tick': {
      const tick = state.tick + 1
      const diff = state.shiftTarget - state.shiftRatio
      const shiftRatio = Math.abs(diff) < 0.1 ? state.shiftTarget : state.shiftRatio + Math.sign(diff) * 0.16
      const next = { ...state, tick, shiftRatio }
      // The protective alert fires on its own when the margin level crosses 150%.
      if (next.position && !next.alert) {
        const view = accountView(next)
        if (view.marginLevel < 150) return { ...next, alert: 'margin' }
      }
      return next
    }
    case 'open': {
      const position = buildPosition(state.symbol, action.side, action.risk, action.stop)
      return {
        ...state,
        position,
        shiftRatio: 0,
        shiftTarget: 0,
        alert: null,
        practiceTrades: state.account === 'practice' ? state.practiceTrades + 1 : state.practiceTrades,
        // After confirming, Back from the position returns Home, not to the filled ticket.
        screen: 'position',
        history: ['home'],
        nav: 'push',
      }
    }
    case 'update-stop': {
      if (!state.position) return state
      const p = state.position
      const instrument = instrumentBySymbol(p.symbol)
      const stopPrice = p.side === 'buy' ? p.entry - action.distance : p.entry + action.distance
      return {
        ...state,
        position: { ...p, stopDistance: action.distance, stopPrice, maxLoss: p.units * (action.distance + instrument.spread) },
      }
    }
    case 'close-half': {
      if (!state.position) return state
      const p = state.position
      const lots = Math.max(0.01, Math.round((p.lots / 2) * 100) / 100)
      const ratio = lots / p.lots
      const realized = positionPnl(p, state) * (1 - ratio)
      const key = state.account === 'practice' ? 'practiceBalance' : 'realBalance'
      return {
        ...state,
        [key]: state[key] + realized,
        position: {
          ...p,
          lots,
          units: p.units * ratio,
          margin: p.margin * ratio,
          maxLoss: p.maxLoss * ratio,
          spreadCost: p.spreadCost * ratio,
          risk: p.risk * ratio,
        },
        alert: null,
        alertSheet: false,
      }
    }
    case 'close': {
      if (!state.position) return state
      const pnl = positionPnl(state.position, state)
      const key = state.account === 'practice' ? 'practiceBalance' : 'realBalance'
      return { ...state, [key]: state[key] + pnl, position: null, shiftRatio: 0, shiftTarget: 0, alert: null, alertSheet: false }
    }
    case 'drop':
      return { ...state, shiftTarget: -0.8, alertSheet: false }
    case 'preset': {
      const base: State = {
        ...initialState(),
        fullName: state.fullName,
        country: state.country,
        deepLinked: true,
        tradeDraft: null,
        tick: state.tick,
      }
      if (action.preset === 'start') return { ...base, screen: 'welcome' }
      const withPosition = (s: State): State => ({ ...s, position: buildPosition('USD/CLP', 'buy', 20_000, 4) })
      if (action.preset === 'practice-open') {
        return withPosition({ ...base, screen: 'position', history: ['home'], account: 'practice', practiceTrades: 1 })
      }
      return withPosition({
        ...base,
        screen: 'position',
        history: ['home'],
        account: 'real',
        identity: 'approved',
        deposit: 'available',
        realBalance: 300_000,
        practiceTrades: 2,
      })
    }
    case 'chat-add':
      return { ...state, chat: [...state.chat, ...action.messages.map((m) => ({ ...m, id: nextId() }))] }
    case 'toast':
      return { ...state, toast: { id: nextId(), text: action.text, tone: action.tone } }
    case 'scenario':
      return { ...state, scenarios: { ...state.scenarios, [action.key]: action.value } }
    case 'switch-account':
      if (action.account === state.account) return state
      // One open position belongs to one account: switching would mix their balances.
      if (state.position) return { ...state, toast: { id: nextId(), text: 'Cierra tu operación antes de cambiar de cuenta', tone: 'info' } }
      return { ...state, account: action.account, accountLoading: true }
    default:
      return state
  }
}

const StoreContext = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)

  // Market clock: drives the price wobble, the animated price drop and the automatic margin alert.
  useEffect(() => {
    const id = window.setInterval(() => dispatch({ type: 'tick' }), 900)
    return () => window.clearInterval(id)
  }, [])

  // Simulated ledger switch latency (skeleton on Home).
  useEffect(() => {
    if (!state.accountLoading) return
    const id = window.setTimeout(() => dispatch({ type: 'patch', patch: { accountLoading: false } }), 450)
    return () => window.clearTimeout(id)
  }, [state.accountLoading])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
