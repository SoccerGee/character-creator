import * as THREE from 'three'
import { miniSpec } from './spec.js'

const GEOM = {
  sphere: () => new THREE.SphereGeometry(1, 24, 16),
  box: () => new THREE.BoxGeometry(1, 1, 1),
  cylinder: () => new THREE.CylinderGeometry(1, 1, 1, 16),
}

// Vertical stack offsets per part so primitives assemble into a figure.
const OFFSET = {
  head: [0, 1.45, 0], body: [0, 0.6, 0], legs: [0, -0.4, 0],
  accent: [0, 0.75, 0], weapon: [0.75, 0.6, 0],
}

export function buildMini(appearance) {
  const group = new THREE.Group()
  for (const p of miniSpec(appearance).parts) {
    const mesh = new THREE.Mesh(
      GEOM[p.geom](),
      new THREE.MeshStandardMaterial({ color: p.color, flatShading: true }),
    )
    mesh.scale.set(...p.scale)
    mesh.position.set(...(OFFSET[p.part] ?? [0, 0, 0]))
    group.add(mesh)
  }
  return group
}

export function createScene(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true })
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 100)
  camera.position.set(0, 1.2, 6)
  camera.lookAt(0, 0.8, 0)

  scene.add(new THREE.AmbientLight(0x554433, 1.2))
  const key = new THREE.PointLight(0xffa860, 30, 40)
  key.position.set(3, 5, 4)
  scene.add(key)

  let mini = null
  function setMini(appearance) {
    if (mini) scene.remove(mini)
    mini = buildMini(appearance)
    scene.add(mini)
  }
  function tick() {
    if (mini) mini.rotation.y += 0.008
    renderer.render(scene, camera)
    requestAnimationFrame(tick)
  }
  tick()
  return { renderer, scene, camera, setMini }
}
