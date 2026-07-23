import { describe, it, expect } from 'vitest'
import { RACES, CLASSES, STANDARD_ARRAY, POINT_BUY_COST, POINT_BUY_BUDGET } from '../src/data/srd.js'

describe('SRD tables', () => {
  it('applies Half-Orc racial increases', () => {
    expect(RACES['Half-Orc'].increases).toEqual({ str: 2, con: 1 })
    expect(RACES['Half-Orc'].speed).toBe(30)
  })
  it('has a d12 hit die and axe default for Barbarian', () => {
    expect(CLASSES['Barbarian'].hitDie).toBe(12)
    expect(CLASSES['Barbarian'].defaultWeapon).toBe('axe')
  })
  it('exposes the standard array and point-buy config', () => {
    expect(STANDARD_ARRAY).toEqual([15, 14, 13, 12, 10, 8])
    expect(POINT_BUY_COST[15]).toBe(9)
    expect(POINT_BUY_BUDGET).toBe(27)
  })
})
