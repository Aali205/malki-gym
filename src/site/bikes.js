import gsap from 'gsap'
import { BIKE_ROWS, CLASSES, DAYS, clock, dayWord, nextClass, damascus, takenBikes, places } from '../shared/data.js'
import { icon } from '../shared/icons.js'

const ROW_TEXT = ['الصف الأول، أمام المدرّب مباشرة', 'الصف الثاني، ترى كل شيء', 'الصف الثالث، وسط المجموعة', 'الصف الأخير، على مهلك']

export function bikes({ root, onBook, still }) {
  const $ = (s) => root.querySelector(s), now = damascus()
  const rides = CLASSES.filter((c) => c.kind === 'cycle' && c.free > 0).map((c) => {
    let d = (c.day - now.day + 7) % 7; if (!d && c.time[0] + c.time[1] / 60 <= now.h) d = 7; return { ...c, inDays: d }
  }).sort((a, b) => a.inDays - b.inDays || a.slot - b.slot)
  let ride = rides.find((r) => r.id === nextClass('cycle').id) ?? rides[0], pick = null

  function draw(animate) {
    const taken = takenBikes(ride); let n = 0
    const list = rides.slice(0, 4); if (!list.some((r) => r.id === ride.id)) list.push(ride)
    $('[data-rides]').innerHTML = list.map((r) => `<button type="button" class="chip" data-ride="${r.id}" aria-pressed="${r.id === ride.id}">${dayWord(r)} ${clock(r.time, true)}</button>`).join('')
    $('[data-studio]').innerHTML = `<div class="room"><div class="coach-spot">${icon('bk', 21)}الكابتن ${ride.coach}</div>` + BIKE_ROWS.map((len, r) => '<div class="row" dir="ltr">' + Array.from({ length: len }, (_, i) => {
      n++; const x = i - (len - 1) / 2
      return `<button type="button" class="bike" style="--bend:${(-x * x * 2.4).toFixed(1)}" data-n="${n}" data-row="${r}" ${taken.has(n) ? 'disabled' : ''} aria-pressed="false" aria-label="الدراجة ${n}${taken.has(n) ? '، محجوزة' : ''}">${icon('bk', 24)}${n}</button>`
    }).join('') + '</div>').join('') + '<div class="key"><span><i style="background:rgba(143,195,218,.55)"></i>متاحة</span><span><i style="background:#33435a"></i>محجوزة</span><span><i style="background:#1f4fe0"></i>اختيارك</span></div></div>'
    pick = null; side()
    if (animate && !still) gsap.from('.bike', { opacity: 0, scale: 0.5, duration: 0.5, ease: 'back.out(1.6)', stagger: { each: 0.018, from: 'center' }, clearProps: 'transform,opacity,scale' })
  }
  function side(row = 0) {
    $('[data-pick]').innerHTML = pick
      ? `<div><p class="num">الدراجة ${pick}</p><p class="lede">${ROW_TEXT[row]}</p></div><button class="btn lg" type="button" data-go>احجز الدراجة ${pick}</button>`
      : `<p class="lede">في حصة ${DAYS[ride.day]} ${clock(ride.time)} بقي ${places(ride.free)}. اضغط على دراجة لتحجزها.</p>`
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return
    if (b.dataset.ride) { ride = rides.find((r) => r.id === b.dataset.ride); draw(true) }
    else if (b.dataset.n) {
      pick = pick === +b.dataset.n ? null : +b.dataset.n
      root.querySelectorAll('.bike').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.n === pick)); side(+b.dataset.row)
      if (pick && !still) gsap.from('[data-pick] .num', { yPercent: 40, opacity: 0, duration: 0.5, ease: 'expo.out' })
    } else if ('go' in b.dataset) onBook({ ...ride, bike: pick })
  })
  draw()
  if (!still) gsap.fromTo('.studio', { '--tilt': 48 }, { '--tilt': 0, ease: 'none', scrollTrigger: { trigger: '.studio', start: 'top 95%', end: 'top 22%', scrub: 0.6 } })
  return { open(c) { ride = rides.find((r) => r.id === c.id) ?? ride; draw(true) } }
}
