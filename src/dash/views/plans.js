import gsap from 'gsap'
import { icon } from '../../shared/icons.js'
import * as D from '../data.js'
import { chartCard, columns, count, still } from '../charts.js'
import { $, $$, av, bus, compose, csv, esc } from '../ui.js'
import { openMember, renew } from '../member.js'

export default function plans(v) {
  const by = (id) => D.members.find((m) => m.id === +id), wk = (w) => (w === 0 ? 'هذا الأسبوع' : w === 1 ? 'الأسبوع الماضي' : `قبل ${w} ${w <= 10 ? 'أسابيع' : 'أسبوعاً'}`)
  v.innerHTML = '<p class="warnline">الأسعار والمبالغ هنا للعرض فقط، وتُستبدل بأسعار النادي عند الإطلاق.</p><div class="g-2 wide-r" data-a></div><div class="g-2" data-b></div>'
  const rev = chartCard($('[data-a]', v), { title: 'إيراد الاشتراكات كل أسبوع', note: '<b class="hero num" data-rev></b> هذا الأسبوع', draw: (el) => columns(el, { rows: D.revenue.map((r) => ({ label: r.w ? ((d) => `${d.getDate()}/${d.getMonth() + 1}`)(D.inDays(-r.w * 7)) : 'الآن', v: r.n, w: r.w })), hi: 11, fmt: (x) => (x ? `${Math.round(x / 1000)}k` : 0), label: 'إيراد الاشتراكات لآخر 12 أسبوعاً', tipText: (r) => `<b>${wk(r.w)}</b>${D.money(r.v)}` }), table: () => ({ head: ['الأسبوع', 'الإيراد'], rows: [...D.revenue].reverse().map((r) => [wk(r.w), D.money(r.n)]) }) })
  $('[data-a]', v).insertAdjacentHTML('beforeend', '<section class="card" data-mix></section>')
  function mix() { const m = D.mix(), t = m.reduce((s, x) => s + x.n, 0); $('[data-mix]', v).innerHTML = `<header><div><h2>توزّع الاشتراكات</h2><p>${t} اشتراكاً سارياً</p></div></header><div class="seg">${m.map((x, i) => `<i class="s${i + 1}" style="flex:${x.n}" title="${x.name}، ${x.n}"></i>`).join('')}</div><ul class="seg-l">${m.map((x, i) => `<li><i class="s${i + 1}"></i><b>${x.name}</b><span class="num">${Math.round((x.n / t) * 100)}%</span><small>${x.n} عضواً، ${D.money(D.PLAN[x.id].price)}</small></li>`).join('')}</ul>` }
  function lists() {
    count($('[data-rev]', v), D.revenue.at(-1).n, D.money); const l = D.expiring()
    $('[data-b]', v).innerHTML = `<section class="card"><header><div><h2>تنتهي خلال أسبوع</h2><p>${l.length} اشتراكاً، بقيمة ${D.money(l.reduce((s, m) => s + D.PLAN[m.plan].price, 0))} إن جُدّدت كلها</p></div></header><ul class="rows">${l.map((m) => `<li><button type="button" data-m="${m.id}">${av(m)}<span><b>${esc(m.name)}</b><small class="${m.left <= 2 ? 'hot' : ''}">${D.PLAN[m.plan].name}، ${D.leftAr(m.left)}</small></span></button><button class="btn sm ghost" type="button" data-w="${m.id}" aria-label="ذكّر ${esc(m.name)}">${icon('wa', 18)}</button><button class="btn sm" type="button" data-r="${m.id}">جدّد</button></li>`).join('') || '<li class="none">لا اشتراكات تنتهي هذا الأسبوع.</li>'}</ul></section>
      <section class="card"><header><h2>آخر الدفعات</h2><button class="swap" type="button" data-csv>${icon('dl', 16)}Excel</button></header><div class="scroll"><table class="mini pay"><thead><tr><th>العضو</th><th>الاشتراك</th><th>الطريقة</th><th>المبلغ</th><th>متى</th></tr></thead><tbody>${D.payments.slice(0, 12).map((p) => `<tr><td>${esc(p.m.name)}</td><td>${D.PLAN[p.plan].name}</td><td>${p.how}</td><td class="n">${D.money(p.amount)}</td><td>${D.agoAr(p.ago)}</td></tr>`).join('')}</tbody></table></div></section>`
  }
  mix(); lists(); if (!still) gsap.from($$('.seg i', v), { flex: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 })
  v.onclick = (e) => { const g = (a) => e.target.closest(`[data-${a}]`)?.dataset[a]; if (g('r')) renew(by(g('r'))); else if (g('w')) compose(by(g('w')), 'renew'); else if (g('m')) openMember(by(g('m'))); else if (e.target.closest('[data-csv]')) csv('malki-payments', ['العضو', 'الاشتراك', 'الطريقة', 'المبلغ', 'قبل كم يوم'], D.payments.map((p) => [p.m.name, D.PLAN[p.plan].name, p.how, p.amount, p.ago])) }
  const off = bus.on('members', () => { mix(); lists(); rev.redraw() }); return () => { off(); v.onclick = null }
}
