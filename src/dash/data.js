// One invented gym, generated the same way every time. Every screen reads from here, so the
// numbers always agree with each other. Replace this file with API calls to go live.
import { CLASSES, DAYS, KINDS, MONTHS, crowd, damascus, hash } from '../shared/data.js'
import { GYM } from '../shared/config.js'

let seed = 20261213
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const pick = (a) => a[Math.floor(rnd() * a.length)], int = (a, b) => a + Math.floor(rnd() * (b - a + 1))
export const DAY = 864e5
export const dateAr = (d, year) => `${d.getDate()} ${MONTHS[d.getMonth()]}${year ? ` ${d.getFullYear()}` : ''}`
export const inDays = (n) => new Date(Date.now() + n * DAY)
export const agoAr = (n) => (n === 0 ? 'اليوم' : n === 1 ? 'أمس' : n === 2 ? 'قبل يومين' : n <= 10 ? `قبل ${n} أيام` : `قبل ${n} يوماً`)
export const leftAr = (n) => (n < 0 ? `انتهى ${agoAr(-n)}` : n === 0 ? 'ينتهي اليوم' : n === 1 ? 'ينتهي غداً' : n === 2 ? 'بعد يومين' : n <= 10 ? `بعد ${n} أيام` : `بعد ${n} يوماً`)
export const hhmm = (h) => `${Math.floor(h) % 12 || 12}:${String(Math.floor((h % 1) * 60 + 1e-6)).padStart(2, '0')} ${h < 12 ? 'ص' : 'م'}`
export const money = (n) => `${Math.round(n).toLocaleString('en-US')} ل.س`

// ── the demo clock: real weekday, evening hour, about one minute every three seconds ──
const real = damascus().day
export const clock = { day: real === 5 ? 4 : real, h: 18 + 40 / 60 }

const F = ['سارة', 'لينا', 'رهف', 'نور', 'هبة', 'ديما', 'رنا', 'آية', 'جودي', 'مايا', 'تالا', 'ليان', 'سلمى', 'يارا', 'لمى', 'حلا', 'ريم', 'ميس', 'غنى', 'شهد', 'دانة', 'روان', 'بتول', 'نغم', 'جنى', 'ريتا', 'لارا', 'هيا', 'مرح', 'زينة', 'رغد', 'سدرة', 'ميرا', 'عبير', 'نسرين']
const M = ['أحمد', 'عمر', 'يزن', 'كرم', 'مجد', 'زين', 'أنس', 'حسام', 'باسل', 'رامي', 'وائل', 'طارق', 'خالد', 'سامي', 'جاد', 'ماهر', 'إياد', 'نبيل', 'فادي', 'قصي', 'علاء', 'بشار', 'محمد', 'علي', 'حسن', 'يوسف', 'مازن', 'غيث', 'نزار', 'أيهم', 'شادي', 'بلال', 'هادي', 'عمار', 'معتز', 'ليث', 'مهند']
const L = ['الأحمد', 'الخطيب', 'الحلبي', 'العلي', 'المصري', 'الشامي', 'حداد', 'النجار', 'قباني', 'العظم', 'مردم', 'الصباغ', 'الحموي', 'دياب', 'سليمان', 'يوسف', 'عيسى', 'البيطار', 'كيالي', 'الرفاعي', 'منصور', 'شحادة', 'زيدان', 'الدمشقي', 'الخياط', 'القاسم', 'الشهابي', 'العطار', 'الحكيم', 'الزين', 'البكري', 'السمان', 'الأيوبي', 'الرفاعي', 'الدباغ', 'القدسي', 'البيطار', 'الكردي', 'الحسن', 'السيد', 'الزعبي', 'العمر', 'الطباع', 'الجابي']
export const PLAN = { week: { name: 'أسبوعي', days: 7, price: 2500 }, month: { name: 'شهري', days: 30, price: 7000 } }
export const PAY = ['نقداً', 'شام كاش', 'سيريتل كاش']
const KEYS = Object.keys(KINDS)

const used = new Set()
// sized for a gym that holds about GYM.capacity people at once
const TOTAL = Math.round(GYM.capacity * 4.4), PAID = TOTAL - 16
export const members = Array.from({ length: TOTAL }, (_, i) => {
  const female = rnd() < 0.46; let name; do name = `${pick(female ? F : M)} ${pick(L)}`; while (used.has(name)); used.add(name)
  const r = rnd(), plan = r < 0.16 ? 'week' : 'month', span = PLAN[plan].days
  const pace = 1 + rnd() * 3.6, joined = int(12, 640)
  // 12 weeks of visits, newest first. Some people fade out; that is what "quiet members" looks for.
  const fade = i % 23 === 5 ? int(8, 20) : 0
  const days = Array.from({ length: 84 }, (_, d) => d > 0 && d < joined && d >= fade && rnd() < pace / 6.4 && (clock.day - (d % 7) + 7) % 7 !== 5)
  return { id: 1001 + i, name, female, plan, joined, pace, days, left: int(8, Math.max(9, span - 1)), frozen: 0, kind: pick(KEYS), team: rnd() < 0.4 ? 'am' : 'pm', tail: String(int(100, 999)), note: '', total: Math.round(Math.min(joined, 300) / 7 * pace * 0.8) + 2 }
})
// twelve memberships end this week, sixteen have already lapsed, five are on hold
members.slice(0, 12).forEach((m, i) => { m.left = [1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 7, 7][i] })
members.slice(PAID).forEach((m) => { m.left = -int(1, 24); for (let d = 0; d < -m.left; d++) m.days[d] = false })
members.slice(60, 65).forEach((m, i) => { m.frozen = 6 + i * 3; for (let d = 0; d < 9; d++) m.days[d] = false })
Object.assign(members[0], { name: 'سارة الأحمد', female: true, plan: 'month', kind: 'cycle', left: 18, joined: 214 }); members[70].left = 1
members.forEach((m, i) => { const at = members.findIndex((x) => x.name === m.name); if (at !== i) m.name += ' أ' })

export const lastVisit = (m) => { const i = m.days.indexOf(true); return i < 0 ? 84 : i }
export const month = (m) => m.days.slice(0, 30).filter(Boolean).length
export const weekly = (m) => +(m.days.slice(0, 28).filter(Boolean).length / 4).toFixed(1)
export const altitude = (m) => Math.min(1150, month(m) * 50)
export function state(m) {
  if (m.frozen) return { id: 'frozen', t: 'مجمّد', icon: 'sn' }
  if (m.left < 0) return { id: 'ended', t: 'منتهٍ', icon: 'x' }
  if (m.left <= 7) return { id: 'soon', t: 'ينتهي قريباً', icon: 'cl' }
  if (lastVisit(m) >= 8) return { id: 'quiet', t: 'يغيب', icon: 'warn' }
  return { id: 'ok', t: 'نشط', icon: 'ck' }
}
export const active = () => members.filter((m) => m.left >= 0)
export const expiring = () => members.filter((m) => m.left >= 0 && m.left <= 7 && !m.frozen).sort((a, b) => a.left - b.left)
export const quiet = () => members.filter((m) => state(m).id === 'quiet').sort((a, b) => lastVisit(b) - lastVisit(a))
export const firstName = (m) => m.name.split(' ')[0]

// ── visits ──
export const HOURS = Array.from({ length: 16 }, (_, i) => i + 7)
const PER = GYM.capacity * 0.0063 // people per crowd point per hour, scaled to the gym's size
const expected = (day, h) => crowd(day, h) * PER
/** Average arrivals for this weekday, hour by hour. */
export const average = (day = clock.day) => HOURS.map((h) => +(expected(day, h) * 0.94).toFixed(1))
export const entries = [] // today, oldest first: {m, at, out}
function arrive(m, at) { m.days[0] = true; const e = { m, at, out: at + 0.85 + rnd() * 0.75 }; entries.push(e); return e }
const pool = members.filter((m) => m.left >= 0 && !m.frozen && state(m).id !== 'quiet').sort((a, b) => hash('p' + a.id) - hash('p' + b.id)); let next = 0
HOURS.forEach((h) => { const n = Math.round(expected(clock.day, h) * (0.92 + hash('n' + h) * 0.24)); for (let i = 0; i < n; i++) { const at = h + (i + rnd()) / n; if (at < clock.h) arrive(pool[next++ % pool.length], at) } })
export const inside = () => entries.filter((e) => e.out > clock.h && e.at <= clock.h)
export const hourly = () => HOURS.map((h) => entries.filter((e) => Math.floor(e.at) === h).length)
export const nextArrival = () => { let m = pool[next++ % pool.length]; return arrive(m, clock.h) }
export const checkIn = (m) => arrive(m, clock.h)

/** Daily totals going back n days (index 0 = yesterday). */
export const history = Array.from({ length: 84 }, (_, i) => {
  const d = i + 1, day = (clock.day - (d % 7) + 7) % 7, base = HOURS.reduce((s, h) => s + expected(day, h), 0)
  return { ago: d, day, n: Math.round(base * (1 - i * 0.0026) * (0.92 + hash('d' + d) * 0.16)) }
})
export const heat = () => [6, 0, 1, 2, 3, 4, 5].map((day) => ({ day, v: HOURS.map((h) => Math.round(expected(day, h) * (0.9 + hash(`${day}/${h}`) * 0.2))) }))
export const retention = [100, 81, 72, 66, 61, 58, 55]

// ── payments ──
export const payments = Array.from({ length: 26 }, (_, i) => { const m = members[(i * 37 + 15) % PAID]; return { m, plan: m.plan, amount: PLAN[m.plan].price, how: PAY[hash('h' + i) < 0.5 ? 0 : hash('h' + i) < 0.84 ? 1 : 2], ago: Math.floor(i / 5) } })
export const revenue = Array.from({ length: 12 }, (_, i) => { const w = 11 - i; return { w, n: Math.round((2030 * PAID * (1 - w * 0.021) * (0.93 + hash('r' + w) * 0.14)) / 500) * 500 } })
export const mix = () => Object.entries(PLAN).map(([id, p]) => ({ id, name: p.name, n: active().filter((m) => m.plan === id).length }))

// ── classes ──
export function roster(c) {
  const list = members.slice(0, PAID).filter((m) => (!c.ladies || m.female) && !m.frozen).sort((a, b) => hash(c.id + a.id) - hash(c.id + b.id))
  return (c.roster ??= list.slice(0, c.cap - c.free).map((m) => ({ m, here: false })))
}
export const todays = () => CLASSES.filter((c) => c.day === clock.day)
export const fillBy = () => KEYS.map((k) => { const l = CLASSES.filter((c) => c.kind === k), cap = l.reduce((s, c) => s + c.cap, 0), n = l.reduce((s, c) => s + c.cap - c.free, 0); return { k, name: KINDS[k].name, p: Math.round((n / cap) * 100), n, cap } })
export const teams = () => [['am', 'فريق الصباح'], ['pm', 'فريق المساء']].map(([id, name]) => { const l = active().filter((m) => m.team === id); return { id, name, size: l.length, avg: Math.round(l.reduce((s, m) => s + altitude(m), 0) / l.length) } })

export const todayText = () => { const d = new Date(); while (d.getDay() !== clock.day) d.setDate(d.getDate() - 1); return `${DAYS[clock.day]} ${dateAr(d, true)}` }
export const CAP = GYM.capacity
export const PAID_N = PAID
export { CLASSES, DAYS, KINDS }
