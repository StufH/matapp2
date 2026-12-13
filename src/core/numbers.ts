/** Leser et tall skrevet med desimalkomma eller punktum. Tomt, ugyldig eller negativt gir null. */
export function parseDecimal(input: string): number | null {
  const s = input.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(s)) return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

const formatters = new Map<number, Intl.NumberFormat>()

/** Norsk visning: desimalkomma, høyst `maxDecimals` desimaler og ingen ,0 på slutten. */
export function formatNumber(n: number, maxDecimals = 1): string {
  let f = formatters.get(maxDecimals)
  if (!f) {
    f = new Intl.NumberFormat('nb-NO', { maximumFractionDigits: maxDecimals, useGrouping: false })
    formatters.set(maxDecimals, f)
  }
  return f.format(n).replace('−', '-')
}
