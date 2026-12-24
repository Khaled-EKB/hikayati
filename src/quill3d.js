import {
  DirectionalLight, Group, Mesh, NeutralToneMapping, PCFShadowMap, PMREMGenerator, PerspectiveCamera,
  PlaneGeometry, Quaternion, Scene, ShadowMaterial, Vector3, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import modelUrl from './assets/quill.glb?url' // built by tools/make_quill.py

const DISTANCE = 1700 // camera height above the paper; one unit on the paper is one CSS pixel
const QUILL_LENGTH = 13 // in the model's own units
const UP = new Vector3(0, 1, 0)
const RESTING = new Vector3(0.36, 0.88, 0.3).normalize()
const DIPPING = new Vector3(0.2, 0.86, 0.46).normalize()
const WRITING = new Vector3(0.56, 0.62, 0.55).normalize()
const BOTTLE = new Vector3(0, 0.84, 0.54).normalize() // tipped towards you, so you see into its neck
const ease = (x) => x * x * (3 - 2 * x)

/** Seconds from picking the quill up until its tip, wet with ink, reaches the page. */
const DIP_TIME = 1.75

/** A quill and an inkwell on the page. Positions are page pixels, measured from its top left corner. */
export async function createQuill(canvas, { still }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 0.95
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  const studio = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  scene.environment = studio.fromScene(room, 0.04).texture
  room.dispose()
  const camera = new PerspectiveCamera(30, 1, 200, 4000)
  camera.position.z = DISTANCE

  const sun = new DirectionalLight('#fff', 2.1)
  sun.position.set(-520, 760, 1150)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 2.5
  sun.shadow.normalBias = 1.5
  const paper = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({ color: '#191c2b', opacity: 0.16 }))
  paper.receiveShadow = true
  scene.add(sun, sun.target, paper)

  let model
  try {
    model = (await new GLTFLoader().loadAsync(modelUrl)).scene
  } catch (error) {
    renderer.dispose()
    throw error
  }
  model.traverse((part) => { part.castShadow = true })
  const quill = new Group(), wet = model.getObjectByName('wet')
  quill.add(model.getObjectByName('quill'), wet)
  wet.visible = false
  const bottle = new Group()
  bottle.add(model.getObjectByName('inkwell'))
  bottle.quaternion.setFromUnitVectors(UP, BOTTLE)
  scene.add(quill, bottle)

  let width = 1, height = 1, hovered = false, frame = 0, before = performance.now()
  let steps = null, started = 0 // the way through the inkwell to the page
  const home = new Vector3(), at = new Vector3(), lean = RESTING.clone(), page = new Vector3()
  let lift = still ? 24 : 420, spin = 0
  const pointer = { x: 0, y: 0 }
  const toScene = (x, y, z = 0) => new Vector3(x - width / 2, height / 2 - y, z)
  const turn = new Quaternion(), roll = new Quaternion(), wish = new Vector3()

  const follow = () => {
    const t = (performance.now() - started) / 1000
    const next = steps.findIndex((s) => s.t > t)
    if (next < 0) {
      at.copy(page)
      lean.copy(WRITING)
      spin = -0.3
    } else {
      const a = steps[next - 1], b = steps[next], k = ease((t - a.t) / (b.t - a.t))
      at.lerpVectors(a.at, b.at, k)
      lean.lerpVectors(a.lean, b.lean, k).normalize()
      spin = a.spin + (b.spin - a.spin) * k
    }
    if (t > 0.85) wet.visible = true
  }

  const draw = (now) => {
    frame = requestAnimationFrame(draw)
    const dt = Math.min(0.05, (now - before) / 1000), time = still ? 0 : now / 1000
    before = now
    if (steps) follow()
    else {
      const soften = still ? 1 : 1 - Math.exp(-dt * 6)
      lift += ((hovered ? 90 : 30) - lift) * soften
      at.copy(home)
      at.z += lift + Math.sin(time * 1.3) * 5
      wish.copy(RESTING)
      wish.x += pointer.x * 0.16 + Math.sin(time * 0.7) * 0.025
      wish.z += pointer.y * 0.12
      lean.lerp(wish.normalize(), soften).normalize()
      spin += (Math.sin(time * 0.6) * 0.3 + pointer.x * 0.5 - spin) * soften
    }
    quill.position.copy(at)
    quill.quaternion.copy(turn.setFromUnitVectors(UP, lean)).multiply(roll.setFromAxisAngle(UP, spin))
    renderer.render(scene, camera)
  }

  return {
    /** quill and inkwell: { x, y } where the tip and the bottle's base rest; length: the quill's, in pixels. */
    place(w, h, spots) {
      width = w
      height = h
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.fov = (2 * Math.atan(h / 2 / DISTANCE) * 180) / Math.PI
      camera.updateProjectionMatrix()
      paper.scale.set(w * 1.5, h * 1.5, 1)
      const reach = Math.hypot(w, h) / 2 + 100
      Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 100, far: 3200 })
      sun.shadow.camera.updateProjectionMatrix()
      const size = spots.length / QUILL_LENGTH
      quill.scale.setScalar(size)
      home.copy(toScene(spots.quill.x, spots.quill.y))
      bottle.scale.setScalar(size * 1.45)
      bottle.position.copy(toScene(spots.inkwell.x, spots.inkwell.y, size * 2.4))
      bottle.updateMatrixWorld()
      if (!frame) frame = requestAnimationFrame(draw)
    },
    look(x, y) { if (!still) { pointer.x = x; pointer.y = y } },
    hover(on) { hovered = on },
    /** Dips the quill and brings it to x, y. Returns the seconds this takes; after them its tip follows move(). */
    dip(x, y) {
      page.copy(toScene(x, y))
      const inside = (h) => bottle.localToWorld(new Vector3(0, h, 0))
      started = performance.now()
      steps = [
        { t: 0, at: at.clone(), lean: lean.clone(), spin },
        { t: 0.5, at: inside(4.4), lean: DIPPING, spin: 0 },
        { t: 0.8, at: inside(0.75), lean: DIPPING, spin: 0 },
        { t: 0.98, at: inside(0.9), lean: DIPPING, spin: 0.25 },
        { t: 1.3, at: inside(4.2), lean: DIPPING, spin: 0 },
        { t: DIP_TIME, at: page, lean: WRITING, spin: -0.3 },
      ]
      return DIP_TIME
    },
    move(x, y, up = 0) { page.copy(toScene(x, y, up)) },
    dispose() {
      cancelAnimationFrame(frame)
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
      scene.environment.dispose()
      studio.dispose()
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}
