import { describe, it, expect } from 'vitest'
import Ajv from 'ajv'
import schema from '../birth-certificate.schema.json'
import golden from '../example-character.json'

describe('birth-certificate schema', () => {
  it('validates the golden fixture', () => {
    const ajv = new Ajv({ allErrors: true })
    const validate = ajv.compile(schema)
    const ok = validate(golden)
    expect(validate.errors).toBe(null)
    expect(ok).toBe(true)
  })

  it('rejects a certificate missing sheet.name', () => {
    const ajv = new Ajv({ allErrors: true })
    const validate = ajv.compile(schema)
    const bad = structuredClone(golden)
    delete bad.sheet.name
    expect(validate(bad)).toBe(false)
  })
})
