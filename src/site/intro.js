// The intro: the steel triangle on top of the gym is drawn bar by bar, its base neon
// strikes, then the gym's name is written right to left and lights up like the real sign.
// Neon strike behaviour is adapted from Ali's library piece "The One-Tube Neon Bender".
import gsap from 'gsap'
import NAME from '../shared/name-paths.js'
import { edges, projector, poses, APEX, CORNERS } from './pyramid.js'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t) => 1 - Math.pow(1 - t, 3)

/** Contours of a compound path, ordered right to left so Arabic is written in its own direction. */
function strokes(svg, d) {
  const ns = 'http://www.w3.org/2000/svg'
  const g = svg.appendChild(document.createElementNS(ns, 'g'))
  const parts = d.match(/M[^M]+/g).map((s) => {
    const p = g.appendChild(document.createElementNS(ns, 'path')); p.setAttribute('d', s)
    const b = p.getBBox(); return { p, right: b.x + b.width, len: p.getTotalLength() }
  })
  parts.sort((a, b) => b.right - a.right)
  parts.forEach(({ p, len }) => { p.style.strokeDasharray = `${len} ${len + 2}`; p.style.strokeDashoffset = len })
  return { g, parts }
}

export function buildName(svg) {
  const ns = 'http://www.w3.org/2000/svg', { ar } = NAME, pad = 120
  const [x0, y0, x1, y1] = ar.b
  svg.setAttribute('viewBox', `${x0 - pad} ${y0 - pad} ${x1 - x0 + pad * 2} ${y1 - y0 + pad * 2}`)
  const fill = svg.appendChild(document.createElementNS(ns, 'path')); fill.setAttribute('d', ar.d); fill.setAttribute('class', 'name-fill')
  const line = strokes(svg, ar.d); line.g.setAttribute('class', 'name-line')
  return { fill, ...line }
}

/** A gas tube striking: a few failed starts, then steady. */
export function strike(target, vars = {}) {
  const tl = gsap.timeline()
  ;[[0.9, 0.05], [0.1, 0.07], [0.6, 0.04], [0.05, 0.16], [1, 0.05], [0.55, 0.06], [1, 0.3]].forEach(([o, d]) => tl.to(target, { ...vars, opacity: o, duration: d, ease: 'none' }))
  return tl
}

export function playIntro(root, { worldReady, onHandoff }) {
  const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d')
  const svg = root.querySelector('.intro-name'), latin = root.querySelector('.intro-latin')
  const name = buildName(svg)
  const E = edges()
  // order of work: front triangle, the other edges, then the lattice climbs from the ground up
  E.forEach((e) => {
    const front = e.face === 0
    if (e.kind === 'base') { e.t0 = front ? 0 : 0.75 + e.face * 0.06; e.dur = 0.6 }
    else if (e.kind === 'edge') { e.t0 = e.face < 2 ? 0.45 : 0.95; e.dur = 0.8 }
    else { e.t0 = 1.15 + (front ? 0 : 0.2) + (e.k / 9) * 0.75; e.dur = 0.55 }
  })
  const S = { t: 0, neon: 0, ink: 1 }
  let W, H, at, pose
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight
    canvas.width = W * r; canvas.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0)
    pose = poses(W, H).intro; at = projector(pose, W, H)
    const [, base] = at([0, 0, 4.2]); root.style.setProperty('--ground', `${base}px`)
    draw()
  }
  const seg = (a, b) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke() }
  function draw() {
    ctx.clearRect(0, 0, W, H); ctx.globalAlpha = S.ink; ctx.lineCap = 'round'
    const u = Math.max(0.7, Math.min(W, H) / 900)
    for (const e of E) {
      const p = clamp((S.t - e.t0) / e.dur); if (!p) continue
      const k = ease(p), a = at(e.a), z = at(e.b), b = [a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k]
      const heavy = e.kind !== 'lattice', back = e.face !== 0
      const hot = p < 1 ? 1 : clamp(1 - (S.t - e.t0 - e.dur) / 0.5) // fresh weld cools down to steel
      ctx.lineWidth = (heavy ? 3 : 1.25) * u
      ctx.strokeStyle = hot > 0 ? `rgb(${170 + 85 * hot},${190 + 55 * hot},${208 + 47 * hot})` : 'rgb(170,190,208)'
      ctx.globalAlpha = S.ink * (back && !heavy ? 0.28 : back ? 0.5 : heavy ? 1 : 0.8)
      seg(a, b)
      if (p < 1) { // the welding point
        ctx.globalAlpha = S.ink; const r = (heavy ? 22 : 9) * u, g = ctx.createRadialGradient(...b, 0, ...b, r)
        g.addColorStop(0, '#fff'); g.addColorStop(0.18, 'rgba(160,205,255,.9)'); g.addColorStop(1, 'rgba(31,85,255,0)')
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(...b, r, 0, 7); ctx.fill()
      }
    }
    if (S.neon > 0.01) { // tube along the base
      ctx.save(); ctx.globalCompositeOperation = 'lighter'
      const q = CORNERS.map((c) => at([c[0], -0.09, c[2]]))
      for (const [w, c] of [[26, 'rgba(25,70,240,.10)'], [12, 'rgba(31,85,255,.28)'], [4, '#3f6dff'], [1.4, '#dfe8ff']]) {
        ctx.lineWidth = w * u; ctx.strokeStyle = c; ctx.globalAlpha = S.ink * S.neon
        seg(q[0], q[1]); ctx.globalAlpha *= 0.55; seg(q[1], q[2]); seg(q[2], q[3]); seg(q[3], q[0])
      }
      ctx.restore()
    }
    ctx.globalAlpha = 1
  }
  size(); addEventListener('resize', size)

  return new Promise((done) => {
    let finished = false
    const tl = gsap.timeline({ onUpdate: draw })
    tl.to(S, { t: 2.9, duration: 2.7, ease: 'none' }, 0.15)
    ;[[0.9, 0.05], [0.1, 0.08], [0.7, 0.04], [0.05, 0.14], [1, 0.05], [0.6, 0.05], [1, 0.2]].forEach(([v, d], i) => tl.to(S, { neon: v, duration: d, ease: 'none' }, i ? '>' : 2.05))
    const total = name.parts.reduce((s, x) => s + Math.sqrt(x.len), 0)
    let at0 = 1.7
    name.parts.forEach(({ p, len }) => {
      const d = 0.35 + 0.55 * Math.min(1, len / 4000)
      tl.to(p, { strokeDashoffset: 0, duration: d, ease: 'power2.inOut' }, at0); at0 += (Math.sqrt(len) / total) * 0.95
    })
    tl.add(strike(name.fill), 3.0)
    tl.to(name.g, { opacity: 0.35, duration: 0.5 }, 3.3)
    tl.fromTo(latin, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 3.25)
    tl.addLabel('lit', 4.05)
    tl.call(finish, null, 'lit')
    if (import.meta.env.DEV) window.__intro = tl

    async function finish(fast) {
      if (finished) return; finished = true
      tl.pause(); if (fast === true) { tl.progress(1, true); S.t = 4; S.neon = 1; draw() }
      const ready = await Promise.race([worldReady, new Promise((r) => setTimeout(() => r(false), 6000))])
      const k = fast === true ? 0.6 : 1
      onHandoff(k)
      const out = gsap.timeline({ onUpdate: draw, onComplete: () => { removeEventListener('resize', size); root.remove(); done() } })
      out.to(root, { '--veil': 0, duration: 0.7 * k, ease: 'power1.inOut' }, 0)
      if (ready) out.to(S, { ink: 0, duration: 0.55 * k, ease: 'power1.in' }, 0.1 * k)
      out.to([svg, latin], { opacity: 0, y: 24, duration: 0.45 * k, ease: 'power2.in', stagger: 0.04 }, 0)
    }
    root.querySelector('.intro-skip').addEventListener('click', () => finish(true))
    addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { finish(true); removeEventListener('keydown', esc) } })
  })
}
export { APEX }
