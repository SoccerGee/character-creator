import { STEPS, createWizardState, buildCertificateFromState } from './wizard.js'
import { createScene } from './mini/scene.js'
import { composeToken } from './mini/token.js'
import { RACES, CLASSES, STANDARD_ARRAY } from './data/srd.js'
import { pointBuyRemaining } from './abilities.js'
import { ABILITIES, assignArrayValue, pointBuyStep, pointBuyCanIncrease, pointBuyCanDecrease } from './ability-assign.js'

function initAbilities(method) {
  if (method === 'point_buy') return { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 }
  const [a, b, c, d, e, f] = STANDARD_ARRAY
  return { str: a, dex: b, con: c, int: d, wis: e, cha: f }
}

const app = document.getElementById('app')
app.innerHTML = `
  <div id="stepper"></div>
  <div id="layout">
    <div id="panel"></div>
    <div id="stage"><div id="viewport"></div><div id="miniLabel"></div></div>
  </div>
`
const state = createWizardState()
const scene = createScene(document.getElementById('viewport'))

// A sensible default appearance so the mini renders from step 1.
state.appearance = {
  race: 'Human', build: 'average', pose: 'idle', seed: 1,
  class_accent: '#7a7a7a',
  palette: { skin: '#c9a06a', hair: '#3a2a1a', cloth: '#3a3a4a', accent: '#caa14a' },
  weapon_prop: 'none',
}
scene.setMini(state.appearance)

const LOADOUT_TEXT = {
  Barbarian: 'Battleaxe slung across the back',
  Bard: 'Lute slung across the back',
  Cleric: 'Mace in hand, shield on the back',
  Druid: 'Quarterstaff, as tall as the wielder',
  Fighter: 'Longsword sheathed at the hip',
  Monk: 'Wrapped fists',
  Paladin: 'Greatsword strapped to the back',
  Ranger: 'Bow in hand, quiver on the back',
  Rogue: 'A dagger in each hand',
  Sorcerer: 'A single dagger in hand',
  Warlock: 'Scimitar sheathed at the hip',
  Wizard: 'Spellbook and dagger in hand',
}

function refreshMini() {
  if (state.race) state.appearance.race = state.race
  if (state.className) {
    state.appearance.className = state.className
    state.appearance.class_accent = CLASSES[state.className].accent
    if (state.appearance.weapon_prop === 'none') {
      state.appearance.weapon_prop = CLASSES[state.className].defaultWeapon
    }
  }
  scene.setMini(state.appearance)
}

function renderStepper() {
  document.getElementById('stepper').innerHTML = STEPS
    .map((s, i) => `<span class="${i === state.index() ? 'on' : ''}">${s}</span>`)
    .join(' ▸ ')
}

function panel() { return document.getElementById('panel') }

function renderStep() {
  renderStepper()
  const step = state.current()
  const p = panel()
  if (step === 'race') {
    p.innerHTML = `<h2>Race</h2>` + Object.keys(RACES).map(r =>
      `<button data-race="${r}" class="${state.race === r ? 'on' : ''}">${r}</button>`).join('')
    p.querySelectorAll('[data-race]').forEach(b => b.onclick = () => {
      state.race = b.dataset.race; refreshMini(); renderStep()
    })
  } else if (step === 'class') {
    p.innerHTML = `<h2>Class</h2>` + Object.keys(CLASSES).map(c =>
      `<button data-class="${c}" class="${state.className === c ? 'on' : ''}">${c}</button>`).join('')
    p.querySelectorAll('[data-class]').forEach(b => b.onclick = () => {
      state.className = b.dataset.class; refreshMini(); renderStep()
    })
  } else if (step === 'abilities') {
    if (!state.abilityMethod) state.abilityMethod = 'standard_array'
    if (!state.baseAbilities) state.baseAbilities = initAbilities(state.abilityMethod)
    const method = state.abilityMethod
    const methods = `
      <div class="methods">
        <button data-method="standard_array" class="${method === 'standard_array' ? 'on' : ''}">Standard Array</button>
        <button data-method="point_buy" class="${method === 'point_buy' ? 'on' : ''}">Point-Buy</button>
      </div>`
    let body
    if (method === 'standard_array') {
      body = ABILITIES.map(a => {
        const opts = STANDARD_ARRAY.map(v =>
          `<option value="${v}" ${state.baseAbilities[a] === v ? 'selected' : ''}>${v}</option>`).join('')
        return `<label class="ab">${a.toUpperCase()} <select data-ab="${a}">${opts}</select></label>`
      }).join('') + `<p class="hint">Assign the array; picking a value swaps it with whichever ability holds it.</p>`
    } else {
      body = ABILITIES.map(a => `<label class="ab">${a.toUpperCase()}
          <button data-dec="${a}" ${pointBuyCanDecrease(state.baseAbilities, a) ? '' : 'disabled'}>−</button>
          <span class="score">${state.baseAbilities[a]}</span>
          <button data-inc="${a}" ${pointBuyCanIncrease(state.baseAbilities, a) ? '' : 'disabled'}>+</button></label>`).join('') +
        `<p class="hint">Points remaining: <b>${pointBuyRemaining(state.baseAbilities)}</b> / 27 · each score 8–15</p>`
    }
    p.innerHTML = `<h2>Abilities</h2>${methods}${body}`
    p.querySelectorAll('[data-method]').forEach(b => b.onclick = () => {
      state.abilityMethod = b.dataset.method
      state.baseAbilities = initAbilities(state.abilityMethod)
      renderStep()
    })
    if (method === 'standard_array') {
      p.querySelectorAll('[data-ab]').forEach(sel => sel.onchange = () => {
        state.baseAbilities = assignArrayValue(state.baseAbilities, sel.dataset.ab, Number(sel.value))
        renderStep()
      })
    } else {
      p.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => {
        state.baseAbilities = pointBuyStep(state.baseAbilities, b.dataset.inc, 1)
        renderStep()
      })
      p.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => {
        state.baseAbilities = pointBuyStep(state.baseAbilities, b.dataset.dec, -1)
        renderStep()
      })
    }
  } else if (step === 'identity') {
    const sp = state.seedPack ?? {}
    p.innerHTML = `<h2>Identity</h2>
      <input id="f-name" placeholder="Name" value="${sp.name ?? ''}">
      <input id="f-gender" placeholder="Gender" value="${sp.gender ?? ''}">
      <input id="f-concept" placeholder="Concept (one line)" value="${sp.concept ?? ''}">
      <textarea id="f-backstory" placeholder="Backstory">${sp.backstory ?? ''}</textarea>
      <textarea id="f-ideals" placeholder="Ideals">${sp.ideals ?? ''}</textarea>
      <textarea id="f-bonds" placeholder="Bonds">${sp.bonds ?? ''}</textarea>
      <textarea id="f-flaws" placeholder="Flaws">${sp.flaws ?? ''}</textarea>
      <input id="f-vstyle" placeholder="Voice style" value="${sp.voice?.style ?? ''}">
      <input id="f-vsample" placeholder="Voice sample line" value="${sp.voice?.sample ?? ''}">`
    const read = () => {
      state.seedPack = {
        name: p.querySelector('#f-name').value.trim(),
        gender: p.querySelector('#f-gender').value,
        concept: p.querySelector('#f-concept').value,
        backstory: p.querySelector('#f-backstory').value,
        ideals: p.querySelector('#f-ideals').value,
        bonds: p.querySelector('#f-bonds').value,
        flaws: p.querySelector('#f-flaws').value,
        voice: { style: p.querySelector('#f-vstyle').value, sample: p.querySelector('#f-vsample').value },
      }
    }
    p.querySelectorAll('input,textarea').forEach(el => el.oninput = read)
  } else if (step === 'look') {
    const ap = state.appearance
    p.innerHTML = `<h2>Look</h2>
      <label>Build
        <select id="f-build">${['slim', 'average', 'broad'].map(b =>
          `<option ${ap.build === b ? 'selected' : ''}>${b}</option>`).join('')}</select></label>
      <p class="hint">Starting gear: ${LOADOUT_TEXT[state.className] ?? '—'}</p>
      <label>Skin <input type="color" id="f-skin" value="${ap.palette.skin}"></label>
      <label>Hair <input type="color" id="f-hair" value="${ap.palette.hair}"></label>
      <label>Cloth <input type="color" id="f-cloth" value="${ap.palette.cloth}"></label>
      <label>Accent <input type="color" id="f-accent" value="${ap.palette.accent}"></label>
      <label>Pose
        <select id="f-pose">${['idle', 'heroic'].map(o =>
          `<option ${ap.pose === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`
    const bind = (id, fn) => p.querySelector(id).oninput = e => { fn(e.target.value); scene.setMini(state.appearance) }
    bind('#f-build', v => ap.build = v)
    bind('#f-skin', v => ap.palette.skin = v)
    bind('#f-hair', v => ap.palette.hair = v)
    bind('#f-cloth', v => ap.palette.cloth = v)
    bind('#f-accent', v => ap.palette.accent = v)
    bind('#f-pose', v => ap.pose = v)
  } else if (step === 'reveal') {
    let cert
    try { cert = buildCertificateFromState(state) }
    catch (e) { p.innerHTML = `<h2>Not ready</h2><p class="hint">${e.message}</p>`; renderNav(); return }
    const token = composeToken(scene.renderer.domElement, 256)
    p.innerHTML = `<h2>${cert.sheet.name} — ${cert.sheet.race} ${cert.sheet.class}</h2>
      <img id="token" src="${token}" width="160" height="160" alt="token">
      <p class="hint">HP ${cert.sheet.max_hp} · AC ${cert.sheet.ac}</p>
      <button id="dl-json">Download birth certificate</button>
      <button id="dl-png">Download token</button>`
    p.querySelector('#dl-json').onclick = () =>
      download(`${cert.sheet.name}.json`, 'data:application/json,' + encodeURIComponent(JSON.stringify(cert, null, 2)))
    p.querySelector('#dl-png').onclick = () => download(`${cert.sheet.name}-token.png`, token)
  }
  renderNav()
}

function renderNav() {
  let nav = document.getElementById('nav')
  if (!nav) { nav = document.createElement('div'); nav.id = 'nav'; panel().appendChild(nav) }
  nav.innerHTML = `<button id="back">Back</button><button id="next">Next</button>`
  nav.querySelector('#back').onclick = () => { state.back(); renderStep() }
  nav.querySelector('#next').onclick = () => { state.next(); renderStep() }
}

function download(filename, dataUrl) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}

renderStep()
