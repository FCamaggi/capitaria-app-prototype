// Simulated market and risk math for the "order in money" idea (hypothesis P1).
// Every number here is mock data for a prototype; nothing connects to a real market.

export type Side = 'buy' | 'sell'

export interface Instrument {
  symbol: string
  name: string
  /** Mid price in CLP per unit of the base asset. */
  price: number
  /** Full spread in CLP per unit. */
  spread: number
  /** Units of the base asset in one standard lot. */
  contractSize: number
  /** Leverage offered to a retail client, e.g. 20 means 1:20. */
  leverage: number
  /** Suggested stop distance in CLP per unit, about one daily move. */
  suggestedStop: number
  /** Smallest tradeable lot step. */
  lotStep: number
  unitLabel: string
}

export const INSTRUMENTS: Instrument[] = [
  {
    symbol: 'USD/CLP',
    name: 'Dólar en pesos chilenos',
    price: 948.6,
    spread: 0.3,
    contractSize: 10_000,
    leverage: 20,
    suggestedStop: 4,
    lotStep: 0.01,
    unitLabel: 'dólares',
  },
  {
    symbol: 'COBRE',
    name: 'Cobre (libra)',
    price: 4_210,
    spread: 6,
    contractSize: 1_000,
    leverage: 10,
    suggestedStop: 60,
    lotStep: 0.01,
    unitLabel: 'libras',
  },
  {
    symbol: 'S&P 500',
    name: 'Índice S&P 500',
    price: 5_612_400,
    spread: 470,
    contractSize: 1,
    leverage: 20,
    suggestedStop: 56_000,
    lotStep: 0.01,
    unitLabel: 'contratos',
  },
]

export interface RiskQuote {
  /** Lots after rounding down to the lot step. */
  lots: number
  /** Units of the base asset. */
  units: number
  /** Margin locked in CLP. */
  margin: number
  /** Spread cost in CLP paid on entry. */
  spreadCost: number
  /** Loss in CLP if the stop is hit, including the spread. */
  maxLoss: number
  /** Notional exposure in CLP. */
  exposure: number
  entry: number
  stopPrice: number
  /** True when the risk is too small for the minimum lot. */
  belowMinimum: boolean
}

/**
 * Convert "how much money I am willing to lose" into a position.
 * The spread is part of the loss, so lots = risk / ((stopDistance + spread) * contractSize),
 * rounded down to the lot step. The maximum loss therefore never exceeds the typed risk.
 */
export function quoteFromRisk(
  instrument: Instrument,
  riskClp: number,
  stopDistance: number,
  side: Side,
): RiskQuote {
  const safeRisk = Math.max(0, riskClp)
  const safeStop = Math.max(instrument.spread, stopDistance)
  const rawLots = safeRisk / ((safeStop + instrument.spread) * instrument.contractSize)
  const lots = Math.floor(rawLots / instrument.lotStep) * instrument.lotStep
  const roundedLots = Math.round(lots * 100) / 100
  const units = roundedLots * instrument.contractSize
  const entry = side === 'buy' ? instrument.price + instrument.spread / 2 : instrument.price - instrument.spread / 2
  const stopPrice = side === 'buy' ? entry - safeStop : entry + safeStop
  const exposure = units * instrument.price
  return {
    lots: roundedLots,
    units,
    margin: exposure / instrument.leverage,
    spreadCost: units * instrument.spread,
    maxLoss: units * safeStop + units * instrument.spread,
    exposure,
    entry,
    stopPrice,
    belowMinimum: roundedLots < instrument.lotStep,
  }
}

/** Price decimals for display: two for prices under 1.000, none above. */
export function decimalsOf(instrument: Instrument): number {
  return instrument.price >= 1000 ? 0 : 2
}

export function instrumentBySymbol(symbol: string): Instrument {
  return INSTRUMENTS.find((i) => i.symbol === symbol) ?? INSTRUMENTS[0]
}

export type Timeframe = '1H' | '1D' | '1S'

/** Each timeframe is a different seed and range, so switching it redraws a believable history. */
export const TIMEFRAMES: Record<Timeframe, { seed: number; range: number; label: string }> = {
  '1H': { seed: 11, range: 0.5, label: 'Última hora' },
  '1D': { seed: 7, range: 1, label: 'Hoy' },
  '1S': { seed: 23, range: 2.2, label: 'Esta semana' },
}

/** Deterministic pseudo-random walk for charts, so every visit shows the same mock history. */
export function priceSeries(instrument: Instrument, points = 60, seed = 7, range = 1): number[] {
  let state = seed
  const rand = () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
  const step = (instrument.suggestedStop / 3) * range
  const series: number[] = []
  let value = instrument.price - step * 6
  for (let i = 0; i < points; i += 1) {
    value += (rand() - 0.45) * step
    series.push(value)
  }
  const drift = instrument.price - series[series.length - 1]
  return series.map((v, i) => v + (drift * i) / (points - 1))
}
