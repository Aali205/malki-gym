import gsap from 'gsap'
import { icon } from '../../shared/icons.js'
import { BIKE_ROWS, CLASS_DAYS, SLOTS, clock as t12, places, takenBikes } from '../../shared/data.js'
import * as D from '../data.js'
import { still } from '../charts.js'
import { $, $$, av, esc, toast } from '../ui.js'
import { openMember } from '../member.js'

export default function classes(v) {
  let sel = D.todays().find((c) => c.time[0] + 1 > D.clock.h) ?? D.todays().at(-1)
  v.innerHTML = `<div class="g-cls"><section class="card wkgrid"><div class="wg"><span></span>${CLASS_DAYS.map((d) => `<b class="${d === D.clock.day ? 'today' : ''}">${D.DAYS[d]}</b>`).join('')}${SLOTS.map((s, i) => `<time dir="ltr">${s[0] % 12 || 12}:${String(s[1]).padStart(2, '0')}</time>${CLASS_DAYS.map((d) => { const c = D.CLASSES.find((x) => x.day === d && x.slot === i), k = D.KINDS[c.kind]; return `<button type="button" data-c="${c.id}" aria-label="${k.name} ${D.DAYS[d]} ${t12(s)}"><b>${k.short}</b><small>${c.coach}${c.ladies ? '، سيدات' : ''}</small><span class="fill"><i style="width:${((c.cap - c.free) / c.cap) * 100}%"></i></span><em>${c.cap - c.free}/${c.cap}</em></button>` }).join('')}`).join('')}</div></section><section class="card cls-d" data-d></section></div>`
  function draw() {
    $$('[data-c]', v).forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === sel.id))
    const k = D.KINDS[sel.kind], r = D.roster(sel), taken = takenBikes(sel), seats = [...taken]; let n = 0
    $('[data-d]', v).innerHTML = `<header><div><h2>${k.name}</h2><p>${D.DAYS[sel.day]} ${t12(sel.time)}، الكابتن ${sel.coach}</p></div><span class="tag ${sel.free ? 'ok' : 'ended'}">${places(sel.free)}</span></header>
      ${sel.kind === 'cycle' ? `<div class="bk">${BIKE_ROWS.map((len) => `<div dir="ltr">${Array.from({ length: len }, () => { n++; const p = seats.indexOf(n); return `<button type="button" ${p < 0 ? 'disabled' : `data-m="${r[p]?.m.id}"`} title="${p < 0 ? `الدراجة ${n}، متاحة` : `الدراجة ${n}، ${esc(r[p]?.m.name)}`}" class="${p < 0 ? '' : 'on'}">${n}</button>` }).join('')}</div>`).join('')}</div>` : ''}
      <p class="att"><b data-h></b><button class="btn sm ghost" type="button" data-all>${icon('ck', 17, 2.4)}الكل حضر</button></p>
      <ul class="rows roster">${r.map((x, i) => `<li><button type="button" data-m="${x.m.id}">${av(x.m)}<span><b>${esc(x.m.name)}</b><small>${sel.kind === 'cycle' ? `الدراجة ${seats[i]}` : D.PLAN[x.m.plan].name}</small></span></button><label class="sw"><input type="checkbox" data-i="${i}" ${x.here ? 'checked' : ''} aria-label="حضر ${esc(x.m.name)}"><i></i></label></li>`).join('')}</ul>`
    head(); if (!still) gsap.from($$('.roster li, .bk button', v), { opacity: 0, scale: 0.9, duration: 0.35, stagger: { amount: 0.3 }, clearProps: 'all' })
  }
  const head = () => { const r = D.roster(sel); $('[data-h]', v).textContent = `حضر ${r.filter((x) => x.here).length} من ${r.length}` }
  v.onclick = (e) => { const c = e.target.closest('[data-c]'), m = e.target.closest('[data-m]'); if (c) { sel = D.CLASSES.find((x) => x.id === c.dataset.c); draw() } else if (e.target.closest('[data-all]')) { D.roster(sel).forEach((x) => (x.here = true)); $$('.roster input', v).forEach((i) => (i.checked = true)); head(); toast('سُجّل حضور الحصة كاملة') } else if (m) openMember(D.members.find((x) => x.id === +m.dataset.m)) }
  v.onchange = (e) => { const i = e.target.dataset.i; if (i) { D.roster(sel)[i].here = e.target.checked; head() } }
  draw(); if (!still) gsap.from($$('.wg [data-c]', v), { opacity: 0, scale: 0.6, duration: 0.6, ease: 'expo.out', stagger: (i) => Math.floor(i / 6) * 0.07 + Math.abs((i % 6) - 2.5) * 0.05, clearProps: 'all' })
  return () => { v.onclick = v.onchange = null }
}
