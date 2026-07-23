import Ajv from 'ajv'
import schema from '../birth-certificate.schema.json'
import { RACES, CLASSES } from './data/srd.js'
import { applyRacialIncreases, deriveMaxHp, deriveAc } from './abilities.js'

const ajv = new Ajv({ allErrors: true })
const _validate = ajv.compile(schema)

export function assembleCertificate(input) {
  const { race, className, level, baseAbilities, abilityMethod, seedPack, appearance } = input
  const abilities = applyRacialIncreases(baseAbilities, race)
  return {
    schema_version: '1.0',
    sheet: {
      name: seedPack.name,
      race,
      class: className,
      level,
      abilities,
      ability_method: abilityMethod,
      max_hp: deriveMaxHp(abilities, className),
      ac: deriveAc(abilities),
      speed: RACES[race].speed,
      proficiency_bonus: 2,
      inventory: [],
    },
    seed_pack: { ...seedPack },
    appearance: { ...appearance, class_accent: appearance.class_accent ?? CLASSES[className].accent },
  }
}

export function validateCertificate(cert) {
  const valid = _validate(cert)
  return { valid, errors: valid ? null : _validate.errors }
}
