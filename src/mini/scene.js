import * as THREE from 'three'
import { miniSpec } from './spec.js'

// Unit primitives (the spec supplies the per-part scale). Segment counts are
// kept low so flat shading reads as deliberate low-poly facets.
const GEOM = {
  sphere: () => new THREE.SphereGeometry(1, 20, 14),
  box: () => new THREE.BoxGeometry(1, 1, 1),
  cylinder: () => new THREE.CylinderGeometry(1, 1, 1, 14),
  cone: () => new THREE.ConeGeometry(1, 1, 12),
  capsule: () => new THREE.CapsuleGeometry(0.5, 1, 4, 10), // ~1 wide x 2 tall at unit scale
  torus: () => new THREE.TorusGeometry(1, 0.16, 8, 20),
}

export function buildMini(appearance) {
  const group = new THREE.Group()
  const { parts, rigs = {} } = miniSpec(appearance)

  // A rig is a mount group (position + rotation); parts tagged with its id are
  // authored in the rig's local frame so three composes the transforms. This
  // lets weapons be sheathed on a hip or slung across the back at any angle.
  const rigGroups = {}
  for (const [id, t] of Object.entries(rigs)) {
    const g = new THREE.Group()
    g.position.set(...(t.pos ?? [0, 0, 0]))
    if (t.rot) g.rotation.set(...t.rot)
    group.add(g)
    rigGroups[id] = g
  }

  for (const p of parts) {
    const mat = new THREE.MeshStandardMaterial({
      color: p.color,
      flatShading: p.flat !== false,
      roughness: p.metal ? 0.35 : 0.72,
      metalness: p.metal ? 0.8 : 0.05,
    })
    const mesh = new THREE.Mesh(GEOM[p.geom](), mat)
    mesh.scale.set(...p.scale)
    mesh.position.set(...(p.pos ?? [0, 0, 0]))
    if (p.rot) mesh.rotation.set(...p.rot)
    mesh.castShadow = true
    mesh.receiveShadow = true
    ;(p.rig ? rigGroups[p.rig] : group).add(mesh)
  }
  return group
}

export function createScene(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true })
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, container.clientWidth / container.clientHeight, 0.1, 100)
  camera.position.set(0, 0.7, 8.2)
  camera.lookAt(0, 0.25, 0)

  // Three-point studio rig: warm key with soft shadows, cool fill, warm rim,
  // plus a hemisphere bounce so shadowed sides never go fully black.
  scene.add(new THREE.HemisphereLight(0x6b6070, 0x1a140e, 0.55))
  scene.add(new THREE.AmbientLight(0x3a3028, 0.4))

  const key = new THREE.DirectionalLight(0xffd9a8, 2.6)
  key.position.set(4, 7, 5)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.camera.near = 1
  key.shadow.camera.far = 20
  key.shadow.camera.left = -4
  key.shadow.camera.right = 4
  key.shadow.camera.top = 4
  key.shadow.camera.bottom = -4
  key.shadow.bias = -0.0015
  scene.add(key)

  const fill = new THREE.DirectionalLight(0x8fb4ff, 0.7)
  fill.position.set(-5, 2, 3)
  scene.add(fill)

  const rim = new THREE.DirectionalLight(0xffa860, 1.1)
  rim.position.set(-2, 4, -6)
  scene.add(rim)

  // Shadow-catching floor under the plinth for a grounded contact shadow.
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(4, 48),
    new THREE.ShadowMaterial({ opacity: 0.32 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -2.02
  floor.receiveShadow = true
  scene.add(floor)

  let mini = null
  function setMini(appearance) {
    if (mini) {
      scene.remove(mini)
      mini.traverse(o => { o.geometry?.dispose(); o.material?.dispose() })
    }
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
