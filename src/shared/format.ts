// Chilean number formatting: dot thousands separator, comma decimals.

const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
})

/** "-$16.241" rather than Intl's "$-16.241" for negative amounts. */
export function formatClp(value: number): string {
  const rounded = Math.round(value)
  const formatted = clp.format(Math.abs(rounded))
  return rounded < 0 ? `-${formatted}` : formatted
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

/** Parse a user-typed amount like "20.000" or "$ 20000" into a number. */
export function parseClp(input: string): number {
  const digits = input.replace(/[^\d]/g, '')
  return digits ? Number(digits) : 0
}
