import gsap from 'gsap'
import { GYM, PLANS, wa } from '../shared/config.js'
import { DAYS, clock, crowd, crowdWord, damascus, hour } from '../shared/data.js'

const ORDER = [6, 0, 1, 2, 3, 4, 5]

export function visit({ onBook, still }) {
  const $ = (s) => document.querySelector(s), now = damascus()
  $('[data-plans]').innerHTML = PLANS.map((p) => `<li class="plan"><h3>${p.name}</h3><p>${p.for}<small>${p.price ?? 'السعر يؤكّده الاستقبال'}</small></p><button class="btn" type="button" data-plan="${p.name}">اشترك</button></li>`).join('')
  $('[data-plans]').addEventListener('click', (e) => { const b = e.target.closest('[data-plan]'); if (b) onBook({ plan: b.dataset.plan }) })

  let day = now.day
  const box = $('[data-crowd]'), hrs = Array.from({ length: 16 }, (_, i) => i + 7)
  box.innerHTML = hrs.map((h) => `<div class="hr" tabindex="0" data-h="${h}"><i></i><small>${(h - 7) % 2 ? '' : hour(h)}</small><em></em></div>`).join('')
  $('[data-crowd-days]').innerHTML = ORDER.map((d) => `<button type="button" class="chip" data-d="${d}">${DAYS[d]}</button>`).join('')
  function draw() {
    const v = hrs.map((h) => crowd(day, h)), open = hrs.map((h, i) => [h, v[i]]).filter(([h, x]) => x > 0 && h >= 8 && h <= 21)
    const calm = open.reduce((a, b) => (b[1] < a[1] ? b : a)), peak = open.reduce((a, b) => (b[1] > a[1] ? b : a))
    $('[data-crowdline]').textContent = `يوم ${DAYS[day]}، أهدأ ساعة هي ${clock([calm[0]])}، والذروة عند ${clock([peak[0]])}. هذا تقدير أولي، ويصبح مباشراً عند ربط باب النادي.`
    ;[...box.children].forEach((el, i) => {
      el.style.setProperty('--h', v[i] / 100); el.querySelector('i').style.height = `calc(${v[i] / 100} * (100% - 1.9rem))`
      const isNow = day === now.day && Math.floor(now.h) === hrs[i], t = v[i] ? `${crowdWord(v[i])}، ${v[i]}%` : 'مغلق'; el.querySelector('em').textContent = isNow ? `الآن ${v[i]}%` : t; el.setAttribute('aria-label', `${hour(hrs[i])}: ${t}`)
      el.classList.toggle('now', isNow)
    })
    document.querySelectorAll('[data-d]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.d === day))
  }
  $('[data-crowd-days]').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) { day = +b.dataset.d; draw() } })
  draw()
  if (!still) gsap.from('.hr i', { scaleY: 0, transformOrigin: 'bottom', duration: 0.9, ease: 'expo.out', stagger: 0.035, scrollTrigger: { trigger: box, start: 'top 82%' } })

  const groups = []; ORDER.forEach((d) => { const h = GYM.hours[d].join(), g = groups.find((x) => x.h === h); g ? g.days.push(d) : groups.push({ h, days: [d] }) })
  $('[data-hours]').innerHTML = groups.map((g) => { const [a, b] = g.h.split(',').map(Number), f = DAYS[g.days[0]], l = DAYS[g.days.at(-1)]; return `<div class="${g.days.includes(now.day) ? 'now' : ''}"><dt>${g.days.length > 1 ? `${f} حتى ${l}` : f}</dt><dd>${clock([a])} حتى ${clock([b])}</dd></div>` }).join('')
  $('[data-maps]').href = GYM.maps; $('[data-ig]').href = GYM.instagram; $('[data-fb]').href = GYM.facebook

  // the same triangle as the intro, drawn again by the last stretch of scroll
  const A = [600, 14], L = [40, 552], R = [1160, 552], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n = 10, lines = []
  for (let k = 1; k < n; k++) { const t = k / n, s = mix(L, R, t); lines.push([s, mix(A, R, t)], [s, mix(L, A, t)]) }
  const svg = $('[data-close]')
  svg.innerHTML = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${lines.map(([a, b]) => `<path class="cl" pathLength="1" d="M${a}L${b}" stroke="#5d74a8" stroke-width="2"/>`).join('')}<path class="cl" pathLength="1" d="M${L}L${A}L${R}z" stroke="#c9d8ea" stroke-width="5"/><path class="cn" d="M${L[0]} 557H${R[0]}" stroke="#5b86ff" stroke-width="5" style="filter:drop-shadow(0 0 10px #1f4fe0) drop-shadow(0 0 34px #1f4fe0)"/></g>`
  if (!still) {
    gsap.set('.cl', { strokeDasharray: 1, strokeDashoffset: 1 })
    gsap.timeline({ scrollTrigger: { trigger: '.close', start: 'top 85%', end: 'bottom 96%', scrub: 0.5 } }).to('.cl', { strokeDashoffset: 0, stagger: 0.04, duration: 1, ease: 'none' }).from('.cn', { opacity: 0, duration: 0.3 })
  }
}
