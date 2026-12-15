import gsap from 'gsap'
import { icon } from '../../shared/icons.js'
import { hour } from '../../shared/data.js'
import * as D from '../data.js'
import { chartCard, heatmap, line, still } from '../charts.js'
import { $, $$, csv } from '../ui.js'

export default function reports(v) {
  let weeks = 12
  v.innerHTML = `<div class="tools"><div class="chips" data-r>${[4, 8, 12].map((n) => `<button type="button" class="chip" data-n="${n}" aria-pressed="${n === weeks}">آخر ${n} ${n > 10 ? 'أسبوعاً' : 'أسابيع'}</button>`).join('')}</div><span class="sp"></span><button class="btn ghost" type="button" data-print>${icon('table', 19)}اطبع</button><button class="btn" type="button" data-csv>${icon('dl', 19)}نزّل Excel</button></div><section class="card say" data-say></section><div class="g-2" data-a></div><div data-b></div><div class="g-2" data-c></div>`
  const all = Array.from({ length: 12 }, (_, i) => { const w = 11 - i, d = D.history.slice(w * 7, w * 7 + 7); return { w, v: d.reduce((s, x) => s + x.n, 0), from: D.inDays(-(w * 7 + 7)) } }), data = () => all.slice(-weeks)
  const wk = (r) => `أسبوع ${D.dateAr(r.from)}`
  const a = chartCard($('[data-a]', v), { title: 'الزيارات كل أسبوع', draw: (el) => line(el, { rows: data().map((r) => ({ ...r, label: `${r.from.getDate()}/${r.from.getMonth() + 1}` })), every: weeks > 8 ? 2 : 1, label: 'عدد الزيارات كل أسبوع', tipText: (r) => `<b>${wk(r)}</b>${r.v.toLocaleString('en-US')} زيارة`, end: data().at(-1).v.toLocaleString('en-US') }), table: () => ({ head: ['الأسبوع', 'الزيارات'], rows: [...data()].reverse().map((r) => [wk(r), r.v.toLocaleString('en-US')]) }) })
  chartCard($('[data-a]', v), { title: 'كم عضواً يبقى؟', note: 'من كل 100 عضو جديد، من بقي بعد كل شهر', draw: (el) => line(el, { rows: D.retention.map((n, i) => ({ v: n, label: i ? `شهر ${i}` : 'البداية' })), max: 100, fmt: (x) => `${x}%`, end: `${D.retention.at(-1)}%`, label: 'نسبة الأعضاء الباقين شهراً بعد شهر', tipText: (r) => `<b>${r.label}</b>بقي ${r.v}%` }), table: () => ({ head: ['بعد', 'بقي'], rows: D.retention.map((n, i) => [i ? `شهر ${i}` : 'البداية', `${n}%`]) }) })
  const H = D.heat(), cols = D.HOURS.map(hour)
  chartCard($('[data-b]', v), { title: 'متى يزدحم النادي', note: 'متوسط الداخلين في كل ساعة', draw: (el) => heatmap(el, { rows: H.map((r) => ({ label: D.DAYS[r.day], v: r.v })), cols, label: 'متوسط الداخلين لكل يوم وساعة', tipText: (r, x) => `<b>${r.label} ${cols[x]}</b>${r.v[x] ? `${r.v[x]} داخلاً` : 'مغلق'}` }), legend: '<span class="ramp">أهدأ<i></i>أكثر ازدحاماً</span>', table: () => ({ head: ['اليوم', ...cols], rows: H.map((r) => [D.DAYS[r.day], ...r.v]) }) })
  const fill = D.fillBy().sort((x, y) => y.p - x.p)
  $('[data-c]', v).innerHTML = `<section class="card"><header><div><h2>امتلاء الحصص</h2><p>نسبة الأماكن المحجوزة هذا الأسبوع</p></div></header><ul class="hb">${fill.map((f) => `<li><b>${f.name}</b><div class="meter"><i style="width:${f.p}%"></i></div><span class="num">${f.p}%</span><small>${f.n} من ${f.cap}</small></li>`).join('')}</ul></section><section class="card idea"><header><h2>ما الذي تفعله بهذه الأرقام</h2></header><ol></ol></section>`
  const tot = H.map((r) => ({ d: r.day, n: r.v.reduce((s, x) => s + x, 0) })).filter((r) => r.d !== 5).sort((x, y) => x.n - y.n)
  const noon = H.filter((r) => r.day !== 5).reduce((s, r) => s + r.v[6], 0) / 6
  $('.idea ol', v).innerHTML = [`<b>${D.DAYS[tot[0].d]} أهدأ أيام الأسبوع.</b> جرّب فيه «يوم الصديق»: كل عضو يدخل معه ضيفاً مجاناً.`, `<b>الساعة 1 ظهراً لا يدخل إلا ${Math.round(noon)} تقريباً.</b> اشتراك نهاري أرخص يملأ ساعات فارغة أصلاً.`, `<b>${fill.at(-1).name} أقل الحصص امتلاءً.</b> أرسل دعوة لمن يحضرون ${fill[0].name} من شاشة الرسائل.`, `<b>أكثر من يغادر يغادر في الشهر الأول.</b> رسالة في اليوم العاشر أرخص من إعلان لعضو جديد.`].map((t) => `<li><p>${t}</p></li>`).join('')
  const say = () => { const d = data(), x = d[0].v, y = d.at(-1).v, p = Math.round(((y - x) / x) * 100); $('[data-say]', v).innerHTML = `<p>الزيارات <b>${p >= 0 ? 'ارتفعت' : 'انخفضت'} ${Math.abs(p)}%</b> خلال آخر ${weeks} ${weeks > 10 ? 'أسبوعاً' : 'أسابيع'}، وأكثر الساعات ازدحاماً هي <b>6 مساءً</b>.</p>` }
  say(); if (!still) gsap.from($$('.hb i', v), { scaleX: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 })
  v.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { weeks = +b.dataset.n; $$('[data-n]', v).forEach((x) => x.setAttribute('aria-pressed', x === b)); a.redraw(); say() } else if ('print' in b.dataset) print(); else if ('csv' in b.dataset) csv('malki-visits', ['الأسبوع', 'الزيارات'], data().map((r) => [wk(r), r.v])) }
  return () => (v.onclick = null)
}
