// SRD core races: ability score increases + walking speed.
export const RACES = {
  'Dragonborn': { increases: { str: 2, cha: 1 }, speed: 30 },
  'Dwarf':      { increases: { con: 2 }, speed: 25 },
  'Elf':        { increases: { dex: 2 }, speed: 30 },
  'Gnome':      { increases: { int: 2 }, speed: 25 },
  'Half-Elf':   { increases: { cha: 2 }, speed: 30 },
  'Half-Orc':   { increases: { str: 2, con: 1 }, speed: 30 },
  'Halfling':   { increases: { dex: 2 }, speed: 25 },
  'Human':      { increases: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 }, speed: 30 },
  'Tiefling':   { increases: { int: 1, cha: 2 }, speed: 30 },
}

// SRD core classes: hit die size, default weapon prop, default accent color.
export const CLASSES = {
  'Barbarian': { hitDie: 12, defaultWeapon: 'axe',    accent: '#8a2f2f' },
  'Bard':      { hitDie: 8,  defaultWeapon: 'dagger', accent: '#8a5aa8' },
  'Cleric':    { hitDie: 8,  defaultWeapon: 'mace',   accent: '#c9b04a' },
  'Druid':     { hitDie: 8,  defaultWeapon: 'staff',  accent: '#4a8a4a' },
  'Fighter':   { hitDie: 10, defaultWeapon: 'sword',  accent: '#7a7a7a' },
  'Monk':      { hitDie: 8,  defaultWeapon: 'staff',  accent: '#4a7a8a' },
  'Paladin':   { hitDie: 10, defaultWeapon: 'sword',  accent: '#c9c04a' },
  'Ranger':    { hitDie: 10, defaultWeapon: 'bow',    accent: '#4a8a5a' },
  'Rogue':     { hitDie: 8,  defaultWeapon: 'dagger', accent: '#3a3a3a' },
  'Sorcerer':  { hitDie: 6,  defaultWeapon: 'staff',  accent: '#a83a3a' },
  'Warlock':   { hitDie: 8,  defaultWeapon: 'dagger', accent: '#5a2f8a' },
  'Wizard':    { hitDie: 6,  defaultWeapon: 'staff',  accent: '#3a5aa8' },
}

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8]
export const POINT_BUY_BUDGET = 27
export const POINT_BUY_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 }
