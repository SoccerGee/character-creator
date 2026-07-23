const BUILD_WIDTH = { slim: 0.82, average: 1.0, broad: 1.32 }

// Per-race silhouette + features. H scales height above the plinth, W scales
// girth, head scales the skull, and the flags add cheap identifying props.
const RACES = {
  'Human':      { H: 1.00, W: 1.00, head: 1.00 },
  'Dwarf':      { H: 0.80, W: 1.26, head: 1.05, beard: true },
  'Elf':        { H: 1.05, W: 0.90, head: 0.96, ears: true },
  'Half-Elf':   { H: 1.02, W: 0.97, head: 0.99, ears: true },
  'Half-Orc':   { H: 1.08, W: 1.22, head: 1.04, tusks: true },
  'Halfling':   { H: 0.66, W: 0.98, head: 1.12 },
  'Gnome':      { H: 0.62, W: 1.00, head: 1.18 },
  'Dragonborn': { H: 1.12, W: 1.22, head: 1.06, horns: true, snout: true, noHair: true },
  'Tiefling':   { H: 1.02, W: 1.00, head: 1.00, horns: true },
}

const GROUND = -1.8

// Nudge a hex color lighter (t>0) or darker (t<0) for cheap boot/shadow tones.
function shade(hex, t) {
  const n = parseInt(hex.replace('#', ''), 16)
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (t > 0 ? (255 - c) * t : c * t))))
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f)
    .map(c => c.toString(16).padStart(2, '0')).join('')
}

// Weapon prop -> parts, built around a haft held at the figure's right hand.
function weaponParts(kind, hx, hy, accent) {
  const wood = '#5a4326', steel = '#c3c7cc'
  const p = []
  if (kind === 'bow') {
    p.push({ part: 'weapon', geom: 'torus', color: wood, pos: [hx + 0.08, hy + 0.35, 0], scale: [0.72, 0.72, 0.1] })
    return p
  }
  const len = kind === 'staff' ? 2.2 : kind === 'dagger' ? 0.7 : kind === 'sword' ? 1.7 : 1.5
  p.push({ part: 'weapon', geom: 'cylinder', color: wood, pos: [hx + 0.05, hy + len / 2 - 0.5, 0.16], scale: [0.06, len, 0.06] })
  const top = hy + len - 0.5
  if (kind === 'sword' || kind === 'dagger') {
    p.push({ part: 'weapon', geom: 'box', color: accent, pos: [hx + 0.05, hy - 0.42, 0.1], scale: [0.34, 0.08, 0.14] }) // guard
  } else if (kind === 'axe') {
    p.push({ part: 'weapon', geom: 'box', color: steel, pos: [hx + 0.25, top - 0.15, 0.1], scale: [0.42, 0.5, 0.06], metal: true })
  } else if (kind === 'mace') {
    p.push({ part: 'weapon', geom: 'box', color: steel, pos: [hx + 0.05, top, 0.16], scale: [0.26, 0.26, 0.26], metal: true })
  } else if (kind === 'staff') {
    p.push({ part: 'weapon', geom: 'sphere', color: accent, pos: [hx + 0.05, top - 0.05, 0.1], scale: [0.18, 0.18, 0.18] })
  }
  return p
}

// Pure mapping: appearance -> a flat list of primitive part specs (geom +
// transform + material hints). No three.js here, so it stays trivially
// unit-testable and deterministically drives the renderer. Coordinates: +y up,
// the figure faces +z, feet rest on the plinth at y=-1.8.
export function miniSpec(appearance) {
  const race = RACES[appearance.race] ?? RACES['Human']
  const buildW = BUILD_WIDTH[appearance.build] ?? 1.0
  const skin = appearance.palette.skin
  const hair = appearance.palette.hair
  const cloth = appearance.palette.cloth
  const accent = appearance.palette.accent
  const trim = appearance.class_accent ?? accent
  const boot = shade(cloth, -0.4)

  const H = race.H
  const W = race.W
  const TW = W * buildW              // torso girth (race + build)
  const gy = (y) => GROUND + (y - GROUND) * H   // lift a height above the plinth
  const sy = (s) => s * H            // scale a vertical extent

  const parts = []
  const add = (part, geom, color, pos, scale, opts = {}) =>
    parts.push({ part, geom, color, pos: [pos[0], pos[1], pos[2]], scale, ...opts })
  // Emit a left/right mirrored pair across x, flipping any z-rotation to match.
  const pair = (part, geom, color, pos, scale, opts = {}) => {
    add(part, geom, color, pos, scale, opts)
    const rot = opts.rot ? [opts.rot[0], -opts.rot[1], -opts.rot[2]] : undefined
    add(part, geom, color, [-pos[0], pos[1], pos[2]], scale, { ...opts, rot })
  }

  // --- Plinth (unscaled by race so every figure shares a footprint) ---
  add('base', 'cylinder', '#221d16', [0, -1.94, 0], [1.18, 0.14, 1.18], { flat: false })
  add('base', 'cylinder', trim, [0, -1.84, 0], [1.04, 0.05, 1.04], { flat: false })

  // --- Legs & boots (capsule primitive is ~1 wide x 2 tall at unit scale) ---
  pair('leg', 'capsule', cloth, [0.26 * W, gy(-1.02), 0], [0.3 * W, sy(0.66), 0.3 * W])
  pair('boot', 'box', boot, [0.26 * W, gy(-1.68), 0.07], [0.34 * W, sy(0.24), 0.46])

  // --- Hips, torso (stacked blocks taper to the shoulders), belt ---
  add('pelvis', 'box', cloth, [0, gy(-0.5), 0], [0.8 * TW, sy(0.42), 0.52])
  add('body', 'box', cloth, [0, gy(0.2), 0], [0.94 * TW, sy(1.05), 0.56])
  add('body', 'box', cloth, [0, gy(0.78), 0], [1.04 * TW, sy(0.46), 0.62])   // chest/shoulders
  add('belt', 'box', trim, [0, gy(-0.28), 0], [0.98 * TW, sy(0.16), 0.6])
  add('collar', 'box', trim, [0, gy(1.02), 0], [0.52 * TW, sy(0.16), 0.5])

  // --- Arms (slight A-pose) and gloved hands ---
  const hy = gy(-0.34)
  pair('arm', 'capsule', skin, [0.58 * TW, gy(0.18), 0], [0.27 * W, sy(0.62), 0.27 * W], { rot: [0, 0, 0.12] })
  pair('hand', 'sphere', boot, [0.63 * TW, hy, 0], [0.16, 0.16, 0.16])

  // --- Neck, head, hair ---
  const hs = race.head
  const headY = gy(1.62)
  add('neck', 'cylinder', skin, [0, gy(1.14), 0], [0.16 * W, sy(0.2), 0.16 * W])
  add('head', 'sphere', skin, [0, headY, 0], [0.42 * hs, 0.46 * hs, 0.42 * hs])
  if (!race.noHair) {
    add('hair', 'sphere', hair, [0, headY + 0.12 * hs, -0.06], [0.47 * hs, 0.42 * hs, 0.47 * hs])
  }
  // Eyes on the front of the face for a readable expression.
  pair('eye', 'sphere', '#17130f', [0.15 * hs, headY + 0.02, 0.38 * hs], [0.055, 0.08, 0.05])
  if (race.snout) {
    add('snout', 'box', shade(skin, -0.15), [0, headY - 0.08, 0.4 * hs], [0.28 * hs, 0.2 * hs, 0.28 * hs])
  }

  // --- Race features ---
  if (race.ears) {
    pair('ear', 'cone', skin, [0.5 * hs, headY + 0.02, 0.04], [0.1, 0.34, 0.1], { rot: [0, 0, -0.7] })
  }
  if (race.horns) {
    pair('horn', 'cone', '#d9cbb0', [0.24 * hs, headY + 0.5, -0.05], [0.11, 0.42, 0.11], { rot: [0, 0, 0.35] })
  }
  if (race.tusks) {
    pair('tusk', 'cone', '#e8e0cc', [0.12 * hs, headY - 0.24, 0.34 * hs], [0.05, 0.16, 0.05], { rot: [Math.PI, 0, 0] })
  }
  if (race.beard) {
    add('beard', 'cone', hair, [0, headY - 0.28, 0.2 * hs], [0.34 * hs, 0.5, 0.24 * hs], { rot: [Math.PI, 0, 0] })
  }

  // --- Weapon in the right hand ---
  if (appearance.weapon_prop && appearance.weapon_prop !== 'none') {
    for (const wp of weaponParts(appearance.weapon_prop, 0.64 * TW, hy, accent)) parts.push(wp)
  }

  return { parts }
}
