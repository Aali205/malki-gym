import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { icon, logo } from '../shared/icons.js'
import { wa } from '../shared/config.js'
import { KINDS, clock, dayWord, nextClass, places, status, crowd, crowdWord, damascus } from '../shared/data.js'
import { poses } from './pyramid.js'
import { playIntro } from './intro.js'
import { timetable } from './timetable.js'
import { bikes } from './bikes.js'
import { qasioun } from './qasioun.js'
import { pass } from './pass.js'
import { visit } from './visit.js'
import { booking } from './booking.js'

gsap.registerPlugin(ScrollTrigger, SplitText)
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

// ── static bits ──
$$('[data-logo]').forEach((e) => (e.innerHTML = logo(26)))
$$('[data-icon]').forEach((e) => (e.innerHTML = icon(e.dataset.icon, 23)))
$$('[data-wa]').forEach((e) => (e.href = wa(e.dataset.wa)))
{
  const s = status(), now = damascus(), el = $('[data-status]')
  el.textContent = s.open ? `${s.text}، والنادي ${crowdWord(crowd(now.day, now.h))}` : s.text; el.classList.toggle('shut', !s.open)
}

// ── smooth scroll ──
let lenis = null
if (!still) { lenis = new Lenis({ lerp: 0.11, anchors: false }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0) }
const go = (target, offset = 0) => (lenis ? lenis.scrollTo(target, { offset, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) }) : scrollTo({ top: (typeof target === 'number' ? target : $(target).getBoundingClientRect().top + scrollY) + offset }))

// ── sections ──
const open = booking({ dialog: $('#book'), still, lenis: () => lenis })
const ride = bikes({ root: $('#bikes'), onBook: open, still })
const week = timetable({ root: $('#classes'), still, onBook: open, onBike: (c) => { ride.open(c); go('#bikes') } })
pass({ root: $('#pass'), still })
visit({ onBook: open, still })
$$('[data-book]').forEach((b) => b.addEventListener('click', () => open()))

// ── going under the pyramid ──
const FLOORS = [
  ['cycle', 'أضواء منخفضة وموسيقى عالية، و24 دراجة حول المدرّب. اختر مكانك قبل أن تصل.'],
  ['strength', 'بار وأقراص ودمبلز، وحصص جماعية لمن يريد مدرّباً إلى جانبه من أول رفعة.'],
  ['pilates', 'قوة هادئة تبدأ من عمق الجسم. مجموعات صغيرة، ومواعيد مخصّصة للسيدات.'],
  ['combat', 'لكم وركل وتوازن. لا تحتاج إلى خبرة، ولا إلى قفازات في حصتك الأولى.'],
  ['cross', 'خمس وأربعون دقيقة لا تشبه ما قبلها. كل يوم تمرين جديد، والمجموعة تدفعك.'],
]
const AT = (i) => 0.2 + i * 0.145, HOLD = 0.07
const floors = $('[data-floors]'), lift = $('[data-lift]')
const nextLine = (k) => { const n = nextClass(k); return `${dayWord(n)} ${clock(n.time)}، ${n.free <= 5 ? `بقي ${places(n.free)}` : places(n.free)}` }
$('[data-strip]').innerHTML = FLOORS.map(([k], i) => `<li><button type="button" data-floor="${i}"><img src="./${KINDS[k].img}" alt=""><span><b>${KINDS[k].name}</b><small>${dayWord(nextClass(k))} ${clock(nextClass(k).time)}</small></span></button></li>`).join('')
floors.innerHTML = FLOORS.map(([k, t]) => `<article class="floor" data-k="${k}"><h2>${KINDS[k].name}</h2><p>${t}</p><p class="next">${icon('cl', 22)}الحصة القادمة ${nextLine(k)}</p><button class="btn lg" type="button" data-week="${k}">شاهد المواعيد</button></article>`).join('')
lift.innerHTML = FLOORS.map(([k], i) => `<button type="button" data-floor="${i}">${KINDS[k].short}</button>`).join('')
const arts = $$('.floor'), liftB = $$('button', lift), under = $('#under'), stage = $('.stage'), wipe = $('.wipe'), hero = $('.hero'), strip = $('.strip')
const jump = (i) => go(under.offsetTop + (AT(i) + HOLD / 2) * (under.offsetHeight - innerHeight))
$$('[data-floor]').forEach((b) => b.addEventListener('click', () => jump(+b.dataset.floor)))
floors.addEventListener('click', (e) => { const b = e.target.closest('[data-week]'); if (b) { week.focus(b.dataset.week); go('#classes') } })

let world = null, levelPose = null, keys = [], target = 0, cur = 0, cine = true, level = -2
function buildKeys() {
  const w = innerWidth, h = innerHeight, P = poses(w, h); if (!levelPose) return P
  keys = [
    { at: 0, ...P.hero }, { at: 0.015, ...P.hero },
    { at: 0.085, px: 0, py: 10.5, pz: 6.4, tx: 0, ty: -1.5, tz: -0.1, fov: 40, flow: 1 },
    { at: 0.14, px: 0, py: 1.4, pz: 1.6, tx: 0.2, ty: -9, tz: -1.4, fov: 52, flow: 1 },
  ]
  FLOORS.forEach((_, i) => { const p = levelPose(i, w, h); keys.push({ at: AT(i), ...p }, { at: i === 4 ? 1 : AT(i) + HOLD, ...p, px: p.px * 0.55 }) })
  return P
}
/** Cubic Hermite through the key poses: resting at each level, flowing through the plunge. */
const FIELDS = ['px', 'py', 'pz', 'tx', 'ty', 'tz', 'fov']
function sample(p) {
  let i = 0; while (i < keys.length - 2 && p > keys[i + 1].at) i++
  const a = keys[i], b = keys[i + 1], d = b.at - a.at, t = clamp((p - a.at) / d), t2 = t * t, t3 = t2 * t
  const slope = (n, f) => (keys[n].flow ? (keys[n + 1][f] - keys[n - 1][f]) / (keys[n + 1].at - keys[n - 1].at) : 0)
  for (const f of FIELDS) world.state[f] = (2 * t3 - 3 * t2 + 1) * a[f] + (t3 - 2 * t2 + t) * d * slope(i, f) + (3 * t2 - 2 * t3) * b[f] + (t3 - t2) * d * slope(i + 1, f)
}
function paint(p) {
  if (world && !cine) {
    if (still) { const i = FLOORS.findIndex((_, n) => p > AT(n) - 0.06 && p < AT(n) + 0.085); sample(p < 0.14 ? 0 : AT(i < 0 ? clamp(Math.round((p - 0.2) / 0.145), 0, 4) : i)); world.state.door = p < 0.14 ? 0 : 1 }
    else { sample(p); world.state.door = gsap.parseEase('power2.inOut')(clamp((p - 0.02) / 0.075)) }
    world.levels.forEach((l, i) => (l.p = clamp((p - AT(i) + 0.035) / 0.14)))
  }
  const out = clamp(p / 0.045); hero.style.opacity = 1 - out; hero.style.translate = `0 ${-out * 90}px`; hero.inert = out > 0.6; hero.style.visibility = out === 1 ? 'hidden' : ''
  strip.style.opacity = 1 - clamp(p / 0.03); strip.style.translate = `0 ${clamp(p / 0.04) * 140}px`; strip.inert = out > 0.6; strip.style.visibility = out === 1 ? 'hidden' : ''
  const n = FLOORS.findIndex((_, i) => p > AT(i) - 0.025 && p < (i === 4 ? 0.915 : AT(i) + HOLD + 0.018))
  if (n !== level) {
    level = n; arts.forEach((a, i) => { a.classList.toggle('on', i === n); a.inert = i !== n }); liftB.forEach((b, i) => b.setAttribute('aria-current', i === n))
    if (n >= 0) { world?.hit(n); stage.style.setProperty('--flat', `url(./${KINDS[FLOORS[n][0]].img})`) }
  }
  lift.classList.toggle('on', p > 0.15 && p < 0.92); lift.inert = !(p > 0.15 && p < 0.92)
  const q = clamp((p - 0.915) / 0.08); wipe.style.visibility = q ? 'visible' : 'hidden'; wipe.style.setProperty('--a', 101 - q * 272); wipe.style.setProperty('--w', q * 202)
  theme()
}
ScrollTrigger.create({ trigger: under, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { target = s.progress; world?.push(Math.abs(s.getVelocity()) / 5200); if (still) paint((cur = target)) } })
ScrollTrigger.create({ trigger: under, start: 'top bottom', end: 'bottom top', onToggle: (s) => world && (s.isActive ? world.start() : world.stop()) })
gsap.ticker.add((t, dt) => { if (still || Math.abs(target - cur) < 1e-5) return; cur += (target - cur) * (1 - Math.exp(-dt / 110)); if (Math.abs(target - cur) < 1e-5) cur = target; paint(cur) })
addEventListener('resize', () => { world?.resize(); buildKeys(); if (!cine) paint(cur) })
if (!still) addEventListener('pointermove', (e) => world?.pointer((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * 2), { passive: true })
stage.addEventListener('click', (e) => { if (!e.target.closest('button,a') && level >= 0) world?.hit(level) })

let day = false

// ── navigation ──
const nav = $('.nav'), secs = $$('main > section')
function theme() {
  const y = 34, s = secs.find((x) => { const b = x.getBoundingClientRect(); return b.top <= y && b.bottom > y })
  let t = s?.dataset.theme ?? 'dark'; if (s === under && cur > 0.955) t = 'light'; if (s?.id === 'qasioun' && day) t = 'light'
  if (nav.dataset.theme !== t) nav.dataset.theme = t
  nav.classList.toggle('solid', scrollY > 60 && s !== under && s?.id !== 'qasioun')
  $$('.nav > nav a').forEach((a) => a.classList.toggle('on', a.hash === `#${s?.id}`))
}
qasioun({ root: $('#qasioun'), still, onDay: (d) => { if (day !== d) { day = d; theme() } } })
let lastY = 0
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) > 6) { nav.classList.toggle('hide', y > lastY && y > 300); lastY = y } theme() }, { passive: true })
$('.nav-menu').addEventListener('click', (e) => { const on = nav.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', on); e.currentTarget.innerHTML = icon(on ? 'x' : 'menu', 23); on ? lenis?.stop() : lenis?.start() })
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault()
  if (nav.classList.contains('open')) $('.nav-menu').click()
  a.hash === '#under' ? go(0) : go(a.hash); const s = $(a.hash); s.tabIndex = -1; s.focus({ preventScroll: true })
})

// headings rise line by line (never letter by letter: Arabic letters must stay joined)
if (!still) document.fonts.ready.then(() => $$('[data-lines]').forEach((h) => SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'tl', autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: h, start: 'top 86%' } }) })))

// ── curtain up ──
const worldReady = import('./world.js').then(async (m) => { levelPose = m.levelPose; world = await m.createWorld($('#world')); if (still) world.frame(performance.now()); return true }).catch((e) => { console.warn('3D is not available, showing the still picture instead.', e); document.body.classList.add('flat'); return false })
const reveal = (k = 1) => { document.body.classList.remove('intro-on'); gsap.fromTo('.ln > span', { yPercent: 125, y: 0 }, { yPercent: 0, duration: 1.25 * k, ease: 'expo.out', stagger: 0.12, delay: 0.55 * k }); gsap.from('.state, .hero .lede, .hero .acts', { opacity: 0, duration: 0.8 * k, delay: 0.95 * k, stagger: 0.08 }); gsap.from('.strip li', { y: 130, opacity: 0, duration: 1 * k, ease: 'expo.out', stagger: 0.06, delay: 0.8 * k, clearProps: 'all' }); gsap.from('.nav', { opacity: 0, duration: 0.7, delay: 0.9 * k, clearProps: 'opacity' }) }
const settle = () => { cine = false; buildKeys(); ScrollTrigger.refresh(); paint((cur = target)); theme(); world?.start() }
const quick = still || new URLSearchParams(location.search).has('nointro') || location.hash || document.referrer.includes('/dashboard')

if (quick) {
  $('#intro').remove(); document.body.classList.remove('intro-on')
  worldReady.then(() => { settle(); if (location.hash && $(location.hash)) requestAnimationFrame(() => (lenis ? lenis.scrollTo(location.hash, { immediate: true, force: true }) : $(location.hash).scrollIntoView())) })
} else {
  history.scrollRestoration = 'manual'; scrollTo(0, 0); lenis?.stop()
  worldReady.then((ok) => { if (ok) Object.assign(world.state, poses(innerWidth, innerHeight).intro) })
  playIntro($('#intro'), {
    worldReady,
    onHandoff(k) {
      reveal(k); if (!world) { lenis?.start(); return }
      Object.assign(world.state, poses(innerWidth, innerHeight).intro); world.start()
      // the drawing has become steel: now walk from the front of the building to the hero view
      gsap.to(world.state, { ...poses(innerWidth, innerHeight).hero, duration: 2.1 * k, delay: 0.25 * k, ease: 'power3.inOut', onComplete() { settle(); lenis?.start() } })
    },
  }).then(() => { if (!world) settle() })
}
if (import.meta.env.DEV) Object.assign(window, { __gym: { get world() { return world }, jump, go, get cur() { return cur } } })
