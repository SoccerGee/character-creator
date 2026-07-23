import { describe, it, expect } from 'vitest'
import { STEPS, createWizardState, buildCertificateFromState } from '../src/wizard.js'
import { validateCertificate } from '../src/certificate.js'
import golden from '../example-character.json'

function fill(s) {
  s.race = 'Half-Orc'
  s.className = 'Barbarian'
  s.baseAbilities = { str: 15, dex: 13, con: 14, int: 10, wis: 12, cha: 8 }
  s.abilityMethod = 'standard_array'
  s.seedPack = golden.seed_pack
  s.appearance = { ...golden.appearance }
  return s
}

describe('wizard', () => {
  it('walks steps forward and back within bounds', () => {
    const s = createWizardState()
    expect(s.current()).toBe(STEPS[0])
    s.next(); s.next()
    expect(s.index()).toBe(2)
    s.back()
    expect(s.index()).toBe(1)
    s.back(); s.back()
    expect(s.index()).toBe(0) // clamped
  })
  it('builds a schema-valid certificate from a filled state', () => {
    const s = fill(createWizardState())
    expect(s.isComplete()).toBe(true)
    const cert = buildCertificateFromState(s)
    expect(validateCertificate(cert).valid).toBe(true)
    expect(cert.sheet.max_hp).toBe(14)
  })
  it('is not complete when identity is missing', () => {
    const s = createWizardState()
    s.race = 'Human'; s.className = 'Wizard'
    expect(s.isComplete()).toBe(false)
  })
})
