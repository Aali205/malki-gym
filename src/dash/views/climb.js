import gsap from 'gsap'
import { visitsAr, hash } from '../../shared/data.js'
import { icon } from '../../shared/icons.js'
import * as D from '../data.js'
import { still, tooltip } from '../charts.js'
import { $, $$, av, compose, esc } from '../ui.js'
import { openMember } from '../member.js'

const W = 1000, H = 430, TOP = 1150, Y = (m) => H - 26 - (m / TOP) * (H - 74)
const RIDGE = [[0, 400], [120, 350], [230, 300], [330, 262], [420, 176], [470, 118], [520, 48], [560, 92], [620, 138], [690, 214], [780, 286], [880, 340], [1000, 400]]
const edge = (y, left) => { const s = left ? RIDGE.slice(0, 7) : RIDGE.slice(6).reverse(); for (let i = 1; i < s.length; i++) if (y >= s[i][1]) { const [a, b] = [s[i - 1], s[i]], k = (y - b[1]) / (a[1] - b[1] || 1); return b[0] + (a[0] - b[0]) * Math.min(1, Math.max(0, k)) } return 520 }

export default function climb(v) {
  // every dot is a member, at the height their visits have earned this month
  const rows = {}; D.active().forEach((m) => (rows[D.altitude(m)] ??= []).push(m))
  const dots = Object.entries(rows).flatMap(([a, l]) => { const y = Y(+a), L = edge(y, true) + 14, R = edge(y, false) - 14, n = l.length; return l.sort((p, q) => hash('c' + p.id) - hash('c' + q.id)).map((m, i) => ({ m, a: +a, x: n === 1 ? (L + R) / 2 : L + ((i + 0.5) * (R - L)) / n, y: y - (n > 30 ? (i % 2) * 11 : 0) })) })
  const top = D.active().map((m) => [m, D.altitude(m)]).sort((a, b) => b[1] - a[1] || b[0].total - a[0].total), T = D.teams()
  v.innerHTML = `<section class="card mt"><header><div><h2>أين وصل الأعضاء على قاسيون هذا الشهر</h2><p>كل زيارة 50 متراً، وكل نقطة عضو. مرّر فوقها لتعرف من هو.</p></div><div class="legend"><span><i class="k1 r"></i>فريق المساء</span><span><i class="k2 r"></i>فريق الصباح</span></div></header>
    <div class="mt-in"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="توزّع الأعضاء على ارتفاعات جبل قاسيون"><path d="M${RIDGE.map((p) => p.join(' ')).join('L')}V${H}H0Z" class="rock"/><path d="M520 48L560 92 620 138 690 214 780 286 880 340 1000 400V${H}H600L640 330 560 230 590 150Z" class="rock2"/>${[250, 600, 1150].map((a) => `<g class="lv"><line x1="0" x2="${W}" y1="${Y(a)}" y2="${Y(a)}"/><text x="${W - 4}" y="${Y(a) - 7}" text-anchor="start">${a.toLocaleString('en-US')} م</text></g>`).join('')}${dots.map((d, i) => `<circle data-i="${i}" cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="4.6" class="${d.m.team}"/>`).join('')}</svg></div></section>
    <div class="g-2"><section class="card"><header><div><h2>هرم القوة</h2><p>الأعلى ارتفاعاً هذا الشهر</p></div></header><div class="tiers">${[[0, 1], [1, 3], [3, 6], [6, 10]].map(([a, b]) => `<div>${top.slice(a, b).map(([m, h]) => `<button type="button" data-m="${m.id}">${av(m)}<b>${esc(D.firstName(m))}</b><small class="num">${h.toLocaleString('en-US')} م</small></button>`).join('')}</div>`).join('')}</div></section>
    <section class="card"><header><div><h2>الصباح ضدّ المساء</h2><p>متوسط ارتفاع العضو في كل فريق</p></div></header><div class="race">${T.map((t) => `<div class="${t.id}"><p><b>${t.name}</b><small>${t.size} عضواً</small><span class="num">${t.avg} م</span></p><div class="meter"><i style="width:${(t.avg / TOP) * 100}%"></i></div></div>`).join('')}</div><h3 class="sub">قريبون من مكافأة</h3><ul class="rows">${top.filter(([, h]) => h === 550 || h === 200).slice(0, 3).map(([m, h]) => `<li><button type="button" data-m="${m.id}">${av(m)}<span><b>${esc(m.name)}</b><small>زيارة واحدة وتصل إلى ${h + 50} م</small></span></button><button class="btn sm green" type="button" data-w="${m.id}">${icon('wa', 18)}شجّعه</button></li>`).join('')}</ul></section></div>`
  const box = $('.mt-in', v); box.scrollLeft = (box.clientWidth - box.scrollWidth) / 2 // phones open on the summit
  const svg = $('.mt svg', v); tooltip(svg, (t) => { const d = dots[t.dataset.i]; return `<b>${esc(d.m.name)}</b>${d.a.toLocaleString('en-US')} م، ${visitsAr(d.a / 50)}` })
  if (!still) { gsap.from($$('circle', svg), { attr: { cy: H + 12 }, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: { amount: 0.9, from: 'random' } }); gsap.from($$('.tiers > div', v), { scale: 0.7, opacity: 0, duration: 0.7, ease: 'expo.out', stagger: 0.1, delay: 0.2 }); gsap.from($$('.race i', v), { scaleX: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12 }) }
  v.onclick = (e) => { const c = e.target.closest('circle[data-i]'), m = e.target.closest('[data-m]'), w = e.target.closest('[data-w]'); if (c) openMember(dots[c.dataset.i].m); else if (w) compose(D.members.find((x) => x.id === +w.dataset.w), 'classes'); else if (m) openMember(D.members.find((x) => x.id === +m.dataset.m)) }
  return () => (v.onclick = null)
}
