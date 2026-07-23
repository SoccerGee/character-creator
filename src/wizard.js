import { assembleCertificate, validateCertificate } from './certificate.js'

export const STEPS = ['race', 'class', 'abilities', 'identity', 'look', 'reveal']

export function createWizardState() {
  let i = 0
  const state = {
    race: null,
    className: null,
    baseAbilities: null,      // pre-racial {str,dex,con,int,wis,cha}
    abilityMethod: null,      // 'standard_array' | 'point_buy' | 'roll'
    seedPack: null,           // {name,gender,concept,backstory,ideals,bonds,flaws,voice}
    appearance: null,         // {build,palette,class_accent,weapon_prop,pose,seed}
    index: () => i,
    current: () => STEPS[i],
    next() { if (i < STEPS.length - 1) i++; return STEPS[i] },
    back() { if (i > 0) i--; return STEPS[i] },
    isComplete() {
      return !!(state.race && state.className && state.baseAbilities &&
        state.abilityMethod && state.seedPack?.name && state.appearance)
    },
  }
  return state
}

export function buildCertificateFromState(state) {
  const cert = assembleCertificate({
    race: state.race,
    className: state.className,
    level: 1,
    baseAbilities: state.baseAbilities,
    abilityMethod: state.abilityMethod,
    seedPack: state.seedPack,
    appearance: state.appearance,
  })
  const res = validateCertificate(cert)
  if (!res.valid) throw new Error('Assembled an invalid certificate: ' + JSON.stringify(res.errors))
  return cert
}
