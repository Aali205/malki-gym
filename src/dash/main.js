import gsap from 'gsap'
import { icon, logo, mark } from '../shared/icons.js'
import { onBooking, bookings } from '../shared/store.js'
import * as D from './data.js'
import { hideTip, still } from './charts.js'
import { $, $$, av, bus, esc, go, popup, toast } from './ui.js'
import { openMember, addMember } from './member.js'
import { door } from './door.js'
import today from './views/today.js'
import people from './views/members.js'
import classes from './views/classes.js'
import plans from './views/plans.js'
import climb from './views/climb.js'
import messages from './views/messages.js'
import reports from './views/reports.js'

const ROUTES = { today: ['اليوم', 'home', today], members: ['الأعضاء', 'user', people], classes: ['الحصص', 'cal', classes], plans: ['الاشتراكات', 'cash', plans], climb: ['التحديات', 'mt', climb], messages: ['الرسائل', 'wa', messages], reports: ['التقارير', 'chart', reports] }

gsap.ticker.lagSmoothing(0)

// ── shell ──
$('[data-side]').innerHTML = `<a class="brand" href="#today" aria-label="Malki Gym">${logo(26)}</a>
  <nav aria-label="الأقسام">${Object.entries(ROUTES).map(([k, [t, i]]) => `<a href="#${k}" data-r="${k}">${icon(i, 21)}<span>${t}</span></a>`).join('')}<i class="pin" aria-hidden="true"></i></nav>
  <div class="side-foot"><a href="./index.html?nointro" class="to-site">${icon('home', 19)}<span>عرض الموقع</span></a><p class="demo">بيانات تجريبية<small>كل الأسماء والأرقام هنا مولّدة للعرض</small></p></div>`
$('[data-bar]').innerHTML = `<div class="bar-t"><h1 data-title></h1><p><span data-date>${D.todayText()}</span><span class="clock"><i></i><b data-clock></b></span></p></div>
  <button class="find" type="button" data-find>${icon('find', 18)}<span>ابحث عن عضو أو أمر</span><kbd>Ctrl K</kbd></button>
  <button class="ic" type="button" data-mode aria-label="تبديل الوضع الليلي"></button>
  <button class="ic bell" type="button" data-bell aria-label="حجوزات الموقع">${icon('bell', 20)}<i hidden></i></button>
  <button class="btn" type="button" data-door>${icon('door', 20)}<span>شاشة الباب</span></button>`

// ── routing: the new screen is uncovered by a triangle, like the doors under the pyramid ──
let leave = null, current = ''
function show() {
  const [key, arg] = location.hash.slice(1).split('/'), r = ROUTES[key] ? key : 'today'; hideTip()
  if (r === current && !arg) return
  const paint = () => {
    leave?.(); current = r; const v = $('#view'); v.className = `v-${r}`; v.innerHTML = ''; scrollTo(0, 0)
    $('[data-title]').textContent = ROUTES[r][0] === 'اليوم' ? 'النادي الآن' : ROUTES[r][0]; document.title = `${ROUTES[r][0]}، نادي المالكي`
    $$('[data-r]').forEach((a) => (a.dataset.r === r ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')))
    leave = ROUTES[r][2](v, arg) ?? null
    const a = $(`[data-r=${r}]`), pin = $('.pin'); gsap.to(pin, { y: a.offsetTop, height: a.offsetHeight, x: a.offsetLeft - pin.offsetLeft, width: a.offsetWidth, duration: still ? 0 : 0.55, ease: 'expo.out' })
  }
  if (!current || still || !document.startViewTransition) paint()
  else { document.documentElement.dataset.vt = 'page'; const t = document.startViewTransition(paint), end = () => delete document.documentElement.dataset.vt; t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {}); t.finished.then(end, end) }
}
addEventListener('hashchange', show)

// ── light and dark, wiped in by a triangle that grows from the button ──
const root = document.documentElement, modeB = $('.bar [data-mode]')
const modeIcon = () => { modeB.innerHTML = icon(root.dataset.mode === 'dark' ? 'sun' : 'moon', 20); modeB.setAttribute('aria-pressed', root.dataset.mode === 'dark') }
function setMode() {
  const flip = () => { root.dataset.mode = root.dataset.mode === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('malki.mode', root.dataset.mode) } catch { /* private mode */ } modeIcon() }
  if (still || !document.startViewTransition) return flip()
  const b = modeB.getBoundingClientRect(); root.style.setProperty('--vx', `${b.left + b.width / 2}px`); root.style.setProperty('--vy', `${b.top}px`); root.dataset.vt = 'mode'
  const t = document.startViewTransition(flip), end = () => delete root.dataset.vt; t.ready.catch(() => {}); t.finished.then(end, end)
}
modeB.onclick = setMode; modeIcon()

// ── the gym keeps living while the page is open ──
const clockEl = $('[data-clock]'), tickClock = () => (clockEl.textContent = D.hhmm(D.clock.h)); tickClock()
let wait = 2
const life = setInterval(() => {
  if (document.hidden || D.clock.h > 22.5) return
  D.clock.h += 1 / 60; tickClock(); bus.emit('minute')
  if (--wait <= 0) { wait = 1 + Math.floor(D.rnd() * 3); bus.emit('entry', D.nextArrival()) }
}, 3000)
import.meta.hot?.dispose(() => clearInterval(life))

// ── bookings made on the website land here at once ──
const badge = $('.bell i'); let unseen = 0
onBooking((b) => {
  unseen++; badge.hidden = false; badge.textContent = unseen; bus.emit('booking', b)
  if (!still) gsap.fromTo('.bell svg', { rotate: -22 }, { rotate: 0, duration: 1.1, ease: 'elastic.out(1.4, .25)', transformOrigin: '50% 10%' })
  toast(`حجز جديد من الموقع`, `${b.name}، ${b.what}${b.when ? `، ${b.when}` : ''}`, 'cal', 9000)
})
$('[data-bell]').onclick = () => {
  unseen = 0; badge.hidden = true; const l = bookings()
  popup('حجوزات الموقع', l.length ? `<ul class="rows">${l.slice(0, 12).map((b) => `<li>${av(b)}<div><b>${esc(b.name)}</b><small>${esc(b.what)}${b.when ? `، ${esc(b.when)}` : ''}</small></div><a class="btn sm ghost" dir="ltr" href="https://wa.me/${b.phone.replace(/\D/g, '').replace(/^0/, '963')}" target="_blank" rel="noopener">${icon('wa', 18)}</a></li>`).join('')}</ul>` : `<div class="empty">${mark(64)}<p>لا حجوزات بعد. افتح الموقع في نافذة ثانية واحجز مكاناً، وسيظهر هنا في اللحظة نفسها.</p><a class="btn" href="./index.html?nointro" target="_blank">افتح الموقع</a></div>`)
}
$('[data-door]').onclick = () => door()

// ── quick search: members, screens and actions ──
const pal = $('#pal')
const ACTIONS = [...Object.entries(ROUTES).map(([k, [t, i]]) => ({ t: `افتح ${t}`, i, go: () => go(k) })), { t: 'أضف عضواً جديداً', i: 'plus', go: addMember }, { t: 'شاشة الباب', i: 'door', go: () => door() }, { t: 'بدّل الوضع الليلي', i: 'moon', go: setMode }]
const norm = (s) => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase()
function search() {
  if (pal.open) return
  pal.innerHTML = `<label class="pal-in">${icon('find', 22)}<input type="text" placeholder="اكتب اسماً أو رقم عضوية أو أمراً" aria-label="بحث" autocomplete="off"></label><ul role="listbox"></ul>`
  const q = $('input', pal), ul = $('ul', pal); let res = [], at = 0
  const draw = () => {
    const s = norm(q.value.trim()); res = [...(s ? D.members.filter((m) => norm(m.name).includes(s) || String(m.id).includes(s)).slice(0, 6).map((m) => ({ m, t: m.name, s: `${D.PLAN[m.plan].name}، ${D.state(m).t}`, go: () => openMember(m) })) : []), ...ACTIONS.filter((a) => !s || norm(a.t).includes(s)).slice(0, s ? 4 : 10)]
    at = 0; ul.innerHTML = res.length ? res.map((r, i) => `<li role="option" data-n="${i}" aria-selected="${!i}">${r.m ? av(r.m) : `<span class="ai">${icon(r.i, 20)}</span>`}<b>${esc(r.t)}</b>${r.s ? `<small>${r.s}</small>` : ''}</li>`).join('') : '<li class="none">لا نتائج بهذا الاسم. جرّب الاسم الأول فقط.</li>'
  }
  const mark2 = () => $$('li', ul).forEach((l, i) => { l.setAttribute('aria-selected', i === at); if (i === at) l.scrollIntoView({ block: 'nearest' }) }), run = () => { const r = res[at]; pal.close(); r?.go() }
  q.oninput = draw; q.onkeydown = (e) => { if (e.key === 'ArrowDown') at = Math.min(res.length - 1, at + 1); else if (e.key === 'ArrowUp') at = Math.max(0, at - 1); else if (e.key === 'Enter') return run(); else return; e.preventDefault(); mark2() }
  ul.onclick = (e) => { const l = e.target.closest('[data-n]'); if (l) { at = +l.dataset.n; run() } }
  draw(); pal.showModal(); q.focus()
}
$('[data-find]').onclick = search
addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search() } })
for (const d of $$('dialog')) d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) d.close() })

show()
if (import.meta.env.DEV) Object.assign(window, { __d: { D, openMember, door, bus } })
