import { RACES, CLASSES, POINT_BUY_COST } from './data/srd.js'

export function modifier(score) {
  return Math.floor((score - 10) / 2)
}

export function applyRacialIncreases(base, race) {
  const inc = RACES[race]?.increases ?? {}
  const out = { ...base }
  for (const [k, v] of Object.entries(inc)) out[k] = (out[k] ?? 0) + v
  return out
}

export function deriveMaxHp(abilities, className) {
  return CLASSES[className].hitDie + modifier(abilities.con)
}

export function deriveAc(abilities) {
  return 10 + modifier(abilities.dex)
}

export function pointBuyCost(base) {
  return Object.values(base).reduce((sum, s) => sum + (POINT_BUY_COST[s] ?? Infinity), 0)
}

export function pointBuyRemaining(base) {
  return 27 - pointBuyCost(base)
}

// 4d6 drop lowest. rng() returns [0,1); injected for deterministic tests.
export function rollAbilityScore(rng = Math.random) {
  const dice = Array.from({ length: 4 }, () => Math.floor(rng() * 6) + 1)
  dice.sort((a, b) => a - b)
  return dice[1] + dice[2] + dice[3]
}
