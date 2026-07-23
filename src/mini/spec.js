const BUILD_WIDTH = { slim: 0.85, average: 1.0, broad: 1.25 }

// Pure mapping: appearance -> a list of primitive part specs. No three.js here,
// so it is trivially unit-testable and drives the renderer deterministically.
export function miniSpec(appearance) {
  const w = BUILD_WIDTH[appearance.build] ?? 1.0
  const parts = [
    { part: 'head', geom: 'sphere', color: appearance.palette.skin, scale: [0.5, 0.5, 0.5] },
    { part: 'body', geom: 'box', color: appearance.palette.cloth, scale: [0.9 * w, 1.2, 0.6] },
    { part: 'legs', geom: 'box', color: appearance.palette.cloth, scale: [0.8 * w, 0.8, 0.5] },
    { part: 'accent', geom: 'box', color: appearance.class_accent, scale: [0.95 * w, 0.25, 0.62] },
  ]
  if (appearance.weapon_prop !== 'none') {
    parts.push({ part: 'weapon', geom: 'cylinder', color: appearance.palette.accent, scale: [0.08, 1.4, 0.08] })
  }
  return { parts }
}
