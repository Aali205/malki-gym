// The 3D building. Above ground: the steel pyramid. Below it: a shaft with one platform
// per discipline. The page's scroll timeline only moves `state`; this file turns it into a picture.
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { edges, CORNERS, B } from './pyramid.js'

export const LEVEL_Y = (i) => -(8 + i * 8.5)
const HALF = 7.5, BACK = -7.5, DEPTH = 8 + 5 * 8.5
const V = (x, y, z) => new T.Vector3(x, y, z)

export function levelPose(i, w, h) {
  const a = w / h, tall = a < 0.85, fov = 36, t = Math.tan((fov * Math.PI) / 360), y = LEVEL_Y(i)
  const d = tall ? Math.min(13.5, 3.9 / (2 * t * a)) : 8.4, side = i % 2 ? 1 : -1
  return {
    px: (tall ? 0.5 : 1.3) * side * 0.6, py: y + 2, pz: -2 + d,
    tx: tall ? 0 : t * d * a * 0.35, ty: tall ? y - d * t * 0.24 : y + 1.25, tz: -2, fov,
  }
}

export async function createWorld(canvas) {
  const low = matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency ?? 8) <= 4
  const r = new T.WebGLRenderer({ canvas, antialias: false, stencil: true, powerPreference: 'high-performance' })
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.92
  const scene = new T.Scene(); scene.background = new T.Color(0x0a0e15); scene.fog = new T.Fog(0x0a0e15, 12, 34)
  const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose()
  const cam = new T.PerspectiveCamera(32, 1, 0.1, 90)

  // ── materials ──
  const std = (color, metalness, roughness, env, x = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, envMapIntensity: env, side: T.DoubleSide, ...x })
  const steel = std(0x8996a6, 0.92, 0.34, 0.42, { side: T.FrontSide }), dark = std(0x1a2029, 0.35, 0.5, 0.65), rubber = std(0x10141b, 0.1, 0.62, 0.8)
  const chrome = std(0xd4dde6, 1, 0.2, 0.72), wall = std(0x080c15, 0.2, 0.85, 0.15)
  const ball = new T.MeshPhysicalMaterial({ color: 0x7fb9d3, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.6 })
  const glow = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })
  const neon = glow(0x1f55ff, 2.6), neonS = glow(0x8ecdf0, 1.5), neonBase = neon.clone()
  // a mirrored copy of each material that is only drawn where a floor has marked the stencil
  const mirrored = new Map()
  const mirrorMat = (m, ref) => {
    const k = m.uuid + ref
    if (!mirrored.has(k)) { const c = m.clone(); c.stencilWrite = true; c.stencilRef = ref; c.stencilFunc = T.EqualStencilFunc; mirrored.set(k, c); if (m === neonBase) mirrored.set('base', c) }
    return mirrored.get(k)
  }
  const maskMat = (ref) => new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: ref, stencilZPass: T.ReplaceStencilOp })
  const floorMat = new T.MeshStandardMaterial({ color: 0x0c1119, roughness: 0.55, metalness: 0.2, transparent: true, opacity: 0.86, envMapIntensity: 0.2 })
  function mirrorOf(obj, ref, y = 0) {
    const m = obj.clone(true); m.traverse((o) => { if (o.isMesh) { o.material = mirrorMat(o.material, ref); o.renderOrder = 2 } })
    const g = new T.Group(); g.add(m); g.scale.y = -1; g.position.y = y * 2; return { g, m }
  }

  // ── builders ──
  const UP = V(0, 1, 0)
  const place = (o, a, b, rad) => { const d = b.clone().sub(a); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.clone().normalize()); o.scale.set(rad, d.length(), rad); return o }
  const cyl = new T.CylinderGeometry(1, 1, 1, 10), thin = new T.CylinderGeometry(1, 1, 1, 6)
  const rod = (a, b, rad, mat) => place(new T.Mesh(cyl, mat), a, b, rad)
  function rods(list, mat, geo = cyl) {
    const im = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D()
    list.forEach(([a, b, rad], i) => { place(o, a, b, rad); o.updateMatrix(); im.setMatrixAt(i, o.matrix) })
    im.computeBoundingSphere(); return im
  }
  const lathe = (pts, mat, seg = 64) => new T.Mesh(new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), seg), mat)
  const ring = (R, t, mat, flat = true) => { const m = new T.Mesh(new T.TorusGeometry(R, t, 10, 84), mat); if (flat) m.rotation.x = Math.PI / 2; return m }

  function pyramid() {
    const g = new T.Group(), v = (p) => V(...p)
    g.add(rods(edges().map((e) => [v(e.a), v(e.b), e.kind === 'edge' ? 0.075 : e.kind === 'base' ? 0.06 : 0.03]), steel))
    CORNERS.forEach((p, i) => { const q = CORNERS[(i + 1) % 4]; g.add(rod(V(p[0], -0.09, p[2]), V(q[0], -0.09, q[2]), 0.035, neonBase)) })
    return g
  }
  function head(R, w) {
    const b = 0.09, g = new T.Group()
    g.add(lathe([[0, -w / 2], [R - b * 2, -w / 2], [R - b * 0.6, -w / 2 + 0.03], [R, -w / 2 + b], [R, w / 2 - b], [R - b * 0.6, w / 2 - 0.03], [R - b * 2, w / 2], [0, w / 2]], rubber))
    for (const s of [-1, 1]) { const t = ring(R * 0.62, 0.022, neonS); t.position.y = s * (w / 2 + 0.002); const c = new T.Mesh(new T.CylinderGeometry(R * 0.3, R * 0.3, 0.02, 40), chrome); c.position.y = s * (w / 2 + 0.008); g.add(t, c) }
    return g
  }
  function dumbbell() {
    const g = new T.Group(); g.add(lathe([[0, -0.7], [0.1, -0.7], [0.1, -0.5], [0.125, -0.2], [0.135, 0], [0.125, 0.2], [0.1, 0.5], [0.1, 0.7], [0, 0.7]], chrome))
    const kn = new T.InstancedMesh(new T.TorusGeometry(0.127, 0.006, 5, 30).rotateX(Math.PI / 2), steel, 37), m = new T.Matrix4()
    for (let i = 0; i < 37; i++) kn.setMatrixAt(i, m.makeTranslation(0, (i - 18) * 0.02, 0)); g.add(kn)
    for (const s of [-1, 1]) { const a = head(0.56, 0.34), b = head(0.46, 0.2); a.position.y = s * 0.72; b.position.y = s; g.add(a, b) }
    g.rotation.z = Math.PI / 2; const o = new T.Group(); o.add(g); return o
  }
  function plate(R, w, accent) {
    const g = new T.Group()
    g.add(lathe([[0.13, -w / 2], [R * 0.42, -w / 2], [R * 0.46, -w / 4], [R * 0.8, -w / 4], [R * 0.85, -w / 2], [R - 0.04, -w / 2], [R, -w / 2 + 0.04], [R, w / 2 - 0.04], [R - 0.04, w / 2], [R * 0.85, w / 2], [R * 0.8, w / 4], [R * 0.46, w / 4], [R * 0.42, w / 2], [0.13, w / 2]], rubber))
    const t = ring(R * 0.9, 0.02, accent); t.position.y = w / 2 + 0.004; const h = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, w + 0.05, 32), chrome); g.add(t, h); return g
  }
  function barbell() {
    const g = new T.Group(); g.add(new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 6.4, 20), chrome))
    for (const s of [-1, 1]) {
      [[1, 0.22, 1.9], [1, 0.22, 2.15], [0.74, 0.18, 2.38], [0.5, 0.14, 2.56]].forEach(([R, w, y], i) => { const p = plate(R, w, i % 2 ? neonS : neon); p.position.y = s * y; if (s < 0) p.rotation.x = Math.PI; g.add(p) })
      const c = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.16, 28), chrome); c.position.y = s * 2.74; g.add(c)
    }
    g.rotation.z = Math.PI / 2; const o = new T.Group(); o.add(g); return o
  }
  function kettlebell(s, acc) {
    const g = new T.Group(); g.add(lathe([[0, 0], [0.42, 0], [0.5, 0.03], [0.66, 0.16], [0.76, 0.36], [0.8, 0.56], [0.78, 0.76], [0.7, 0.96], [0.56, 1.12], [0.36, 1.23], [0, 1.27]], rubber))
    const c = new T.CatmullRomCurve3([[-0.36, 1.05], [-0.5, 1.4], [-0.42, 1.74], [-0.2, 1.86], [0.2, 1.86], [0.42, 1.74], [0.5, 1.4], [0.36, 1.05]].map(([x, y]) => V(x, y, 0)))
    g.add(new T.Mesh(new T.TubeGeometry(c, 70, 0.115, 16), chrome)); const t = ring(0.805, 0.022, acc); t.position.y = 0.56; g.add(t); g.scale.setScalar(s); return g
  }

  // Each station: { g: what stands on the platform, tick(time, p, kick) } where p is scroll progress through the level
  const stations = [
    function cycle() {
      const g = new T.Group(), rotor = new T.Group(); rotor.name = 'rotor'
      rotor.add(ring(1.3, 0.1, rubber, false), ring(1.17, 0.035, neon, false))
      const d = lathe([[0.25, -0.05], [0.95, -0.07], [1.06, -0.11], [1.14, -0.11], [1.14, 0.11], [1.06, 0.11], [0.95, 0.07], [0.25, 0.05]], chrome, 100); d.rotation.x = Math.PI / 2; rotor.add(d)
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3, s = new T.Mesh(new RoundedBoxGeometry(0.6, 0.15, 0.2, 3, 0.05), dark); s.position.set(Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0); s.rotation.z = a; rotor.add(s) }
      const hub = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.34, 40), dark); hub.rotation.x = Math.PI / 2; rotor.add(hub)
      const hr = ring(0.2, 0.016, neonS, false); hr.position.z = 0.175; rotor.add(hr)
      const cr = new T.Mesh(new RoundedBoxGeometry(0.9, 0.13, 0.07, 3, 0.03), chrome); cr.position.set(0.33, -0.26, 0.3); cr.rotation.z = -0.65; rotor.add(cr)
      const pd = new T.Mesh(new RoundedBoxGeometry(0.42, 0.12, 0.34, 3, 0.04), dark); pd.position.set(0.7, -0.55, 0.5); rotor.add(pd)
      g.add(rotor, rod(V(0, 0, -0.2), V(-1.2, 1.75, -0.2), 0.1, steel), rod(V(0, 0, -0.2), V(1.5, 1.2, -0.2), 0.1, steel))
      const saddle = new T.Mesh(new RoundedBoxGeometry(0.85, 0.14, 0.36, 4, 0.07), rubber); saddle.position.set(-1.25, 1.84, -0.2); saddle.rotation.z = 0.08; g.add(saddle)
      g.add(rod(V(1.5, 1.2, -0.55), V(1.5, 1.2, 0.15), 0.07, rubber), rod(V(-1.5, -1.42, -0.2), V(0, 0, -0.2), 0.08, steel), rod(V(1.5, -1.42, -0.2), V(0, 0, -0.2), 0.08, steel))
      g.position.y = 1.42; g.rotation.y = -0.5
      return { g, tick: (o, t, p, kick, dt) => { const w = o.getObjectByName('rotor'); w.userData.a = (w.userData.a ?? 0) - dt * (1.2 + kick * 14); w.rotation.z = w.userData.a } }
    },
    function strength() {
      const g = barbell(); g.rotation.y = 0.62; g.scale.setScalar(0.82)
      return { g, tick: (o, t, p, kick) => { const rep = Math.sin(Math.min(1, Math.max(0, p)) * Math.PI); o.position.y = 0.82 + rep * 1.15 + kick * 0.35; o.children[0].rotation.y = p * 1.6 + kick } }
    },
    function pilates() {
      const g = new T.Group(), b = new T.Group(); b.name = 'ball'
      b.add(new T.Mesh(new T.SphereGeometry(1.05, 64, 48), ball))
      for (let i = -3; i <= 3; i++) { const y = i * 0.16, t = ring(Math.sqrt(1.05 ** 2 - y * y), 0.012, ball); t.position.y = y; b.add(t) }
      const rg = ring(0.72, 0.05, chrome, false); rg.position.set(1.2, 0.77, 0.1); rg.rotation.y = -0.5
      const mat = new T.Group(); for (let i = 0; i < 7; i++) mat.add(new T.Mesh(new T.CylinderGeometry(0.34 - i * 0.045, 0.34 - i * 0.045, 2.2, 48, 1, true), i % 2 ? neonS : dark)); mat.add(new T.Mesh(new T.CylinderGeometry(0.33, 0.33, 2.16, 48), dark))
      mat.rotation.set(0, 0.35, Math.PI / 2); mat.position.set(0.7, 0.34, 1.15); g.add(b, rg, mat)
      return { g, tick: (o, t, p, kick) => { const m = o.getObjectByName('ball'), roll = (p - 0.5) * 0.9; m.position.set(-0.75 + roll, 1.05 + Math.abs(Math.sin(t * 5)) * kick * 1.3, 0); m.rotation.z = -roll / 1.05; const s = 1 + Math.sin(t * 1.1) * 0.012; m.scale.setScalar(s) } }
    },
    function combat() {
      const g = new T.Group(), s = new T.Group(); s.name = 'swing'; s.position.y = 6.2
      const b = new T.Group(); b.position.y = -4.35; s.add(b)
      b.add(lathe([[0, -1.5], [0.5, -1.5], [0.6, -1.42], [0.63, -1.3], [0.63, 1.3], [0.6, 1.42], [0.5, 1.5], [0, 1.5]], rubber))
      for (const y of [-1.05, 1.05]) b.add(lathe([[0.64, y - 0.1], [0.645, y - 0.1], [0.645, y + 0.1], [0.64, y + 0.1]], steel))
      for (const y of [-0.12, 0.12]) { const t = ring(0.64, 0.02, y < 0 ? neon : neonS); t.position.y = y; b.add(t) }
      for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.5; b.add(rod(V(Math.cos(a) * 0.5, 1.48, Math.sin(a) * 0.5), V(0, 2.5, 0), 0.022, chrome)) }
      b.add(rod(V(0, 2.5, 0), V(0, 4.35, 0), 0.03, chrome)); g.add(s)
      return { g, tick: (o, t, p, kick) => { const w = o.getObjectByName('swing'); w.rotation.z = Math.sin(t * 2.6) * (0.02 + kick * 0.2); w.rotation.x = Math.cos(t * 2.1) * (0.01 + kick * 0.08); w.rotation.y = p * 1.2 } }
    },
    function cross() {
      const g = new T.Group(), a = kettlebell(1, neon), b = kettlebell(0.74, neonS); a.position.x = -0.75; b.position.set(1, 0, 0.6); a.name = 'a'; b.name = 'b'; g.add(a, b)
      return { g, tick: (o, t, p, kick) => { const x = o.getObjectByName('a'), y = o.getObjectByName('b'); x.rotation.y = 0.4 + p * 1.2; y.rotation.y = -0.5 - p * 1.5; x.position.y = Math.max(0, Math.sin(p * Math.PI * 2)) * 0.55 + kick * 0.6; y.position.y = Math.max(0, -Math.sin(p * Math.PI * 2)) * 0.55 } }
    },
  ]

  // ── above ground ──
  const top = new T.Group(); scene.add(top)
  const pyr = pyramid(); top.add(pyr)
  const d1 = dumbbell(); d1.position.set(-1.15, 0.56, 6.2); d1.rotation.y = 0.55
  const k1 = kettlebell(0.62, neon); k1.position.set(1.2, 0, 5.3); k1.rotation.y = -0.5
  const k2 = kettlebell(0.46, neonS); k2.position.set(2.25, 0, 5.95); k2.rotation.y = 0.4
  const props = new T.Group(); props.add(d1, k1, k2); top.add(props)
  top.add(mirrorOf(pyr, 1).g, mirrorOf(props, 1).g)
  const hole = B + 0.12
  const shape = new T.Shape([[-60, -60], [60, -60], [60, 60], [-60, 60]].map((p) => new T.Vector2(...p)))
  shape.holes.push(new T.Path([[-hole, -hole], [-hole, hole], [hole, hole], [hole, -hole]].map((p) => new T.Vector2(...p))))
  const groundGeo = new T.ShapeGeometry(shape).rotateX(-Math.PI / 2), doorGeo = new T.PlaneGeometry(hole, hole * 2).rotateX(-Math.PI / 2)
  const floor = (geo, ref, mat = floorMat) => { const g = new T.Group(), m = new T.Mesh(geo, maskMat(ref)), f = new T.Mesh(geo, mat); m.renderOrder = 1; f.renderOrder = 3; g.add(m, f); return g }
  const ground = floor(groundGeo, 1); ground.position.y = 0.002
  const doorMat = floorMat.clone(), doors = [-1, 1].map((s) => { const d = floor(doorGeo, 1, doorMat); d.position.set((s * hole) / 2, 0.001, 0); d.userData.s = s; return d })
  top.add(ground, ...doors)
  // The floor is see-through so its reflections show. An invisible plug just under it writes depth
  // after the reflections (renderOrder 2.5), and everything below ground draws after the plug (see
  // UNDER below), so from above the floors under ground only show through the open doors, never
  // through the floor itself. Seen from below the plug is back-facing, so it hides nothing there.
  const plugMat = new T.MeshBasicMaterial({ colorWrite: false })
  const plug = (geo) => { const m = new T.Mesh(geo, plugMat); m.position.y = -0.012; m.renderOrder = 2.5; return m }
  ground.add(plug(groundGeo)); doors.forEach((d) => d.add(plug(doorGeo)))
  const lip = new T.Group(); for (let i = 0; i < 4; i++) { const a = CORNERS[i], b = CORNERS[(i + 1) % 4]; lip.add(rod(V(a[0], -0.4, a[2]), V(b[0], -0.4, b[2]), 0.03, neonS)) } scene.add(lip)

  // ── the shaft ──
  const shaft = new T.Group(); scene.add(shaft)
  const sideGeo = new T.PlaneGeometry(HALF * 2 + 6, DEPTH + 8)
  ;[[0, BACK, 0], [-HALF, 0.5, Math.PI / 2], [HALF, 0.5, -Math.PI / 2]].forEach(([x, z, ry]) => { const m = new T.Mesh(sideGeo, wall); m.position.set(x, -DEPTH / 2 - 3.2, z); m.rotation.y = ry; shaft.add(m) })
  const lat = [], gap = 2.3, y1 = -0.6, y0 = -DEPTH - 3
  for (const [face, off] of [['back', BACK + 0.14], ['l', -HALF + 0.14], ['r', HALF - 0.14]]) {
    const lo = -HALF, hi = face === 'back' ? HALF : 8
    for (const s of [1, -1]) for (let c = -60; c < 80; c += gap) { // y = s·1.25·u + c', clipped to the wall
      const line = (u) => s * 1.25 * u - c, us = [lo, hi, (y0 + c) / (s * 1.25), (y1 + c) / (s * 1.25)].sort((a, b) => a - b), [, ua, ub] = us
      if (ub - ua < 0.4 || line((ua + ub) / 2) > y1 || line((ua + ub) / 2) < y0 || (ua + ub) / 2 < lo || (ua + ub) / 2 > hi) continue
      const p = (u) => (face === 'back' ? V(u, line(u), off) : V(off, line(u), u)); lat.push([p(ua), p(ub), 0.028])
    }
  }
  shaft.add(rods(lat, steel, thin))
  const posts = []; for (const x of [-HALF + 0.2, HALF - 0.2]) posts.push([V(x, 0, BACK + 0.2), V(x, y0, BACK + 0.2), 0.13])
  shaft.add(rods(posts, steel))

  const discGeo = new T.CircleGeometry(2.75, 72).rotateX(-Math.PI / 2)
  const underGeo = new T.CircleGeometry(2.5, 72).rotateX(Math.PI / 2), darkF = dark.clone(); darkF.side = T.FrontSide
  const levels = stations.map((make, i) => {
    const y = LEVEL_Y(i), g = new T.Group(), st = make(), ref = 2 + i, accent = i % 2 ? neonS : neon
    const holder = new T.Group(); holder.add(st.g); const { g: mg, m } = mirrorOf(holder, ref)
    const slab = new T.Group(); slab.add(lathe([[2.5, -0.34], [2.75, -0.1], [2.75, -0.004], [2.7, -0.004]], dark, 80))
    const under = new T.Mesh(underGeo, darkF); under.position.y = -0.34; slab.add(under) // only seen from below
    const edge = ring(2.79, 0.03, accent); edge.position.y = -0.05
    const d = floor(discGeo, ref); d.children[1].material = floorMat.clone(); d.children[1].material.opacity = 0.8
    g.add(holder, mg, d, edge, slab); g.position.set(0, y, -2)
    // ceiling frame: steel square with a light line, so every level reads as a floor of the building
    const f = new T.Group(), c = [[-HALF + 0.2, BACK + 0.2], [HALF - 0.2, BACK + 0.2], [HALF - 0.2, 8], [-HALF + 0.2, 8]]
    for (let k = 0; k < 3; k++) { const [a, b] = [[0, 1], [1, 2], [3, 0]][k].map((n) => c[n]); f.add(rod(V(a[0], y + 6.4, a[1]), V(b[0], y + 6.4, b[1]), 0.12, steel), rod(V(a[0], y + 6.2, a[1]), V(b[0], y + 6.2, b[1]), 0.03, accent)) }
    shaft.add(f); scene.add(g)
    return { g, y, live: st.g, ghost: m.children[0], tick: st.tick, kick: 0, p: 0 }
  })
  // UNDER: draw everything below ground after the plug (keeps each level's mask → reflection → floor order)
  for (const o of [shaft, lip, ...levels.map((l) => l.g)]) o.traverse((m) => { if (m.isMesh) m.renderOrder += 3 })

  // dust in the light
  const N = low ? 180 : 420, pos = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) pos.set([(Math.random() - 0.5) * 13, -Math.random() * (DEPTH + 2), (Math.random() - 0.5) * 12], i * 3)
  const dust = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)), new T.PointsMaterial({ color: 0x9fc4e8, size: 0.028, transparent: true, opacity: 0.55, depthWrite: false }))
  scene.add(dust)

  // ── light: one small rig that travels with the camera ──
  const rig = new T.Group(); scene.add(rig)
  const key = new T.SpotLight(0xe8f0ff, 62, 40, 0.55, 0.8); key.position.set(4, 9, 10); rig.add(key, key.target)
  const rim = new T.PointLight(0x2a5cff, 100, 22); rig.add(rim)
  const rim2 = new T.PointLight(0x8fd0f2, 26, 22); rig.add(rim2)
  const deep = new T.PointLight(0x3d6bff, 60, 24); deep.position.set(0, -4, 0); scene.add(deep)

  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, stencilBuffer: true })
  const comp = new EffectComposer(r, rt); comp.addPass(new RenderPass(scene, cam))
  const bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.3, 0.5, 1); comp.addPass(bloom); comp.addPass(new OutputPass()); comp.addPass(new FXAAPass()) // multisampling every pass cost 40 ms a frame; this costs one

  const state = { px: 0, py: 2, pz: 18, tx: 0, ty: 1, tz: 0, fov: 32, door: 0, neon: 1 }
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 }
  let W = 0, HH = 0, last = 0, run = false, raf = 0, speed = 0
  const look = V(0, 0, 0)
  // Time a few real frames once, then pick the sharpest picture this graphics card can keep smooth.
  const best = low ? 1.4 : 1.5; let cap = best
  function calibrate() {
    const gl = r.getContext(), px = new Uint8Array(4); let ms = 99
    for (let k = 0; k < 4; k++) { const t0 = performance.now(); for (let n = 0; n < 2; n++) frame(t0 + n * 16); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms = Math.min(ms, (performance.now() - t0) / 2) }
    if (ms > 11) { cap = Math.max(0.7, Math.min(devicePixelRatio || 1, best) * Math.sqrt(11 / ms)); resize() }
  }
  function resize() {
    W = canvas.clientWidth || innerWidth; HH = canvas.clientHeight || innerHeight
    const dpr = Math.min(devicePixelRatio || 1, cap)
    r.setPixelRatio(dpr); r.setSize(W, HH, false); comp.setPixelRatio(dpr); comp.setSize(W, HH); bloom.setSize((W * dpr) / 3, (HH * dpr) / 3)
    cam.aspect = W / HH; cam.updateProjectionMatrix()
  }
  function frame(now) {
    const t = now / 1000, dt = Math.min(0.05, t - last || 0.016); last = t
    ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-4 * dt)); ptr.sy += (ptr.y - ptr.sy) * (1 - Math.exp(-4 * dt))
    const s = state, below = s.py < -2
    cam.position.set(s.px + ptr.sx * 0.45, s.py - ptr.sy * 0.22, s.pz); cam.lookAt(look.set(s.tx, s.ty, s.tz))
    if (cam.fov !== s.fov) { cam.fov = s.fov; cam.updateProjectionMatrix() }
    // narrow screens stand further back, so the haze starts further away too
    scene.fog.near = below ? 12 : Math.max(12, s.pz + 1); scene.fog.far = scene.fog.near + 22
    const i = Math.max(0, Math.min(4, Math.round((-(s.py - 2) - 8) / 8.5))), near = levels[i]
    const ry = below ? near.y : 0; rig.position.y += (ry - rig.position.y) * (1 - Math.exp(-5 * dt))
    if (below) { rim.position.set(-4.6, 2.6, -4.6); rim2.position.set(5.2, 3, -4.2); key.target.position.set(0, 1, -2) } else { rim.position.set(-5, 2.6, 2); rim2.position.set(5.5, 3, 1.6); key.target.position.set(0, 0.5, 3) }
    neonBase.color.setRGB(0.024, 0.045, 1).multiplyScalar(2.6 * s.neon + 0.02); mirrored.get('base')?.color.copy(neonBase.color)
    doors.forEach((d) => (d.position.x = d.userData.s * (hole / 2 + s.door * hole))); doors.forEach((d) => (d.visible = s.door < 0.995))
    bloom.strength = below ? 0.26 : 0.3 - 0.2 * s.door; steel.envMapIntensity = below ? 0.3 : 0.42 - 0.26 * s.door
    key.intensity = below ? 62 : 62 - 46 * s.door; rim.intensity = below ? 70 : 100 - 70 * s.door // softer while we pass through the steel
    deep.intensity = 60 * Math.min(1, s.door * 1.4)
    shaft.visible = lip.visible = dust.visible = s.door > 0.001
    top.visible = s.py > -9
    speed *= Math.exp(-3 * dt)
    levels.forEach((l) => {
      l.g.visible = s.door > 0.001 && Math.abs(l.y - s.py) < 15; if (!l.g.visible) return
      l.kick *= Math.exp(-1.6 * dt); const k = Math.min(1.4, l.kick + speed)
      l.tick(l.live, t, l.p, k, dt); l.tick(l.ghost, t, l.p, k, dt)
    })
    dust.position.y = (t * 0.06) % 1
    comp.render(dt)
  }
  const loop = (n) => { raf = requestAnimationFrame(loop); frame(n) }
  resize(); frame(performance.now()); calibrate() // compile everything now, not on the first scroll
  return {
    state, resize, levels, frame, get cap() { return cap },
    start() { if (!run) { run = true; raf = requestAnimationFrame(loop) } },
    stop() { run = false; cancelAnimationFrame(raf) },
    pointer(x, y) { ptr.x = x; ptr.y = y },
    push(v) { speed = Math.min(0.9, Math.max(speed, v)) },
    hit(i) { if (levels[i]) levels[i].kick = 1.2 },
  }
}
