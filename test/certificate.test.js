import { describe, it, expect } from 'vitest'
import { assembleCertificate, validateCertificate } from '../src/certificate.js'
import golden from '../example-character.json'

const input = {
  race: 'Half-Orc', className: 'Barbarian', level: 1,
  baseAbilities: { str: 15, dex: 13, con: 14, int: 10, wis: 12, cha: 8 },
  abilityMethod: 'standard_array',
  seedPack: golden.seed_pack,
  appearance: golden.appearance,
}

describe('certificate assembly', () => {
  it('produces a schema-valid certificate matching the golden fixture', () => {
    const cert = assembleCertificate(input)
    expect(cert.sheet.abilities).toEqual(golden.sheet.abilities)
    expect(cert.sheet.max_hp).toBe(14)
    expect(cert.sheet.ac).toBe(11)
    expect(cert.sheet.speed).toBe(30)
    expect(validateCertificate(cert).valid).toBe(true)
  })
  it('accepts an appearance carrying its render-time race and class', () => {
    // The live mini stores race/className on appearance to drive the figure;
    // the certificate must still validate with those present.
    const cert = assembleCertificate({
      ...input,
      appearance: { ...golden.appearance, race: 'Half-Orc', className: 'Barbarian' },
    })
    expect(validateCertificate(cert).valid).toBe(true)
  })
  it('flags an invalid certificate', () => {
    const cert = assembleCertificate(input)
    delete cert.appearance.seed
    const res = validateCertificate(cert)
    expect(res.valid).toBe(false)
    expect(res.errors.length).toBeGreaterThan(0)
  })
})
