// Interactive ability-score assignment helpers for the two supported methods:
// Standard Array (assign fixed values, swapping on collision) and Point-Buy
// (spend a 27-point budget, each score 8-15). Pure functions so the wizard UI
// stays thin and the logic is unit-tested.
import { pointBuyCost } from './abilities.js'

export const ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'cha']
export const POINT_BUY_MIN = 8
export const POINT_BUY_MAX = 15
export const POINT_BUY_BUDGET = 27

// Standard Array: give `ability` the chosen `value`; whichever ability already
// holds that value takes the displaced one, so the assignment stays a permutation.
export function assignArrayValue(base, ability, value) {
  const out = { ...base }
  const prev = out[ability]
  const other = ABILITIES.find((a) => a !== ability && out[a] === value)
  out[ability] = value
  if (other) out[other] = prev
  return out
}

export function pointBuyCanIncrease(base, ability) {
  if (base[ability] >= POINT_BUY_MAX) return false
  return pointBuyCost({ ...base, [ability]: base[ability] + 1 }) <= POINT_BUY_BUDGET
}

export function pointBuyCanDecrease(base, ability) {
  return base[ability] > POINT_BUY_MIN
}

// Apply a +1/-1 step if it is legal (within 8-15 and within budget); otherwise
// return the base unchanged.
export function pointBuyStep(base, ability, delta) {
  const target = base[ability] + delta
  if (target < POINT_BUY_MIN || target > POINT_BUY_MAX) return base
  const next = { ...base, [ability]: target }
  if (delta > 0 && pointBuyCost(next) > POINT_BUY_BUDGET) return base
  return next
}
