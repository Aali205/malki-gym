// Scroll is one night of climbing Mount Qasioun: the route draws itself, the camera pulls
// back from the hiker to the whole mountain, and the sky goes from night to morning.
// Path-following camera and arc-length marker: adapted from Ali's "heading-up route map" study.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hash, visitsAr } from '../shared/data.js'

const TOP = 1150
const ROUTE = [[560, 905], [760, 852], [1010, 806], [1066, 748], [900, 702], [660, 664], [598, 612], [722, 566], [930, 532], [968, 482], [850, 446], [716, 416], [704, 370], [790, 336], [862, 300], [838, 254], [800, 204]]
const STOPS = [[250, 'قهوة من كافيه النادي', -1], [600, 'حصة مجانية لصديق', 1], [TOP, innerWidth < 860 ? 'القمة' : 'القمة، واسمك على هرم القوة', 1]]
const TEAMS = [['فريق الصباح', '28 عضواً', 78, '#ffb454'], ['فريق المساء', '41 عضواً', 66, '#5b6bff']]

const spline = (p) => p.slice(1).reduce((d, b, i) => {
  const a = p[i], z = p[i - 1] ?? a, n = p[i + 2] ?? b, f = (v) => v.toFixed(1)
  return `${d}C${f(a[0] + (b[0] - z[0]) / 6)} ${f(a[1] + (b[1] - z[1]) / 6)} ${f(b[0] - (n[0] - a[0]) / 6)} ${f(b[1] - (n[1] - a[1]) / 6)} ${b[0]} ${b[1]}`
}, `M${p[0]}`)

function art() {
  const d = spline(ROUTE)
  const stars = Array.from({ length: 90 }, (_, i) => `<circle cx="${(hash('x' + i) * 2400 - 400).toFixed()}" cy="${(hash('y' + i) * 520 - 260).toFixed()}" r="${(0.7 + hash('r' + i) * 1.5).toFixed(1)}" opacity="${(0.35 + hash('o' + i) * 0.6).toFixed(2)}"/>`).join('')
  // Damascus: lights run along the foot of the mountain and climb its lower slopes
  const lights = Array.from({ length: 330 }, (_, i) => {
    const y = 905 - Math.pow(hash('h' + i), 2.2) * 190, x = hash('w' + i) * 2300 - 350
    return `<rect x="${x.toFixed()}" y="${y.toFixed()}" width="${(2 + hash('a' + i) * 3).toFixed(1)}" height="${(2.5 + hash('b' + i) * 3).toFixed(1)}" fill="${hash('c' + i) > 0.22 ? '#ffc77a' : '#a9d4ff'}" opacity="${(0.35 + hash('e' + i) * 0.65).toFixed(2)}"/>`
  }).join('')
  return `<svg aria-hidden="true"><g class="far"><g class="stars" fill="#fff">${stars}</g>
      <g class="moon"><circle r="46" fill="#f2f8fb"/><circle cx="19" cy="-13" r="41" fill="#0f1a47"/></g>
      <circle class="sun" r="74" fill="#fff3dc"/></g>
    <g class="mid"><path d="M-500 900L-200 640 60 520 260 610 480 470 640 560 800 480 1010 570 1240 440 1430 560 1700 470 2100 900z" fill="#3f5aa8" opacity=".55"/></g>
    <g class="near"><path d="M-2400 940H4000V2200H-2400z" fill="#1f3071"/><path d="M900 940H4000V2200H900z" fill="#16235a"/>
      <path d="M-700 960L60 830 330 640 455 570 560 440 655 372 730 262 800 190 852 244 925 296 1010 420 1130 500 1240 640 1420 760 2300 960z" fill="#1f3071"/>
      <path d="M800 190L852 244 925 296 1010 420 1130 500 1240 640 1420 760 2300 960 900 960 940 760 850 610 905 470 820 350z" fill="#16235a"/>
      <path d="M800 190L730 262 690 360 742 330 770 262z" fill="#33479a"/>
      <g stroke="#8ea3d6" stroke-width="3" stroke-linecap="round"><path d="M874 262v-74M888 270v-52M902 280v-34"/></g>
      <g class="city">${lights}</g>
      <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="4" stroke-dasharray="1 13" stroke-linecap="round"/>
      <path class="route" d="${d}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      ${STOPS.map(([m, t, side], i) => `<g class="stn" data-m="${m}" data-side="${side}"><circle r="8" fill="#ffb454" stroke="#16235a" stroke-width="4"/><g class="tag"><rect rx="17" height="42"/><text text-anchor="middle" direction="rtl">${t}</text></g></g>`).join('')}
      <g class="flag" transform="translate(800 200)"><path d="M0 0V-66" stroke="#ffb454" stroke-width="5" stroke-linecap="round"/><path class="cloth" d="M3 -64L52 -48 3 -30z" fill="#ffb454"/></g>
      <g class="me"><circle r="46" fill="#3b4dff" opacity=".3"/><circle r="25" fill="#3b4dff" stroke="#fff" stroke-width="5"/><path d="M0 -11L11 9H-11z" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>
    </g></svg>`
}

export function qasioun({ root, still, onDay }) {
  const $ = (s) => root.querySelector(s)
  $('[data-qart]').innerHTML = art()
  $('[data-teams]').innerHTML = TEAMS.map(([n, m, p, c]) => `<div class="team"><b><span>${n} <small>${m}</small></span><span class="num">${p}%</span></b><div class="meter"><i style="width:${p}%;background:${c}"></i></div></div>`).join('')
  const svg = $('svg'), route = $('.route'), len = route.getTotalLength(), me = $('.me'), near = $('.near'), mid = $('.mid'), far = $('.far')
  route.style.strokeDasharray = `${len} ${len}`
  const sky = [...root.querySelectorAll('.q-sky i')], alt = $('[data-alt]'), visits = $('[data-visits]'), teams = $('.q-teams'), read = $('.q-read')
  const stops = [...root.querySelectorAll('.stn')].map((g) => {
    const p = route.getPointAtLength((len * g.dataset.m) / TOP), t = g.querySelector('text'), r = g.querySelector('rect')
    g.setAttribute('transform', `translate(${p.x} ${p.y})`)
    const fit = () => { const w = t.getComputedTextLength() + 34, s = +g.dataset.side; r.setAttribute('width', w); r.setAttribute('x', s > 0 ? 42 : -42 - w); r.setAttribute('y', -21); t.setAttribute('x', s > 0 ? 42 + w / 2 : -42 - w / 2); t.setAttribute('y', 7) }
    fit(); document.fonts.ready.then(fit); return { g, at: g.dataset.m / TOP, tag: g.querySelector('.tag') }
  })
  let W, H, p = 0
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
  function render() {
    const climb = clamp(p / 0.82), pt = route.getPointAtLength(len * climb), tall = W / H < 0.85
    route.style.strokeDashoffset = len * (1 - climb); me.setAttribute('transform', `translate(${pt.x} ${pt.y})`)
    const fit = tall ? H / 1050 : Math.max(W / 1600, H / 900), out = step(0.1, 0.9, p), s = fit * (tall ? 1.15 - 0.3 * out : 1.75 - 0.75 * out)
    // keep the hiker in view first, then settle on the whole mountain
    const fx = pt.x + (800 - pt.x) * (tall ? 0.35 + 0.65 * out : out), fy = pt.y + ((tall ? 560 : 900 - H / 2 / s) - pt.y) * out
    const cx = W * (tall ? 0.5 : 0.46 - 0.04 * out), cy = H * (tall ? 0.64 : 0.6 - 0.1 * out)
    const put = (g, k, kx) => { const ss = fit + (s - fit) * k; g.setAttribute('transform', `translate(${cx - (800 + (fx - 800) * kx) * ss} ${cy - (fy * k + 450 * (1 - k)) * ss}) scale(${ss})`) }
    put(near, 1, 1); put(mid, 0.55, 0.5)
    far.setAttribute('transform', `translate(${W / 2 - 800 * fit} 0) scale(${fit})`)
    const day = step(0.5, 0.86, p)
    sky[1].style.opacity = step(0.3, 0.62, p); sky[2].style.opacity = step(0.6, 0.88, p)
    $('.stars').style.opacity = 1 - step(0.25, 0.55, p); $('.city').style.opacity = 1 - day * 0.85
    $('.moon').setAttribute('transform', `translate(${tall ? 900 : 380} ${200 + p * 620})`); $('.moon').style.opacity = 1 - step(0.4, 0.6, p)
    $('.sun').setAttribute('transform', `translate(${tall ? 640 : 590} ${760 - step(0.45, 1, p) * (tall ? 330 : 560)})`); $('.sun').style.opacity = step(0.45, 0.6, p)
    const m = Math.round((climb * TOP) / 10) * 10; alt.textContent = m.toLocaleString('en-US'); visits.textContent = m >= TOP ? `${visitsAr(23)}، وصلت إلى القمة` : visitsAr(Math.ceil(m / 50))
    stops.forEach((x) => { const k = step(x.at, x.at + 0.03, climb * 1.03); x.tag.style.opacity = k; x.tag.setAttribute('transform', `scale(${0.7 + 0.3 * k})`); x.g.style.opacity = 0.5 + k * 0.5 })
    $('.flag').style.opacity = step(0.8, 0.92, climb); $('.cloth').setAttribute('transform', `scale(${step(0.9, 1, climb)} 1)`)
    const up = step(0.88, 1, p); teams.style.transform = `translateY(${(1 - up) * 102}%)`; if (tall) read.style.opacity = 1 - step(0.84, 0.9, p)
    root.classList.toggle('day', day > 0.8); onDay?.(day > 0.8)
  }
  const size = () => { W = svg.clientWidth; H = svg.clientHeight; render() }
  size(); addEventListener('resize', size)
  ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', scrub: still ? true : 0.5, animation: gsap.to({ v: 0 }, { v: 1, ease: 'none', onUpdate() { p = this.progress(); render() } }) })
}
