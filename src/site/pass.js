import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import qrcode from 'qrcode-generator'
import { icon, mark } from '../shared/icons.js'
import { daysAr, MONTHS } from '../shared/data.js'

const fmt = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]}`
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d }

function qr(text) {
  const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = ''
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="رمز دخول تجريبي" shape-rendering="crispEdges"><path d="${d}" fill="#101824"/></svg>`
}

/** Ice that grows from the corners: branches are precomputed, the slider decides how many are drawn. */
function frost(canvas) {
  const w = 376, h = 560, r = 2, ctx = canvas.getContext('2d'), seg = []; canvas.width = w * r; canvas.height = h * r
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const grow = (x, y, a, l, depth, t) => {
    if (depth > 4 || l < 5) return
    const parts = 5; let px = x, py = y
    for (let i = 0; i < parts; i++) {
      a += (rnd() - 0.5) * 0.16; const nx = px + (Math.cos(a) * l) / parts, ny = py + (Math.sin(a) * l) / parts
      seg.push([px, py, nx, ny, t + i, depth]); px = nx; py = ny
      if (i) for (const s of [-1, 1]) grow(px, py, a + s * (Math.PI / 3), l * 0.42 * (1 - i / (parts + 2)), depth + 1, t + i + 1.5)
    }
  }
  ;[[0, 0, 0.9], [w, 0, 2.3], [0, h, -0.8], [w, h, -2.4], [0, h * 0.45, 0.1], [w, h * 0.55, 3.2], [w * 0.65, h, -1.6]].forEach(([x, y, a], i) => { for (let k = -1; k < 2; k++) grow(x, y, a + k * 0.5, 130 + rnd() * 90, 0, i % 3) })
  seg.sort((a, b) => a[4] - b[4])
  return (k) => {
    ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, w, h); if (k <= 0) return
    const g = ctx.createRadialGradient(w / 2, h * 0.48, 60, w / 2, h * 0.48, 400); g.addColorStop(0, `rgba(200,228,245,${0.05 * k})`); g.addColorStop(1, `rgba(178,216,238,${0.55 * k})`)
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.lineCap = 'round'
    const n = Math.floor(seg.length * Math.min(1, 0.12 + k * 0.88))
    for (const [c, lw, off] of [['rgba(70,130,170,.18)', 1.2, 0.8], ['rgba(255,255,255,.8)', 1, 0]]) {
      for (let d = 0; d < 5; d++) { ctx.beginPath(); for (let i = 0; i < n; i++) { const s = seg[i]; if (s[5] !== d) continue; ctx.moveTo(s[0] + off, s[1] + off); ctx.lineTo(s[2] + off, s[3] + off) } ctx.strokeStyle = c; ctx.lineWidth = lw * (2 - d * 0.3); ctx.stroke() }
    }
  }
}

export function pass({ root, still }) {
  const $ = (s) => root.querySelector(s), LEFT = 18
  $('[data-pass]').innerHTML = `<div class="card">
    <div class="card-top"><svg class="lat"><defs><pattern id="lat" width="38" height="50" patternUnits="userSpaceOnUse"><path d="M0 0l38 50M38 0L0 50" stroke="#fff" fill="none"/></pattern></defs><rect width="100%" height="100%" fill="url(#lat)"/></svg>
      <div><h3>سارة الأحمد</h3><p>اشتراك شهري، كل الأيام</p></div><div style="--mark:#1a44c2">${mark(52)}</div></div>
    <div class="card-mid">${qr('Malki Gym demo pass')}<span class="scan"></span><p data-hint>ضع الرمز أمام القارئ عند الباب</p></div>
    <div class="card-bot"><div><small>صالح حتى</small><b data-until>${fmt(addDays(LEFT))}</b></div><div><small>زيارات هذا الشهر</small><b data-count>11</b></div></div>
    <canvas class="frost" aria-hidden="true"></canvas><span class="net">${icon('ck', 18, 2.6)}<span>فُتح الباب بلا إنترنت</span></span></div>`
  const card = $('.card'), ice = frost($('.frost'))

  // tilt follows the pointer, and scrolling swings the card into view
  const rx = gsap.quickTo(card, '--rx', { duration: 0.7, ease: 'power3' }), ry = gsap.quickTo(card, '--ry', { duration: 0.7, ease: 'power3' })
  if (!still) {
    gsap.fromTo(card, { '--ry': -62, '--rx': 14 }, { '--ry': -9, '--rx': 4, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: root, start: 'top 45%' } })
    root.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const b = card.getBoundingClientRect(); rx(gsap.utils.clamp(-12, 12, -(e.clientY - b.top - b.height / 2) / 26)); ry(gsap.utils.clamp(-18, 18, (e.clientX - b.left - b.width / 2) / 26)) })
    root.addEventListener('pointerleave', () => { rx(4); ry(-9) })
  }
  let n = 11, busy = false
  $('[data-offline]').addEventListener('change', (e) => {
    const off = e.target.checked; $('[data-net]').textContent = off ? 'لا إنترنت الآن، والبطاقة ما زالت تعمل' : 'الموبايل متصل'
    card.classList.remove('offline'); if (!off) return
    if (still) return card.classList.add('offline')
    if (busy) return; busy = true
    gsap.timeline({ onComplete: () => (busy = false) }).fromTo('.scan', { opacity: 1, y: 0 }, { y: 227, duration: 0.65, ease: 'sine.inOut', repeat: 1, yoyo: true }).to('.scan', { opacity: 0, duration: 0.15 })
      .call(() => { if ($('[data-offline]').checked) { card.classList.add('offline'); $('[data-count]').textContent = ++n } }, null, 1.2)
  })
  const st = { k: 0 }
  $('[data-freeze]').addEventListener('input', (e) => {
    const d = +e.target.value; $('[data-until]').textContent = fmt(addDays(LEFT + d))
    $('[data-fz]').textContent = d ? `مجمّد ${daysAr(d)}، وينتهي اشتراكك في ${fmt(addDays(LEFT + d))}` : 'اسحب لتختار مدة السفر أو الامتحانات'
    $('[data-hint]').textContent = d ? 'البطاقة مجمّدة حتى تعود' : 'ضع الرمز أمام القارئ عند الباب'
    gsap.to(st, { k: d / 30, duration: still ? 0 : 0.5, ease: 'power2.out', overwrite: true, onUpdate: () => ice(st.k) })
  })
}
