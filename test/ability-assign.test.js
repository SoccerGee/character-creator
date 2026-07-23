import { describe, it, expect } from 'vitest'
import {
  assignArrayValue, pointBuyStep, pointBuyCanIncrease, pointBuyCanDecrease,
} from '../src/ability-assign.js'
import { pointBuyCost } from '../src/abilities.js'

describe('standard array assignment', () => {
  it('swaps values so the assignment stays a permutation', () => {
    const base = { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 }
    const out = assignArrayValue(base, 'dex', 15)
    expect(out.dex).toBe(15)
    expect(out.str).toBe(14) // str held 15, takes dex's old 14
    expect(Object.values(out).sort((a, b) => a - b)).toEqual([8, 10, 12, 13, 14, 15])
  })
})

describe('point-buy', () => {
  const all8 = { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 }

  it('starts at cost 0 and cannot decrease below 8', () => {
    expect(pointBuyCost(all8)).toBe(0)
    expect(pointBuyCanDecrease(all8, 'str')).toBe(false)
  })
  it('steps up to 15 then caps', () => {
    let s = all8
    for (let i = 0; i < 7; i++) s = pointBuyStep(s, 'str', 1)
    expect(s.str).toBe(15)
    expect(pointBuyCanIncrease(s, 'str')).toBe(false)
  })
  it('blocks a step that would exceed the 27-point budget', () => {
    const near = { str: 15, dex: 15, con: 14, int: 9, wis: 8, cha: 8 } // cost 26
    expect(pointBuyCost(near)).toBe(26)
    expect(pointBuyCanIncrease(near, 'con')).toBe(false) // 14->15 costs +2, only 1 left
    expect(pointBuyStep(near, 'con', 1)).toEqual(near)   // unchanged
  })
})
