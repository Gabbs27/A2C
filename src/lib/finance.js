import { FINANCING } from './siteConfig.js'

/** Cuota mensual de un préstamo de cuota fija. null si no hay nada que financiar. */
export function monthlyPayment({ price, down = 0, annualRate, months }) {
  const loan = price - down
  if (!(loan > 0) || !(months > 0) || !(annualRate >= 0)) return null
  const r = annualRate / 100 / 12
  // Con 0% de interés la fórmula estándar dividiría entre cero
  if (r === 0) return loan / months
  const factor = (1 + r) ** months
  return (loan * r * factor) / (factor - 1)
}

/** Cuota estimada de un precio con las condiciones por defecto del sitio. */
export function estimateMonthly(price, terms = FINANCING) {
  const amount = Number(price)
  if (!(amount > 0)) return null
  return monthlyPayment({
    price: amount,
    down: (amount * terms.downPct) / 100,
    annualRate: terms.annualRate,
    months: terms.months,
  })
}

/** Texto que acompaña siempre a una cuota estimada. */
export const estimateTerms = (terms = FINANCING) =>
  `con ${terms.downPct}% de inicial, a ${terms.months} meses y al ${terms.annualRate}% anual`
