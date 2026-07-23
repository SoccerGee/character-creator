import { describe, it, expect } from 'vitest'
import { miniSpec } from '../src/mini/spec.js'

const base = {
  build: 'average', pose: 'idle', seed: 1, class_accent: '#8a2f2f',
  palette: { skin: '#6b8e5a', hair: '#2b2b2b', cloth: '#3a2e22', accent: '#8a2f2f' },
}

describe('miniSpec', () => {
  it('always includes head and body parts', () => {
    const parts = miniSpec({ ...base, weapon_prop: 'none' }).parts.map(p => p.part)
    expect(parts).toContain('head')
    expect(parts).toContain('body')
  })
  it('omits the weapon part when weapon_prop is none', () => {
    const parts = miniSpec({ ...base, weapon_prop: 'none' }).parts.map(p => p.part)
    expect(parts).not.toContain('weapon')
  })
  it('includes a weapon part for axe', () => {
    const parts = miniSpec({ ...base, weapon_prop: 'axe' }).parts.map(p => p.part)
    expect(parts).toContain('weapon')
  })
  it('scales the body wider for broad build', () => {
    const avg = miniSpec({ ...base, weapon_prop: 'none' }).parts.find(p => p.part === 'body')
    const broad = miniSpec({ ...base, build: 'broad', weapon_prop: 'none' }).parts.find(p => p.part === 'body')
    expect(broad.scale[0]).toBeGreaterThan(avg.scale[0])
  })
})
