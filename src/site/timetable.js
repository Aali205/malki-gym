import gsap from 'gsap'
import { CLASSES, CLASS_DAYS, DAYS, KINDS, SLOTS, clock, places, damascus, nextClass } from '../shared/data.js'
import { wa } from '../shared/config.js'
import { icon } from '../shared/icons.js'

const FILTERS = [
  ['all', 'كل الحصص', () => true],
  ['ladies', 'سيدات فقط', (c) => c.ladies],
  ['am', 'صباحاً', (c) => c.time[0] < 12],
  ['pm', 'مساءً', (c) => c.time[0] >= 17],
]

export function timetable({ root, onBike, onBook, still }) {
  const $ = (s) => root.querySelector(s)
  const now = damascus(), today = CLASS_DAYS.includes(now.day) ? now.day : 6
  let filter = 'all', kind = null, sel = nextClass('cycle'), day = today

  $('[data-grid]').innerHTML =
    '<span class="day"></span>' + CLASS_DAYS.map((d) => `<div class="day ${d === today ? 'today' : ''}">${DAYS[d]}</div>`).join('') +
    SLOTS.map((t, s) => `<div class="time" dir="ltr">${t[0] % 12 || 12}:${String(t[1]).padStart(2, '0')}</div>` + CLASS_DAYS.map((d) => {
      const c = CLASSES.find((x) => x.day === d && x.slot === s), k = KINDS[c.kind]
      return `<button type="button" class="cell ${c.free ? '' : 'full'}" style="--c:${k.bg};--f:${k.fg}" data-id="${c.id}" aria-label="${k.name}، ${DAYS[d]} ${clock(t)}، ${c.coach}، ${places(c.free)}">
        <b>${k.name}</b><small>${c.coach}</small><span class="ft"><span>${places(c.free)}</span>${c.ladies ? '<i>سيدات</i>' : ''}</span></button>`
    }).join('')).join('')
  // on phones a row of day buttons sits above the grid, inside the same column
  const holder = document.createElement('div'); $('[data-grid]').before(holder); holder.append($('[data-grid]'))
  holder.insertAdjacentHTML('afterbegin', `<div class="days-m" role="group" aria-label="اليوم">${CLASS_DAYS.map((d) => `<button type="button" class="chip" data-day="${d}">${DAYS[d]}</button>`).join('')}</div>`)
  const cells = [...root.querySelectorAll('.cell')]

  const drawChips = () => {
    $('[data-filters]').innerHTML = FILTERS.map(([id, t]) => `<button type="button" class="chip" data-f="${id}" aria-pressed="${filter === id && !kind}">${t}</button>`).join('') +
      (kind ? `<button type="button" class="chip" data-f="all" aria-pressed="true" aria-label="إلغاء تصفية ${KINDS[kind].name}">${KINDS[kind].name} ×</button>` : '')
  }
  function apply() {
    const test = FILTERS.find((f) => f[0] === filter)[2]
    cells.forEach((el) => { const c = CLASSES.find((x) => x.id === el.dataset.id); el.classList.toggle('off', !(test(c) && (!kind || c.kind === kind))); el.classList.toggle('show', c.day === day) })
    root.querySelectorAll('[data-day]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.day === day)); drawChips()
  }
  function select(c, animate = true) {
    sel = c; cells.forEach((el) => el.setAttribute('aria-pressed', el.dataset.id === c.id))
    const k = KINDS[c.kind], used = c.cap - c.free, el = $('[data-detail]')
    el.innerHTML = `<div class="pic"><img src="./${k.img}" alt=""></div><div class="in">
      <div><h3>${k.name}</h3><p class="mut">${DAYS[c.day]} ${clock(c.time)}، ${k.mins} دقيقة</p></div>
      <div class="coach"><span class="av">${c.coach[0]}</span><span><b>الكابتن ${c.coach}</b><br><span class="mut">${c.ladies ? 'حصة للسيدات فقط' : 'حصة مشتركة'}</span></span></div>
      <div><div class="meter-row"><span>${used} من ${c.cap} محجوزة</span><span>${places(c.free)}</span></div><div class="meter"><i style="width:${(used / c.cap) * 100}%"></i></div></div>
      <button class="btn" type="button" data-go>${!c.free ? 'أخبرني إن فرغ مكان' : c.kind === 'cycle' ? 'اختر دراجتك' : 'احجز مكانك'}</button>
      <a class="btn green" target="_blank" rel="noopener" href="${wa(`مرحباً، عندي سؤال عن حصة ${k.name} يوم ${DAYS[c.day]} ${clock(c.time)}.`)}">${icon('wa', 21)}اسأل على واتساب</a></div>`
    el.querySelector('[data-go]').onclick = () => (c.kind === 'cycle' && c.free ? onBike(c) : onBook(c))
    if (animate && !still) {
      gsap.fromTo(el.querySelector('img'), { scale: 1.25, filter: 'brightness(1.8)' }, { scale: 1, filter: 'brightness(1)', duration: 0.9, ease: 'expo.out' })
      gsap.from(el.querySelector('.meter i'), { scaleX: 0, duration: 0.9, ease: 'expo.out' })
    }
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return
    if (b.dataset.f) { filter = b.dataset.f; kind = null; apply() }
    else if (b.dataset.day) { day = +b.dataset.day; apply(); if (!still) gsap.from('.cell.show', { x: -24, opacity: 0, stagger: 0.05, duration: 0.5, ease: 'expo.out', clearProps: 'transform,opacity,translate,rotate,scale' }) }
    else if (b.dataset.id) select(CLASSES.find((c) => c.id === b.dataset.id))
  })
  apply(); select(sel, false)

  if (!still) { // the week assembles from the top of the pyramid outwards
    gsap.from(cells, { scrollTrigger: { trigger: $('[data-grid]'), start: 'top 78%' }, scale: 0.4, opacity: 0, duration: 0.75, ease: 'expo.out', clearProps: 'transform,opacity,translate,rotate,scale', stagger: (i) => { const r = Math.floor(i / 6), c = i % 6; return r * 0.09 + Math.abs(c - 2.5) * 0.06 } })
  }
  return { focus(k) { kind = k; filter = 'all'; const n = nextClass(k) ?? CLASSES.find((c) => c.kind === k); day = n.day; apply(); select(n) } }
}
