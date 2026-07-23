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

// Shared weapon/gear material tones.
const WOOD = '#5a4326', STEEL = '#c3c7cc', DARKSTEEL = '#8b929b'
const LEATHER = '#4a3520', LINEN = '#d8cfb8', STRING = '#e6dcc0', PAGE = '#e9e1c8'

// Nudge a hex color lighter (t>0) or darker (t<0) for cheap boot/shadow tones.
function shade(hex, t) {
  const n = parseInt(hex.replace('#', ''), 16)
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (t > 0 ? (255 - c) * t : c * t))))
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f)
    .map(c => c.toString(16).padStart(2, '0')).join('')
}

// ---------------------------------------------------------------------------
// Weapon builders. Each returns a list of parts in a LOCAL frame where +Y is
// the weapon's length axis and +Z is its facing. They are mounted onto the
// figure via a rig (position + rotation) so the same blade can sit in a hand,
// on a hip, or slung across the back. `a` is the class accent colour.
// ---------------------------------------------------------------------------
function sword(a, { len = 1.1, guard = 0.32, grip = 0.24, roll = 0 } = {}) {
  // roll twists the sword about its own blade axis so the crossguard/pommel
  // present forward-and-back instead of edge-on. All parts sit on the Y axis,
  // so a Y-rotation is a pure in-place twist.
  const r = roll ? [0, roll, 0] : undefined
  return [
    { geom: 'box', color: STEEL, pos: [0, len / 2 + 0.06, 0], scale: [0.09, len, 0.028], rot: r, metal: true },
    { geom: 'cone', color: STEEL, pos: [0, len + 0.14, 0], scale: [0.09, 0.2, 0.028], rot: r, metal: true },
    { geom: 'box', color: a, pos: [0, 0.02, 0], scale: [guard, 0.07, 0.1], rot: r, metal: true },
    { geom: 'cylinder', color: LEATHER, pos: [0, -grip / 2, 0], scale: [0.05, grip, 0.05] },
    { geom: 'sphere', color: a, pos: [0, -grip - 0.04, 0], scale: [0.07, 0.07, 0.07], metal: true },
  ]
}

function scimitar(a) {
  // Faked curve: three blade segments each canted a little more outward.
  const seg = (y, x, r) => ({ geom: 'box', color: STEEL, pos: [x, y, 0], scale: [0.09, 0.34, 0.03], rot: [0, 0, r], metal: true })
  return [
    seg(0.28, 0.0, 0.12), seg(0.58, 0.09, 0.32), seg(0.84, 0.26, 0.55),
    { geom: 'cone', color: STEEL, pos: [0.42, 1.02, 0], scale: [0.08, 0.22, 0.03], rot: [0, 0, 0.9], metal: true },
    { geom: 'box', color: a, pos: [0, 0.03, 0], scale: [0.3, 0.07, 0.1], metal: true },
    { geom: 'cylinder', color: LEATHER, pos: [0, -0.13, 0], scale: [0.05, 0.22, 0.05] },
    { geom: 'sphere', color: a, pos: [0, -0.26, 0], scale: [0.07, 0.07, 0.07], metal: true },
  ]
}

function dagger(a) {
  return [
    { geom: 'box', color: STEEL, pos: [0, 0.26, 0], scale: [0.06, 0.42, 0.02], metal: true },
    { geom: 'cone', color: STEEL, pos: [0, 0.52, 0], scale: [0.06, 0.12, 0.02], metal: true },
    { geom: 'box', color: a, pos: [0, 0.03, 0], scale: [0.19, 0.05, 0.07], metal: true },
    { geom: 'cylinder', color: LEATHER, pos: [0, -0.11, 0], scale: [0.045, 0.2, 0.045] },
    { geom: 'sphere', color: a, pos: [0, -0.23, 0], scale: [0.055, 0.055, 0.055], metal: true },
  ]
}

function battleaxe(a) {
  const bit = (s) => [
    { geom: 'box', color: DARKSTEEL, pos: [s * 0.22, 0.62, 0], scale: [0.3, 0.5, 0.05], metal: true },
    { geom: 'cone', color: STEEL, pos: [s * 0.42, 0.62, 0], scale: [0.14, 0.5, 0.05], rot: [0, 0, s * -Math.PI / 2], metal: true },
  ]
  return [
    { geom: 'cylinder', color: WOOD, pos: [0, 0, 0], scale: [0.055, 1.9, 0.055] },
    { geom: 'cone', color: STEEL, pos: [0, 1.02, 0], scale: [0.06, 0.2, 0.06], metal: true },
    ...bit(1), ...bit(-1),
    { geom: 'box', color: a, pos: [0, 0.62, 0], scale: [0.12, 0.16, 0.12], metal: true },
  ]
}

function greatsword(a) {
  return [
    { geom: 'box', color: STEEL, pos: [0, 1.05, 0], scale: [0.12, 1.9, 0.035], metal: true },
    { geom: 'cone', color: STEEL, pos: [0, 2.05, 0], scale: [0.12, 0.28, 0.035], metal: true },
    { geom: 'box', color: a, pos: [0, 0.04, 0], scale: [0.46, 0.09, 0.12], metal: true },
    { geom: 'cylinder', color: LEATHER, pos: [0, -0.24, 0], scale: [0.055, 0.44, 0.055] },
    { geom: 'sphere', color: a, pos: [0, -0.5, 0], scale: [0.09, 0.09, 0.09], metal: true },
  ]
}

function mace(a) {
  const flangeX = (s) => ({ geom: 'box', color: DARKSTEEL, pos: [s * 0.14, 0.56, 0], scale: [0.13, 0.2, 0.05], metal: true })
  const flangeZ = (s) => ({ geom: 'box', color: DARKSTEEL, pos: [0, 0.56, s * 0.14], scale: [0.05, 0.2, 0.13], metal: true })
  return [
    { geom: 'cylinder', color: LEATHER, pos: [0, 0.05, 0], scale: [0.05, 0.85, 0.05] },
    { geom: 'sphere', color: STEEL, pos: [0, 0.56, 0], scale: [0.15, 0.15, 0.15], metal: true },
    flangeX(1), flangeX(-1), flangeZ(1), flangeZ(-1),
    { geom: 'sphere', color: a, pos: [0, -0.36, 0], scale: [0.06, 0.06, 0.06] },
  ]
}

function quarterstaff(a) {
  return [
    { geom: 'cylinder', color: WOOD, pos: [0, 0.9, 0], scale: [0.05, 3.5, 0.05] },
    { geom: 'sphere', color: a, pos: [0, 2.62, 0], scale: [0.09, 0.11, 0.09] },
    { geom: 'cylinder', color: LEATHER, pos: [0, 0.55, 0], scale: [0.058, 0.28, 0.058] },
  ]
}

function lute(a) {
  const strings = []
  for (let i = -1; i <= 1; i++) strings.push(
    { geom: 'box', color: STRING, pos: [i * 0.03, 0.15, 0.14], scale: [0.008, 1.0, 0.008] })
  return [
    { geom: 'sphere', color: WOOD, pos: [0, -0.45, 0], scale: [0.4, 0.5, 0.19] },
    { geom: 'cylinder', color: shade(WOOD, -0.4), pos: [0, -0.45, 0.18], scale: [0.1, 0.02, 0.1], rot: [Math.PI / 2, 0, 0] },
    { geom: 'box', color: shade(WOOD, 0.15), pos: [0, 0.42, 0.02], scale: [0.08, 0.95, 0.06] },
    { geom: 'box', color: WOOD, pos: [0, 0.94, 0.02], scale: [0.13, 0.18, 0.08] },
    { geom: 'box', color: a, pos: [0, -0.45, 0.19], scale: [0.16, 0.05, 0.02] },
    ...strings,
  ]
}

function bow() {
  // One continuous limb, sampled as short segments along a forward-bulging arc:
  // the grip (t=0) sits forward at z=0, both tips (t=±1) pull back to z=-bulge.
  // The string is a single straight chord at z=-bulge, so it meets both tips
  // and there is no gap where the limbs join at the grip.
  const span = 0.8, bulge = 0.24, N = 8
  const pt = (t) => [0, span * t, -bulge * t * t]
  const parts = []
  for (let i = 0; i < N; i++) {
    const a = pt(-1 + (2 * i) / N), b = pt(-1 + (2 * (i + 1)) / N)
    const dy = b[1] - a[1], dz = b[2] - a[2]
    parts.push({
      geom: 'cylinder', color: WOOD,
      pos: [0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      scale: [0.038, Math.hypot(dy, dz) + 0.01, 0.038],
      rot: [Math.atan2(dz, dy), 0, 0],
    })
  }
  parts.push({ geom: 'cylinder', color: STRING, pos: [0, 0, -bulge], scale: [0.007, span * 2, 0.007] })
  parts.push({ geom: 'cylinder', color: LEATHER, pos: [0, 0, 0], scale: [0.05, 0.26, 0.05] })
  return parts
}

function shield(a) {
  return [
    { geom: 'cylinder', color: shade(WOOD, -0.1), pos: [0, 0, 0], scale: [0.5, 0.06, 0.58], rot: [Math.PI / 2, 0, 0] },
    { geom: 'torus', color: a, pos: [0, 0, 0.02], scale: [0.5, 0.58, 0.06], metal: true },
    { geom: 'sphere', color: STEEL, pos: [0, 0, 0.09], scale: [0.11, 0.11, 0.07], metal: true },
  ]
}

function quiver() {
  const arrows = []
  for (const [x, z] of [[0.03, 0.03], [-0.03, 0.02], [0.01, -0.03]]) {
    arrows.push({ geom: 'cylinder', color: WOOD, pos: [x, 0.35, z], scale: [0.012, 0.55, 0.012] })
    arrows.push({ geom: 'cone', color: STEEL, pos: [x, 0.64, z], scale: [0.03, 0.1, 0.03], metal: true })
    arrows.push({ geom: 'box', color: '#9a3030', pos: [x, 0.5, z], scale: [0.06, 0.12, 0.01] })
  }
  return [
    { geom: 'cylinder', color: LEATHER, pos: [0, 0, 0], scale: [0.12, 0.62, 0.12] },
    { geom: 'cylinder', color: shade(LEATHER, 0.2), pos: [0, 0.31, 0], scale: [0.13, 0.05, 0.13] },
    ...arrows,
  ]
}

function book(a) {
  return [
    { geom: 'box', color: a, pos: [0, 0, 0], scale: [0.34, 0.42, 0.09] },
    { geom: 'box', color: PAGE, pos: [0, 0, 0.03], scale: [0.3, 0.38, 0.06] },
    { geom: 'box', color: shade(a, 0.3), pos: [0, 0, 0.06], scale: [0.04, 0.42, 0.02], metal: true },
  ]
}

// Boxing wraps: bulk up a hand with a linen mitt and a couple of darker bands.
function glove(x, hy) {
  return [
    { part: 'glove', geom: 'box', color: LINEN, pos: [x, hy, 0.06], scale: [0.2, 0.2, 0.24] },
    { part: 'glove', geom: 'box', color: shade(LINEN, -0.25), pos: [x, hy + 0.02, 0.06], scale: [0.21, 0.05, 0.25] },
    { part: 'glove', geom: 'box', color: shade(LINEN, -0.25), pos: [x, hy - 0.06, 0.06], scale: [0.21, 0.05, 0.25] },
  ]
}

// ---------------------------------------------------------------------------
// Pure mapping: appearance -> { parts, rigs }. Parts are individual meshes;
// rigs are named mount frames (position + rotation) that a part can reference
// via `rig`. No three.js here, so it stays trivially unit-testable. Coordinates:
// +y up, the figure faces +z, feet rest on the plinth at y=-1.8.
// ---------------------------------------------------------------------------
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
  const rigs = {}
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

  // --- Mount frames the loadouts hang gear from (track race height/girth) ---
  const HAND_R = [0.63 * TW, hy, 0.08]
  const HAND_L = [-0.63 * TW, hy, 0.08]
  const mount = (id, pos, rot) => { rigs[id] = { pos, rot } }
  const put = (id, localParts) => {
    for (const lp of localParts) parts.push({ part: lp.part ?? 'weapon', ...lp, rig: id })
  }
  // A weapon slung diagonally across the back; `side` flips the lean.
  const backRig = (id, side = 1) => mount(id, [0.06 * side, gy(0.5), -0.46], [-0.12, 0.22 * side, 0.5 * side])
  // Presenting a one-handed weapon forward: the length axis tips down and out
  // in front of the figure (spiked head / blade leading), like a raised warhammer.
  const PRESENT = [2.15, 0, 0]

  const LOADOUTS = {
    Barbarian: () => { backRig('wpn'); put('wpn', battleaxe(trim)) },
    // Lute rolled 180° so its strings/soundhole face away from the back.
    Bard:      () => { mount('wpn', [0, gy(0.45), -0.46], [-0.1, Math.PI, 0.42]); put('wpn', lute(trim)) },
    Cleric:    () => {
      mount('wpn', HAND_R, PRESENT); put('wpn', mace(trim))
      // Shield rolled 180° so its boss faces out behind the figure.
      mount('shield', [-0.04, gy(0.34), -0.46], [-0.08, Math.PI, 0.14]); put('shield', shield(trim))
    },
    Druid:     () => { mount('wpn', [0.66 * TW, gy(-0.4), 0.12], [0, 0, -0.05]); put('wpn', quarterstaff(trim)) },
    // Longsword sheathed on the hip, twisted so the guard/pommel read front-to-back.
    Fighter:   () => {
      mount('wpn', [-0.5 * TW, gy(-0.3), -0.02], [3.5, 0.15, 0.1]); put('wpn', sword(trim, { roll: Math.PI / 2 }))
    },
    Monk:      () => { put(null, [...glove(0.63 * TW, hy), ...glove(-0.63 * TW, hy)]) },
    // Greatsword across the back, tip pointing down toward the boots.
    Paladin:   () => { mount('wpn', [0.03, gy(0.62), -0.46], [-0.12, 0.18, Math.PI - 0.28]); put('wpn', greatsword(trim)) },
    Ranger:    () => {
      mount('wpn', HAND_L, [0, 0, 0.04]); put('wpn', bow())
      mount('quiver', [-0.26, gy(0.5), -0.42], [-0.12, 0, -0.34]); put('quiver', quiver())
    },
    Rogue:     () => {
      mount('wpnR', HAND_R, PRESENT); put('wpnR', dagger(trim))
      mount('wpnL', HAND_L, PRESENT); put('wpnL', dagger(trim))
    },
    Sorcerer:  () => { mount('wpn', HAND_R, PRESENT); put('wpn', dagger(trim)) },
    // Scimitar presented forward in hand (like the Cleric's mace), not sheathed.
    Warlock:   () => { mount('wpn', HAND_R, PRESENT); put('wpn', scimitar(trim)) },
    Wizard:    () => {
      mount('wpn', HAND_R, PRESENT); put('wpn', dagger(trim))
      mount('book', [-0.66 * TW, gy(-0.28), 0.24], [0.25, 0.3, 0.1]); put('book', book(trim))
    },
  }

  // Class loadout takes precedence; otherwise fall back to the simple single
  // weapon_prop so the mini still renders before a class is chosen.
  if (appearance.className && LOADOUTS[appearance.className]) {
    LOADOUTS[appearance.className]()
  } else if (appearance.weapon_prop && appearance.weapon_prop !== 'none') {
    const FALLBACK = { sword, axe: battleaxe, mace, staff: quarterstaff, bow: () => bow(), dagger }
    const make = FALLBACK[appearance.weapon_prop] ?? sword
    mount('wpn', HAND_R, [0, 0, -0.05])
    put('wpn', make(trim))
  }

  return { parts, rigs }
}
