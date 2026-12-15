import gsap from 'gsap'
import { icon } from '../../shared/icons.js'
import * as D from '../data.js'
import { still } from '../charts.js'
import { $, $$, av, bus, csv, esc, tag } from '../ui.js'
import { addMember, openMember } from '../member.js'

const FILTERS = [['all', 'الكل', () => true], ['ok', 'نشط', (m) => D.state(m).id === 'ok'], ['soon', 'ينتهي قريباً', (m) => D.state(m).id === 'soon'], ['quiet', 'يغيب', (m) => D.state(m).id === 'quiet'], ['frozen', 'مجمّد', (m) => m.frozen > 0], ['ended', 'منتهٍ', (m) => m.left < 0]]
const COLS = [['name', 'العضو', (m) => m.name], ['plan', 'الاشتراك', (m) => m.plan], ['left', 'ينتهي', (m) => m.left], ['week', 'زيارات الأسبوع', (m) => -D.weekly(m)], ['last', 'آخر زيارة', (m) => D.lastVisit(m)], ['state', 'الحالة', (m) => D.state(m).id]]
const norm = (s) => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')

export default function people(v, arg) {
  let f = FILTERS.some((x) => x[0] === arg) ? arg : 'all', q = '', sort = 'last', dir = 1, n = 14
  v.innerHTML = `<div class="tools"><label class="inp">${icon('find', 19)}<input type="text" placeholder="الاسم أو رقم العضوية" aria-label="ابحث في الأعضاء"></label><div class="chips" data-f></div><span class="sp"></span><button class="btn ghost" type="button" data-csv>${icon('dl', 19)}Excel</button><button class="btn" type="button" data-add>${icon('plus', 19, 2.2)}عضو جديد</button></div>
    <section class="card tbl"><div class="scroll"><table><thead><tr>${COLS.map(([k, t]) => `<th scope="col"><button type="button" data-s="${k}">${t}<i></i></button></th>`).join('')}</tr></thead><tbody></tbody></table></div><div class="tbl-f"></div></section>`
  const list = () => { const t = FILTERS.find((x) => x[0] === f)[2], s = norm(q), c = COLS.find((x) => x[0] === sort)[2]; return D.members.filter((m) => t(m) && (!s || norm(m.name).includes(s) || String(m.id).includes(s))).sort((a, b) => { const x = c(a), y = c(b); return (typeof x === 'string' ? x.localeCompare(y, 'ar') : x - y) * dir || a.id - b.id }) }
  function draw(anim) {
    $('[data-f]', v).innerHTML = FILTERS.map(([k, t, fn]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${k === f}">${t}<b>${D.members.filter(fn).length}</b></button>`).join('')
    $$('[data-s]', v).forEach((b) => { const on = b.dataset.s === sort; b.parentElement.setAttribute('aria-sort', on ? (dir > 0 ? 'ascending' : 'descending') : 'none') })
    const l = list(), old = anim && !still ? new Map($$('tbody tr', v).map((r) => [r.dataset.m, r.getBoundingClientRect().top])) : null
    $('tbody', v).innerHTML = l.slice(0, n).map((m) => `<tr data-m="${m.id}" tabindex="0"><td><span class="who">${av(m)}<span><b>${esc(m.name)}</b><small>${m.id}</small></span></span></td><td>${D.PLAN[m.plan].name}</td><td class="${m.left <= 3 && m.left >= 0 ? 'hot' : ''}">${m.frozen ? 'متوقف' : D.leftAr(m.left)}</td><td><span class="wk">${[0, 1, 2, 3, 4, 5, 6].map((d) => `<i class="${m.days[6 - d] ? 'on' : ''}"></i>`).join('')}</span></td><td>${D.agoAr(D.lastVisit(m))}</td><td>${tag(m)}</td></tr>`).join('') || `<tr class="none"><td colspan="6">لا أحد هنا. جرّب اسماً آخر أو اختر «الكل».</td></tr>`
    $('.tbl-f', v).innerHTML = `<span>${Math.min(n, l.length)} من ${l.length}</span>${l.length > n ? '<button class="btn ghost sm" type="button" data-more>أظهر المزيد</button>' : ''}`
    // rows travel to their new place, so a re-sort can be followed by eye
    if (old) $$('tbody tr', v).forEach((r) => { const was = old.get(r.dataset.m), now = r.getBoundingClientRect().top; was === undefined ? gsap.from(r, { opacity: 0, duration: 0.4 }) : was !== now && gsap.from(r, { y: was - now, duration: 0.6, ease: 'expo.out', clearProps: 'transform' }) })
  }
  draw(); if (!still) gsap.from($$('tbody tr', v), { opacity: 0, x: 30, duration: 0.6, ease: 'expo.out', stagger: 0.025, clearProps: 'all' })
  $('input', v).oninput = (e) => { q = e.target.value.trim(); n = 14; draw() }
  v.onclick = (e) => {
    const t = e.target, b = t.closest('button'), r = t.closest('tr[data-m]')
    if (b?.dataset.k) { f = b.dataset.k; n = 14; draw(true) } else if (b?.dataset.s) { b.dataset.s === sort ? (dir *= -1) : ((sort = b.dataset.s), (dir = 1)); draw(true) }
    else if (b && 'more' in b.dataset) { n += 20; draw() } else if (b && 'add' in b.dataset) addMember()
    else if (b && 'csv' in b.dataset) csv('malki-members', ['رقم', 'الاسم', 'الاشتراك', 'الأيام المتبقية', 'زيارات هذا الشهر', 'الحالة'], list().map((m) => [m.id, m.name, D.PLAN[m.plan].name, m.left, D.month(m), D.state(m).t]))
    else if (r) openMember(D.members.find((m) => m.id === +r.dataset.m))
  }
  v.onkeydown = (e) => { const r = e.target.closest('tr[data-m]'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); r.click() } }
  const off = bus.on('members', () => draw()); return () => { off(); v.onclick = v.onkeydown = null }
}
