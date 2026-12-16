/* ==========================================================================
   avatar.js — Niranjan's 3D bust (assets/models/avatar.glb, Three.js r174).
   Model notes (from the Blender export):
   - "Orbit" turns the whole bust around Y. Camera and lights stay outside it.
   - "Head pivot" tilts the head. "Spectacles" is the specs group.
   - Morphs shared across meshes: JawOpen, Smile.L/R, Blink.L/R, Raise.L/R …
   Looks: 0 = Base, 1 = Next-gen (specs), 2 = AI (specs + orbit ring + sparks).
   ========================================================================== */
import * as THREE from 'three'
import { GLTFLoader } from '../vendor/three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from '../vendor/three/addons/libs/meshopt_decoder.module.js'

const MODEL_URL = new URL('../models/avatar.glb', import.meta.url).href
const INDIGO = 0x3b4bf2

// Expressions per look: [JawOpen, Smile.L, Smile.R, Raise.L, Raise.R]
const EXPRESSIONS = [
  [0.01, 0.40, 0.28, 0.17, 0.02], // Base: calm, a little smile
  [0.30, 0.92, 0.86, 0.27, 0.28], // Next-gen: big grin
  [0.08, 0.55, 0.20, 0.94, 0.04], // AI: one brow up, curious
]

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const lerp = (a, b, t) => a + (b - a) * t
const easeOutBack = (t) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }

function sparkGeometry () {
  const s = new THREE.Shape()
  const k = 0.2
  s.moveTo(0, 1); s.quadraticCurveTo(k, k, 1, 0); s.quadraticCurveTo(k, -k, 0, -1)
  s.quadraticCurveTo(-k, -k, -1, 0); s.quadraticCurveTo(-k, k, 0, 1)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 10 })
  g.center()
  return g
}

export async function createAvatar (canvas, { maxDpr = 2 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!canvas.dataset.preserve })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.setClearColor(0x000000, 0)

  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  const gltf = await loader.loadAsync(MODEL_URL)
  const scene = gltf.scene
  const camera = gltf.cameras[0]
  const orbit = scene.getObjectByName('Orbit')
  const head = scene.getObjectByName('Head_pivot') || scene.getObjectByName('Head pivot')
  const specs = scene.getObjectByName('Spectacles')
  const specsY = specs.position.y
  const morphMeshes = []
  scene.traverse((o) => {
    if (o.isLight) o.visible = false
    if (o.morphTargetDictionary) morphMeshes.push(o)
    if (o.isMesh) o.frustumCulled = false
  })

  // Fixed web lighting (the README's recipe): warm key, cool fill, rim
  scene.add(new THREE.HemisphereLight(0xfff7f2, 0xf2d6bd, 1.42))
  for (const [c, p, x, y, z] of [[0xffebd9, 2.15, 4, 4, 5], [0xcadfff, 0.83, -4, 1, 3], [0xedefff, 2.2, -2, 3, -4]]) {
    const l = new THREE.DirectionalLight(c, p); l.position.set(x, y, z); scene.add(l)
  }

  // AI props: a thin orbit ring with three sparks riding on it
  const ai = new THREE.Group()
  ai.position.set(0, 3.72, 0)
  ai.rotation.set(1.3, 0, 0.22)
  const ringMat = new THREE.MeshStandardMaterial({ color: INDIGO, emissive: INDIGO, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.1 })
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.02, 12, 160), ringMat)
  ai.add(ring)
  const sparkGeo = sparkGeometry()
  const sparkMat = new THREE.MeshStandardMaterial({ color: INDIGO, emissive: INDIGO, emissiveIntensity: 0.7, roughness: 0.3 })
  const sparks = [0, 2.2, 4.1].map((a, i) => {
    const m = new THREE.Mesh(sparkGeo, sparkMat)
    const s = [0.3, 0.2, 0.24][i]
    m.userData = { a, s }
    m.scale.setScalar(s)
    ai.add(m)
    return m
  })
  scene.add(ai)

  // ---- state ---------------------------------------------------------------
  let look = 0               // continuous 0..2
  let yaw = 0                // scroll-driven turn (radians)
  let userYaw = 0            // drag offset, springs back
  let userYawVel = 0
  let dragging = false
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
  let blink = 0
  let nextBlink = performance.now() + 1800
  let blinkStart = -1

  function setMorph (name, value) {
    for (const m of morphMeshes) {
      const i = m.morphTargetDictionary[name]
      if (i !== undefined) m.morphTargetInfluences[i] = value
    }
  }

  function applyExpression (t) {
    const i = Math.min(1, Math.floor(t))
    const f = t - i
    const a = EXPRESSIONS[i]; const b = EXPRESSIONS[Math.min(2, i + 1)]
    const v = a.map((x, k) => lerp(x, b[k], f))
    setMorph('JawOpen', v[0]); setMorph('Smile.L', v[1]); setMorph('Smile.R', v[2])
    setMorph('Raise.L', v[3]); setMorph('Raise.R', v[4])
  }

  function size () {
    const r = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
    const px = Math.max(2, Math.round(Math.min(r.width, 1100) * dpr))
    if (canvas.width !== px) renderer.setSize(px, px, false)
  }

  function frame (now) {
    // blink every 2.5–5s
    if (now > nextBlink && blinkStart < 0) blinkStart = now
    if (blinkStart >= 0) {
      const t = (now - blinkStart) / 170
      blink = t < 0.5 ? t * 2 : Math.max(0, 2 - t * 2)
      if (t >= 1) { blinkStart = -1; blink = 0; nextBlink = now + 2500 + Math.random() * 2500 }
    }
    setMorph('Blink.L', blink); setMorph('Blink.R', blink)
    applyExpression(look)

    // specs drop in between Base and Next-gen
    const sp = clamp01((look - 0.45) / 0.45)
    specs.visible = sp > 0.002
    const se = easeOutBack(sp)
    specs.scale.setScalar(Math.max(0.001, se))
    specs.position.y = specsY + (1 - sp) * 0.9

    // AI props grow in between Next-gen and AI
    const ap = clamp01((look - 1.45) / 0.45)
    ai.visible = ap > 0.002
    ai.scale.setScalar(Math.max(0.001, easeOutBack(ap)))
    ring.rotation.z = now * 0.00025
    for (const s of sparks) {
      const a = s.userData.a + now * 0.00045
      s.position.set(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0)
      s.quaternion.copy(camera.quaternion)
      s.rotateZ(now * 0.0012 + s.userData.a)
    }

    // drag spring
    if (!dragging) {
      userYawVel += (-userYaw) * 0.06
      userYawVel *= 0.78
      userYaw += userYawVel
    }

    // head follows the cursor a little
    pointer.sx += (pointer.x - pointer.sx) * 0.08
    pointer.sy += (pointer.y - pointer.sy) * 0.08
    head.rotation.y = pointer.sx * 0.22
    head.rotation.x = pointer.sy * 0.12
    orbit.rotation.y = yaw + userYaw
    orbit.position.y = Math.sin(now * 0.0012) * 0.015

    renderer.render(scene, camera)
  }

  size()
  return {
    renderer,
    size,
    frame,
    setLook (v) { look = Math.min(2, Math.max(0, v)) },
    setYaw (v) { yaw = v },
    setPointer (x, y) { pointer.x = x; pointer.y = y },
    dragStart () { dragging = true; userYawVel = 0 },
    dragBy (d) { userYaw += d },
    dragEnd () { dragging = false },
    renderNow () { frame(performance.now()) },
  }
}
