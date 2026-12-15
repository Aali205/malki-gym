import gsap from 'gsap'
import { icon } from '../shared/icons.js'
import { daysAr, visitsAr, KINDS } from '../shared/data.js'
import * as D from './data.js'
import { still, tooltip } from './charts.js'
import { $, $$, av, bus, compose, esc, popup, PHONE, tag, toast } from './ui.js'

export function openMember(m) {
  const d = $('#drawer'), draw = (first) => {
    // twelve weeks, newest on the left edge of the reading direction, one column per week
    const cells = Array.from({ length: 84 }, (_, i) => { const ago = 83 - i; return `<i data-i="${ago}" class="${m.days[ago] ? 'on' : ''}"></i>` }).join('')
    const alt = D.altitude(m)
    d.innerHTML = `<header>${av(m)}<div><h2>${esc(m.name)}</h2><p>عضوية ${m.id}، <span dir="ltr">${PHONE(m)}</span></p></div><button class="ic" type="button" data-x aria-label="إغلاق">${icon('x', 18, 2.2)}</button></header>
      <div class="dr-state">${tag(m)}<b>${m.frozen ? `مجمّد ${daysAr(m.frozen)} أخرى` : D.leftAr(m.left)}</b><span>اشتراك ${D.PLAN[m.plan].name}</span></div>
      <div class="dr-acts"><button class="btn" data-a="in" ${m.left < 0 || m.frozen ? 'disabled' : ''}>${icon('door', 19)}سجّل دخوله</button><button class="btn ghost" data-a="renew">${icon('cash', 19)}جدّد</button><button class="btn ghost" data-a="freeze" ${m.left < 0 ? 'disabled' : ''}>${icon('sn', 19)}${m.frozen ? 'فكّ التجميد' : 'جمّد'}</button><button class="btn ghost" data-a="msg">${icon('wa', 19)}راسله</button></div>
      <section><h3>آخر 12 أسبوعاً</h3><div class="weeks">${cells}</div><p class="weeks-k"><span>قبل 12 أسبوعاً</span><span>اليوم</span></p></section>
      <dl class="dr-facts"><div><dt>هذا الشهر</dt><dd>${visitsAr(D.month(m))}</dd></div><div><dt>المعدّل</dt><dd>${D.weekly(m)} في الأسبوع</dd></div><div><dt>آخر زيارة</dt><dd>${D.agoAr(D.lastVisit(m))}</dd></div><div><dt>الحصة المفضّلة</dt><dd>${KINDS[m.kind].name}</dd></div><div><dt>عضو منذ</dt><dd>${D.dateAr(D.inDays(-m.joined), true)}</dd></div><div><dt>الفريق</dt><dd>${m.team === 'am' ? 'الصباح' : 'المساء'}</dd></div></dl>
      <section class="dr-alt"><h3>على قاسيون <b class="num">${alt.toLocaleString('en-US')} م</b></h3><svg viewBox="0 0 320 84" aria-hidden="true"><path d="M0 84L70 58 120 40 160 12 196 34 250 56 320 84z" fill="var(--rock)"/><path class="rt" d="M14 80C70 74 120 72 150 62S120 46 144 36 158 24 160 13" fill="none" stroke="var(--c1)" stroke-width="4" stroke-linecap="round"/><circle r="6" fill="var(--c1)" stroke="var(--card)" stroke-width="3"/></svg></section>
      <label class="dr-note"><h3>ملاحظة للاستقبال</h3><textarea rows="2" placeholder="مثل: إصابة في الركبة، يفضّل التواصل مساءً">${esc(m.note)}</textarea></label>`
    const rt = $('.rt', d), L = rt.getTotalLength(), dot = $('.dr-alt circle', d), set = (k) => { const p = rt.getPointAtLength(L * k); rt.style.strokeDasharray = `${L * k} ${L}`; dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y) }, k = alt / 1150
    if (first && !still) { const o = { k: 0 }; set(0); gsap.to(o, { k, duration: 1.3, ease: 'power2.inOut', delay: 0.2, onUpdate: () => set(o.k) }); gsap.from($$('.weeks i', d), { scale: 0, duration: 0.4, ease: 'back.out(2)', stagger: { grid: [12, 7], from: 'end', amount: 0.5 }, delay: 0.15, clearProps: 'all' }) } else set(k)
    tooltip($('.weeks', d), (t) => `<b>${D.dateAr(D.inDays(-t.dataset.i))}</b>${t.classList.contains('on') ? 'حضر' : 'لم يحضر'}`)
    $('textarea', d).onchange = (e) => { m.note = e.target.value; toast('حُفظت الملاحظة') }
    $$('[data-a]', d).forEach((b) => (b.onclick = () => ({ in: () => { bus.emit('entry', D.checkIn(m)); toast(`سُجّل دخول ${D.firstName(m)}`, `عند ${D.hhmm(D.clock.h)}`, 'door'); draw() }, renew: () => renew(m, draw), msg: () => compose(m, m.left <= 7 ? 'renew' : 'miss'), freeze: () => (m.frozen ? ((m.frozen = 0), toast('فُكّ التجميد', m.name), bus.emit('members'), draw()) : freeze(m, draw)) })[b.dataset.a]()))
  }
  draw(true); if (!d.open) d.showModal()
}
function freeze(m, done) {
  popup(`جمّد اشتراك ${esc(D.firstName(m))}`, `<label class="fld">مدة التجميد<input type="range" min="3" max="30" value="14"></label><p class="big num" data-v></p><p class="note" data-e></p><button class="btn wide" type="button">جمّد الاشتراك</button>`, (d) => {
    const r = $('input', d), f = () => { $('[data-v]', d).textContent = daysAr(+r.value); $('[data-e]', d).textContent = `ينتهي الاشتراك في ${D.dateAr(D.inDays(m.left + +r.value), true)} بدلاً من ${D.dateAr(D.inDays(m.left), true)}` }; r.oninput = f; f()
    $('.btn', d).onclick = () => { m.frozen = +r.value; m.left += +r.value; d.close(); toast('جُمّد الاشتراك', `${m.name}، ${daysAr(m.frozen)}`, 'sn'); bus.emit('members'); done?.() }
  })
}
export function renew(m, done) {
  popup(`جدّد اشتراك ${esc(D.firstName(m))}`, `<fieldset class="opts"><legend>الاشتراك</legend>${Object.entries(D.PLAN).map(([k, p]) => `<label><input type="radio" name="p" value="${k}" ${k === m.plan ? 'checked' : ''}><span><b>${p.name}</b><small>${D.money(p.price)}</small></span></label>`).join('')}</fieldset><fieldset class="opts"><legend>طريقة الدفع</legend>${D.PAY.map((p, i) => `<label><input type="radio" name="h" value="${p}" ${i ? '' : 'checked'}><span><b>${p}</b></span></label>`).join('')}</fieldset><button class="btn wide" type="button"></button><p class="note">الأسعار للعرض فقط، وتُضبط حسب أسعار النادي.</p>`, (d) => {
    const val = (n) => $(`[name=${n}]:checked`, d).value, b = $('.btn', d), f = () => (b.textContent = `سجّل دفعة ${D.money(D.PLAN[val('p')].price)}`); d.oninput = f; f()
    b.onclick = () => { const p = val('p'); m.plan = p; m.left = Math.max(0, m.left) + D.PLAN[p].days; m.frozen = 0; D.payments.unshift({ m, plan: p, amount: D.PLAN[p].price, how: val('h'), ago: 0 }); D.revenue.at(-1).n += D.PLAN[p].price; d.oninput = null; d.close(); toast('جُدّد الاشتراك', `${m.name} حتى ${D.dateAr(D.inDays(m.left), true)}`, 'cash'); bus.emit('members'); done?.() }
  })
}
export function addMember() {
  popup('عضو جديد', `<form class="form" novalidate><label class="fld">الاسم الكامل<input name="n" autocomplete="off"><span class="err"></span></label><label class="fld">رقم واتساب<input name="t" type="tel" dir="ltr" placeholder="09xx xxx xxx" autocomplete="off"><span class="err"></span></label><fieldset class="opts"><legend>الاشتراك</legend>${Object.entries(D.PLAN).map(([k, p]) => `<label><input type="radio" name="p" value="${k}" ${k === 'month' ? 'checked' : ''}><span><b>${p.name}</b><small>${D.money(p.price)}</small></span></label>`).join('')}</fieldset><button class="btn wide">أضف العضو</button></form>`, (d) => {
    const f = $('form', d); f.n.focus()
    f.onsubmit = (e) => {
      e.preventDefault(); const n = f.n.value.trim(), t = f.t.value.replace(/\D/g, ''), er = $$('.err', f)
      er[0].textContent = n.length < 3 ? 'اكتب الاسم الكامل' : ''; er[1].textContent = t.length < 9 ? 'اكتب الرقم كاملاً، مثل 0944 123 456' : ''
      if (er[0].textContent) return f.n.focus(); if (er[1].textContent) return f.t.focus()
      const m = { id: Math.max(...D.members.map((x) => x.id)) + 1, name: n, plan: f.p.value, joined: 0, pace: 2, days: Array(84).fill(false), left: D.PLAN[f.p.value].days, frozen: 0, kind: 'strength', team: 'pm', tail: t.slice(-3), note: '', total: 0 }
      D.members.unshift(m); D.payments.unshift({ m, plan: m.plan, amount: D.PLAN[m.plan].price, how: D.PAY[0], ago: 0 }); d.close(); toast('أُضيف العضو', `${n}، وبطاقته جاهزة`, 'user'); bus.emit('members'); openMember(m)
    }
  })
}
