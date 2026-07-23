import { describe, it, expect } from 'vitest'
import {
  modifier, applyRacialIncreases, deriveMaxHp, deriveAc,
  pointBuyCost, pointBuyRemaining, rollAbilityScore,
} from '../src/abilities.js'

describe('ability math', () => {
  it('computes 5e modifiers', () => {
    expect(modifier(10)).toBe(0)
    expect(modifier(15)).toBe(2)
    expect(modifier(8)).toBe(-1)
    expect(modifier(17)).toBe(3)
  })
  it('applies racial increases immutably', () => {
    const base = { str: 15, dex: 13, con: 14, int: 10, wis: 12, cha: 8 }
    const out = applyRacialIncreases(base, 'Half-Orc')
    expect(out).toEqual({ str: 17, dex: 13, con: 15, int: 10, wis: 12, cha: 8 })
    expect(base.str).toBe(15) // unchanged
  })
  it('derives HP and AC (Half-Orc Barbarian: con 15, dex 13)', () => {
    const abilities = { str: 17, dex: 13, con: 15, int: 10, wis: 12, cha: 8 }
    expect(deriveMaxHp(abilities, 'Barbarian')).toBe(14) // 12 + con mod 2
    expect(deriveAc(abilities)).toBe(11)                 // 10 + dex mod 1
  })
  it('scores point-buy', () => {
    const base = { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 }
    expect(pointBuyCost(base)).toBe(27)      // 9+7+5+4+2+0
    expect(pointBuyRemaining(base)).toBe(0)
  })
  it('rolls 4d6 drop lowest in range with a seeded rng', () => {
    const faces = [6, 5, 4, 1] // drops the 1 -> 15
    const rng = () => (faces.shift() - 1) / 6 + 0.001
    expect(rollAbilityScore(rng)).toBe(15)
  })
})
