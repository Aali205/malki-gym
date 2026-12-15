// What stands on a tablet at the entrance: scan, and the pyramid lights up row by row.
import gsap from 'gsap'
import { icon } from '../shared/icons.js'
import * as D from './data.js'
import { still } from './charts.js'
import { $, $$, bus, esc } from './ui.js'
import { pyramid } from './pyramid.js'

export function door() {
  const el = $('#door'); el.hidden = false; document.body.style.overflow = 'hidden'
  el.innerHTML = `<button class="ic" type="button" aria-label="إغلاق شاشة الباب">${icon('x', 20, 2.2)}</button><div class="door-p">${pyramid(10)}</div><div class="door-t" aria-live="assertive"><h2>قرّب بطاقتك من القارئ</h2><p>أو اكتب رقم عضويتك</p></div><form><input inputmode="numeric" maxlength="4" placeholder="1001" aria-label="رقم العضوية" dir="ltr"><button class="btn lg">دخول</button><button class="btn lg ghost" type="button">امسح بطاقة تجريبية</button></form>`
  const tri = $$('.py', el), t = $('.door-t', el), inp = $('input', el); let back
  const close = () => { clearTimeout(back); removeEventListener('keydown', key, true); document.body.style.overflow = ''; still ? (el.hidden = true) : gsap.to(el, { opacity: 0, duration: 0.3, onComplete() { el.hidden = true; el.style.opacity = '' } }) }
  const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key, true); $('.ic', el).onclick = close
  const idle = () => { el.dataset.s = ''; t.innerHTML = '<h2>قرّب بطاقتك من القارئ</h2><p>أو اكتب رقم عضويتك</p>'; gsap.to(tri, { '--k': 0, duration: 0.5, stagger: -0.004 }); inp.value = ''; inp.focus() }
  function scan(m) {
    clearTimeout(back); const bad = !m || m.left < 0 || m.frozen; el.dataset.s = bad ? 'no' : m.left <= 3 ? 'soon' : 'yes'
    t.innerHTML = !m ? '<h2>لم نجد هذا الرقم</h2><p>تأكّد من رقم العضوية المطبوع على البطاقة</p>' : bad ? `<h2>${esc(D.firstName(m))}، راجع الاستقبال</h2><p>${m.frozen ? 'اشتراكك مجمّد، ويُفعّل بدقيقة' : `اشتراكك ${D.leftAr(m.left)}`}</p>` : `<h2>أهلاً ${esc(D.firstName(m))}</h2><p>${m.left <= 3 ? `اشتراكك ${D.leftAr(m.left)}` : `صعدت 50 متراً، أنت الآن على ارتفاع ${(D.altitude(m) + (m.days[0] ? 0 : 50)).toLocaleString('en-US')} م`}</p>`
    if (!bad) bus.emit('entry', D.checkIn(m))
    if (!still) { gsap.fromTo(tri, { '--k': 0 }, { '--k': 1, duration: 0.35, stagger: { each: 0.008, from: bad ? 'random' : 'end' }, overwrite: true }); gsap.from($$('h2,p', t), { y: 26, opacity: 0, duration: 0.7, ease: 'expo.out', stagger: 0.07 }); if (bad) gsap.fromTo('.door-p', { x: -14 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, .25)' }) } else tri.forEach((x) => x.style.setProperty('--k', 1))
    back = setTimeout(idle, 3800)
  }
  $('form', el).onsubmit = (e) => { e.preventDefault(); if (inp.value) scan(D.members.find((m) => m.id === +inp.value)) }
  const demo = D.members.filter((m) => !m.days[0] && D.state(m).id === 'ok'); let n = 0, list = [demo[0], D.members.find((m) => m.left < 0), demo[1], demo[2]]
  $('form .ghost', el).onclick = () => scan(list[n++ % list.length])
  if (!still) { gsap.from(el, { opacity: 0, duration: 0.35 }); gsap.from(tri, { scale: 0, transformOrigin: '50% 60%', duration: 0.6, ease: 'back.out(1.5)', stagger: { each: 0.006, from: 'start' } }) }
  inp.focus()
}
