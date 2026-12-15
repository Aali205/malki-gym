import gsap from 'gsap'
import { icon, mark } from '../../shared/icons.js'
import { wa } from '../../shared/config.js'
import * as D from '../data.js'
import { still } from '../charts.js'
import { $, $$, av, esc, TEMPLATES, toast } from '../ui.js'

const WHO = { quiet: ['بدأوا يغيبون', () => D.quiet(), 'miss'], soon: ['ينتهي اشتراكهم', () => D.expiring(), 'renew'], ended: ['انتهى اشتراكهم', () => D.members.filter((m) => m.left < 0), 'renew'], cycle: ['يحبّون الدراجات', () => D.active().filter((m) => m.kind === 'cycle').slice(0, 40), 'classes'] }
export default function messages(v) {
  let who = 'quiet', tpl = 'miss', list = [], at = 0; const done = new Set()
  v.innerHTML = `<div class="g-msg"><section class="card"><header><div><h2>لمن؟</h2></div></header><div class="aud" data-who></div><header class="mid"><h2>ماذا تقول؟</h2></header><div class="chips" data-tpl></div><textarea rows="5" aria-label="نص الرسالة"></textarea><p class="note">اكتب {الاسم} حيث تريد اسم العضو. تُفتح الرسائل في واتساب واحدة تلو الأخرى وأنت من يضغط إرسال، والإرسال التلقائي يحتاج إلى حساب واتساب للأعمال.</p></section>
    <div class="phone" aria-label="معاينة الرسالة"><div class="ph-top">${mark(30)}<div><b>نادي المالكي</b><small data-to></small></div></div><div class="ph-in"><p class="bub"></p></div></div>
    <section class="card"><header><div><h2>قائمة الإرسال</h2><p data-prog></p></div></header><div class="meter"><i></i></div><a class="btn green wide" target="_blank" rel="noopener" data-next></a><ul class="rows queue"></ul></section></div>`
  const ta = $('textarea', v), text = (m) => ta.value.replaceAll('{الاسم}', D.firstName(m))
  const fresh = (k) => TEMPLATES[k][1]({ name: '{الاسم}', days: list[0]?.days ?? [], left: list[0]?.left ?? 5, kind: list[0]?.kind ?? 'cycle' })
  function prev(anim) { const m = list[at] ?? list[0]; $('[data-to]', v).textContent = m ? `إلى ${m.name}` : ''; const b = $('.bub', v); b.innerHTML = `${esc(m ? text(m) : ta.value).replace(/\n/g, '<br>')}<time>${D.hhmm(D.clock.h)}</time>`; if (anim && !still) gsap.fromTo(b, { scale: 0.8, opacity: 0, transformOrigin: '100% 0%' }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }) }
  function queue() {
    const n = list.filter((m) => done.has(m.id)).length, m = list[at]; $('[data-prog]', v).textContent = `فُتحت ${n} من ${list.length}`; $('.card .meter i', v).style.width = `${(n / (list.length || 1)) * 100}%`
    const a = $('[data-next]', v); a.innerHTML = m ? `${icon('wa', 21)}افتح رسالة ${esc(D.firstName(m))}` : `${icon('ck', 21, 2.4)}انتهت القائمة`; m ? (a.href = wa(text(m))) : a.removeAttribute('href')
    $('.queue', v).innerHTML = list.slice(Math.max(0, at - 2), at + 8).map((x) => `<li class="${done.has(x.id) ? 'done' : ''} ${x === m ? 'cur' : ''}">${av(x)}<span><b>${esc(x.name)}</b><small>${who === 'quiet' ? `آخر زيارة ${D.agoAr(D.lastVisit(x))}` : D.leftAr(x.left)}</small></span>${done.has(x.id) ? icon('ck', 19, 2.6) : ''}</li>`).join('')
  }
  function pick(k, t = WHO[k][2]) { who = k; list = WHO[k][1](); at = 0; done.clear(); $('[data-who]', v).innerHTML = Object.entries(WHO).map(([x, [n, f]]) => `<button type="button" data-k="${x}" aria-pressed="${x === k}"><b class="num">${f().length}</b><span>${n}</span></button>`).join(''); template(t) }
  function template(t) { tpl = t; ta.value = fresh(t); $('[data-tpl]', v).innerHTML = Object.entries(TEMPLATES).map(([k, [n]]) => `<button type="button" class="chip" data-t="${k}" aria-pressed="${k === t}">${n}</button>`).join(''); prev(true); queue() }
  ta.oninput = () => { prev(); queue() }
  v.onclick = (e) => { const k = e.target.closest('[data-k]'), t = e.target.closest('[data-t]'); if (k) pick(k.dataset.k); else if (t) template(t.dataset.t); else if (e.target.closest('[data-next]') && list[at]) { done.add(list[at].id); at++; setTimeout(() => { prev(true); queue(); if (at >= list.length) toast('انتهت القائمة', 'فُتحت كل الرسائل', 'wa') }, 60) } }
  pick('quiet'); return () => (v.onclick = null)
}
