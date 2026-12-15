import gsap from 'gsap'
import { CLASSES, DAYS, KINDS, clock, nextClass } from '../shared/data.js'
import { GYM, wa } from '../shared/config.js'
import { addBooking } from '../shared/store.js'
import { icon } from '../shared/icons.js'

const TRI = '<svg class="tri" viewBox="0 0 200 178" fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="t" pathLength="1" d="M100 8L192 168H8z" stroke="currentColor" stroke-width="9"/><path class="t" pathLength="1" d="M68 110l24 24 44-52" stroke="#12855a" stroke-width="11"/></svg>'

export function booking({ dialog, still, lenis }) {
  let ctx = {}
  const close = () => dialog.close()
  dialog.addEventListener('close', () => lenis()?.start())
  dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target.closest('.x')) close() })

  const title = () => ctx.bike ? `الدراجة ${ctx.bike}` : ctx.plan ? `اشتراك ${ctx.plan}` : ctx.kind ? KINDS[ctx.kind].name : 'زيارتك الأولى'
  const when = () => ctx.kind ? `${DAYS[ctx.day]} ${clock(ctx.time)} مع الكابتن ${ctx.coach}` : ctx.plan ? 'نجهّز بطاقتك ونتصل بك للتأكيد' : 'اختر ما تريد أن تجرّبه، ونستقبلك عند الباب'

  function open(c = {}) {
    ctx = c
    dialog.innerHTML = `<form class="bk" novalidate><header><div><h2 id="book-t">${title()}</h2><p>${when()}</p></div><button class="x" type="button" aria-label="إغلاق">${icon('x', 20, 2.2)}</button></header>
      <label>اسمك<input name="name" autocomplete="name" required><span class="err" id="e-name"></span></label>
      <label>رقم واتساب<input name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="09xx xxx xxx" required><span class="err" id="e-phone"></span></label>
      ${c.kind || c.plan ? '' : `<label>ماذا تريد أن تجرّب؟<select name="kind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select></label><label>الموعد<select name="slot"></select></label>`}
      <button class="btn lg">${c.plan ? 'أرسل الطلب' : 'أكّد الحجز'}</button></form>`
    const f = dialog.querySelector('form')
    if (f.kind) {
      const fill = () => { const n = nextClass(f.kind.value); f.slot.innerHTML = CLASSES.filter((x) => x.kind === f.kind.value && x.free).map((x) => `<option value="${x.id}" ${x.id === n.id ? 'selected' : ''}>${DAYS[x.day]} ${clock(x.time)}${x.ladies ? '، سيدات' : ''}</option>`).join('') }
      f.kind.onchange = fill; fill()
    }
    f.onsubmit = (e) => {
      e.preventDefault()
      const set = (k, msg) => { f.querySelector(`#e-${k}`).textContent = msg; f[k].toggleAttribute('aria-invalid', !!msg); if (msg) f[k].setAttribute('aria-invalid', 'true'); f[k].setAttribute('aria-describedby', `e-${k}`); return !msg }
      const name = f.elements.name.value.trim(), digits = f.elements.phone.value.replace(/\D/g, '')
      const a = set('phone', digits.length < 9 ? 'اكتب رقمك كاملاً، مثل 0944 123 456' : ''), b = setName(f, name)
      if (!b) return f.elements.name.focus(); if (!a) return f.elements.phone.focus()
      if (f.slot) { ctx = { ...CLASSES.find((x) => x.id === f.slot.value), visit: true } }
      save(name, f.elements.phone.value.trim())
    }
    dialog.showModal(); lenis()?.stop(); f.elements.name.focus()
  }
  const setName = (f, name) => { const el = f.elements.name, msg = name.length < 2 ? 'اكتب اسمك لنستقبلك به' : ''; f.querySelector('#e-name').textContent = msg; msg ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); return !msg }

  function save(name, phone) {
    const what = ctx.visit ? `زيارة أولى، ${KINDS[ctx.kind].name}` : title(), at = ctx.kind ? `${DAYS[ctx.day]} ${clock(ctx.time)}` : ''
    addBooking({ name, phone, what, when: at, kind: ctx.kind ?? null, classId: ctx.id ?? null, bike: ctx.bike ?? null, plan: ctx.plan ?? null })
    dialog.innerHTML = `<div class="bk done">${TRI}<div><h2 id="book-t">${ctx.plan ? 'وصل طلبك' : 'حجزك مؤكّد'} يا ${escape(name.split(' ')[0])}</h2><p>${what}${at ? `، ${at}` : ''}</p></div>
      <a class="btn green" target="_blank" rel="noopener" href="${wa(`مرحباً، أنا ${name}. حجزت من الموقع: ${what}${at ? `، ${at}` : ''}.`)}">${icon('wa', 21)}أرسل نسخة على واتساب</a><button class="btn ghost x" type="button" style="width:100%;color:inherit">تم</button></div>`
    if (!still) gsap.fromTo('.tri .t', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut', stagger: 0.45 })
    dialog.querySelector('.btn').focus()
  }
  const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  return open
}
export { GYM }
