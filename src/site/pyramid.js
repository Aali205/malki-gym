// The building itself, as plain numbers. The intro draws these lines in 2D and the
// 3D scene welds steel onto the very same lines, so one can turn into the other.
export const B = 4.2 // half of the base
export const H = 3.9 // height
export const N = 9 // lattice divisions per face

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export const APEX = [0, H, 0]
export const CORNERS = [[-B, 0, B], [B, 0, B], [B, 0, -B], [-B, 0, -B]]

/** [{ a, b, kind: 'edge' | 'base' | 'lattice', face }] with face 0 at the front */
export function edges() {
  const out = []
  CORNERS.forEach((p, i) => {
    const q = CORNERS[(i + 1) % 4]
    out.push({ a: p, b: APEX, kind: 'edge', face: i }, { a: p, b: q, kind: 'base', face: i })
    for (let k = 1; k < N; k++) {
      const t = k / N, s = mix(p, q, t)
      out.push({ a: s, b: mix(APEX, q, t), kind: 'lattice', face: i, k }, { a: s, b: mix(p, APEX, t), kind: 'lattice', face: i, k })
    }
  })
  return out
}

const sub = (a, b) => a.map((v, i) => v - b[i])
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** Same maths as a THREE.PerspectiveCamera, so the drawing lines up with the render. */
export function projector(pose, w, h) {
  const eye = [pose.px, pose.py, pose.pz]
  const z = norm(sub(eye, [pose.tx, pose.ty, pose.tz])), x = norm(cross([0, 1, 0], z)), y = cross(z, x)
  const f = h / 2 / Math.tan((pose.fov * Math.PI) / 360)
  return (p) => { const d = sub(p, eye), k = f / -dot(d, z); return [w / 2 + dot(d, x) * k, h / 2 - dot(d, y) * k] }
}

/** Camera poses that depend on the shape of the screen. */
export function poses(w, h) {
  const a = w / h, tan = Math.tan((32 * Math.PI) / 360), tall = a < 0.85
  const fit = (wide, high) => Math.max((2 * B) / (wide * 2 * tan * a), H / (high * 2 * tan)) + B
  const d0 = fit(tall ? 0.82 : 0.5, 0.36)
  const d1 = tall ? fit(1.18, 0.5) : fit(0.56, 0.52)
  const shift = tall ? 0 : d1 * tan * a * 0.36
  return {
    tall,
    intro: { px: 0, py: 2, pz: d0, tx: 0, ty: 0.75, tz: 0, fov: 32 },
    hero: { px: shift * 0.55, py: 1.5, pz: d1, tx: shift, ty: tall ? -0.55 - Math.max(0, 0.6 - a) * 11.5 : 1.15, tz: 0, fov: 32 },
  }
}
