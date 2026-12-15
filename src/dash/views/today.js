import gsap from 'gsap'
import { icon } from '../../shared/icons.js'
import { hour, places, visitsAr } from '../../shared/data.js'
import { bookings } from '../../shared/store.js'
import * as D from '../data.js'
import { chartCard, columns, count, spark, still } from '../charts.js'
import { $, $$, av, bus, compose, esc, go } from '../ui.js'
import { openMember } from '../member.js'
import { pyramid } from '../pyramid.js'

const ROWS = 10 // 100 triangles; each stands for CAP / 100 people

export default function today(v) {
  const per = Math.round(D.CAP / (ROWS * ROWS)), N = D.HOURS.indexOf(Math.floor(D.clock.h))
  v.innerHTML = `<div class="g-top"><section class="card now"><div class="now-t"><p class="now-l">داخل النادي</p><p class="now-n num"><b data-in>0</b><span>من ${D.CAP}</span></p><p class="now-w" data-w></p><p class="now-k">كل مثلّث ${per} أشخاص. يُضاء حين يدخلون، وينطفئ حين يخرجون.</p></div><div class="now-p">${pyramid(ROWS)}</div></section>
    <section class="card feed"><header><h2>الباب الآن</h2><span class="live"><i></i>مباشر</span></header><ol data-feed></ol></section></div>
    <div class="tiles" data-tiles></div><div class="g-2 wide-r" data-a></div><div class="g-2" data-b></div>`
  // ── the pyramid: people light it from the ground up, one triangle per few people ──
  const tri = $$('.py', v).reverse(); let lit = 0
  const word = (n) => { const p = n / D.CAP; return p < 0.4 ? 'هادئ، وقت مناسب للصيانة' : p < 0.75 ? 'متوسط، الأجهزة متاحة' : 'قريب من الذروة' }
  function people(first) {
    const n = D.inside().length, want = Math.min(tri.length, Math.round(n / per))
    if (want < lit) tri.slice(want, lit).forEach((t) => (still ? t.style.setProperty('--k', 0) : gsap.to(t, { '--k': 0, duration: 0.8 })))
    tri.slice(lit, want).forEach((t, o) => (still ? t.style.setProperty('--k', 1) : first ? gsap.to(t, { '--k': 1, duration: 0.4, delay: 0.25 + o * 0.012 }) : gsap.fromTo(t, { '--k': 2.6 }, { '--k': 1, duration: 1.6, ease: 'power2.out' })))
    lit = want; count($('[data-in]', v), n); $('[data-w]', v).textContent = word(n)
  }
  // ── the door ──
  const feed = $('[data-feed]', v), row = (e) => `<li><button type="button" data-m="${e.m.id}">${av(e.m)}<span><b>${esc(e.m.name)}</b><small>${e.m.left <= 3 ? `<em>${icon('cl', 13, 2.4)}اشتراكه ${D.leftAr(e.m.left)}</em>` : `${visitsAr(D.month(e.m))} هذا الشهر`}</small></span><time>${D.hhmm(e.at)}</time></button></li>`
  feed.innerHTML = D.entries.slice(-6).reverse().map(row).join('')
  // ── tiles ──
  const last = D.history.slice(0, 14).reverse().map((d) => d.n), same = D.history[6].n, seatsToday = () => D.todays().reduce((s, c) => s + c.cap - c.free, 0)
  const tile = (k, t, n, note, s, to) => `<button type="button" class="card tile" data-to="${to}"><span>${t}</span><b class="num" data-n="${k}">0</b><small>${note}</small>${s ? spark(s) : ''}</button>`
  $('[data-tiles]', v).innerHTML = tile('in', 'دخول اليوم', 0, `${same} في مثل هذا اليوم من الأسبوع الماضي`, last, 'reports') + tile('act', 'أعضاء نشطون', 0, `${D.active().filter((m) => m.joined <= 30).length} جدد هذا الشهر`, [371, 378, 380, 388, 392, 391, 399, 405, 409, 412].map((x) => Math.round((x * D.PAID_N) / 412)), 'members') + tile('bk', 'حجوزات حصص اليوم', 0, `في ${D.todays().length} حصص`, [38, 41, 36, 44, 47, 43, 49, 52], 'classes') + tile('ex', 'تنتهي خلال أسبوع', 0, 'ذكّرهم قبل أن ينقطعوا', null, 'plans')
  const tiles = () => { const o = { in: D.entries.length, act: D.active().length, bk: seatsToday(), ex: D.expiring().length }; $$('[data-n]', v).forEach((b) => count(b, o[b.dataset.n])) }
  // ── hour by hour ──
  const avg = D.average(), data = () => D.hourly().map((n, i) => ({ label: hour(D.HOURS[i]), v: n, ref: avg[i] }))
  const chart = chartCard($('[data-a]', v), { title: 'الدخول ساعة بساعة', legend: '<span><i class="k1"></i>اليوم</span><span><i class="kr"></i>المعدّل لهذا اليوم</span>', draw: (el) => columns(el, { rows: data(), hi: N, every: 2, refName: 'avg', label: 'عدد الداخلين كل ساعة اليوم مقارنة بالمعدّل', tipText: (r) => `<b>${r.label}</b>اليوم ${r.v}<br>المعدّل ${Math.round(r.ref)}` }), table: () => ({ head: ['الساعة', 'اليوم', 'المعدّل'], rows: data().map((r) => [r.label, r.v, Math.round(r.ref)]) }) })
  // ── members drifting away ──
  const q = D.quiet().filter((m) => m.plan !== 'week')
  $('[data-a]', v).insertAdjacentHTML('beforeend', `<section class="card"><header><div><h2>بدأوا يغيبون</h2><p>${q.length > 10 ? `${q.length} عضواً لم يأتوا` : `${q.length} أعضاء لم يأتوا`} منذ 8 أيام أو أكثر</p></div><a class="more" href="#members/quiet">الكل</a></header><ul class="rows">${q.slice(0, 5).map((m) => `<li><button type="button" data-m="${m.id}">${av(m)}<span><b>${esc(m.name)}</b><small>آخر زيارة ${D.agoAr(D.lastVisit(m))}</small></span></button><button class="btn sm green" type="button" data-w2="${m.id}">${icon('wa', 18)}راسله</button></li>`).join('')}</ul></section>`)
  // ── today's classes ──
  const past = (c) => c.time[0] + c.time[1] / 60 + D.KINDS[c.kind].mins / 60 < D.clock.h, on = (c) => !past(c) && c.time[0] + c.time[1] / 60 <= D.clock.h
  $('[data-b]', v).innerHTML = `<section class="card"><header><h2>حصص اليوم</h2><a class="more" href="#classes">الأسبوع</a></header><ul class="cls">${D.todays().map((c) => `<li class="${past(c) ? 'past' : ''}"><time>${D.hhmm(c.time[0] + c.time[1] / 60)}</time><div><b>${D.KINDS[c.kind].name}</b><small>الكابتن ${c.coach}${c.ladies ? '، سيدات' : ''}${on(c) ? '، <em>جارية الآن</em>' : ''}</small><div class="meter"><i style="width:${((c.cap - c.free) / c.cap) * 100}%"></i></div></div><span>${c.cap - c.free} من ${c.cap}<small>${places(c.free)}</small></span></li>`).join('')}</ul></section><section class="card" data-web></section>`
  const web = () => { const l = bookings(); $('[data-web]', v).innerHTML = `<header><div><h2>من الموقع</h2><p>تصل الحجوزات هنا لحظة تأكيدها</p></div></header>${l.length ? `<ul class="rows">${l.slice(0, 4).map((b) => `<li>${av(b)}<span><b>${esc(b.name)}</b><small>${esc(b.what)}${b.when ? `، ${esc(b.when)}` : ''}</small></span></li>`).join('')}</ul>` : '<div class="empty"><p>لا حجوزات بعد. افتح الموقع في نافذة ثانية، احجز مكاناً، وراقب هذه البطاقة.</p><a class="btn sm" href="./index.html?nointro" target="_blank">افتح الموقع</a></div>'}` }
  web()
  people(true); tiles()
  if (!still) { gsap.from('.now-p svg', { yPercent: 8, opacity: 0, duration: 0.9, ease: 'expo.out' }); gsap.from($$('.meter i', v), { scaleX: 0, duration: 1, ease: 'expo.out', stagger: 0.07, delay: 0.3 }) }
  v.onclick = (e) => { const m = e.target.closest('[data-m]'), w = e.target.closest('[data-w2]'), t = e.target.closest('[data-to]'); if (w) compose(D.members.find((x) => x.id === +w.dataset.w2)); else if (m) openMember(D.members.find((x) => x.id === +m.dataset.m)); else if (t) go(t.dataset.to) }
  const offs = [bus.on('minute', () => people()), bus.on('entry', (e) => {
    people(); tiles(); feed.insertAdjacentHTML('afterbegin', row(e)); if (feed.children.length > 6) feed.lastElementChild.remove()
    if (!still) { const h = feed.firstElementChild.offsetHeight; gsap.fromTo([...feed.children], { y: -h }, { y: 0, duration: 0.7, ease: 'expo.out', clearProps: 'transform' }); gsap.fromTo(feed.firstElementChild, { '--hit': 1, opacity: 0 }, { '--hit': 0, opacity: 1, duration: 1.4 }) }
    const i = D.HOURS.indexOf(Math.floor(e.at)); $('.plot', chart).bump?.(i, D.hourly()[i])
  }), bus.on('booking', () => { web(); if (!still) gsap.from('[data-web] li:first-child', { x: -40, opacity: 0, duration: 0.7, ease: 'expo.out' }) }), bus.on('members', tiles)]
  return () => { offs.forEach((f) => f()); v.onclick = null }
}
