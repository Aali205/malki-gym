import { GYM } from './config.js'

export const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
export const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول']

export const KINDS = {
  cycle: { name: 'دراجات داخلية', short: 'دراجات', bg: '#1f4fe0', fg: '#fff', cap: 24, mins: 45, img: 'cycle.jpg' },
  strength: { name: 'قوة وحديد', short: 'حديد', bg: '#101824', fg: '#fff', cap: 16, mins: 60, img: 'strength.jpg' },
  pilates: { name: 'بيلاتس', short: 'بيلاتس', bg: '#8fc3da', fg: '#0a0e15', cap: 14, mins: 50, img: 'pilates.jpg' },
  combat: { name: 'فنون قتالية', short: 'قتالية', bg: '#ffc27a', fg: '#101824', cap: 18, mins: 60, img: 'bag.jpg' },
  cross: { name: 'كروس فت', short: 'كروس فت', bg: '#cfdae3', fg: '#101824', cap: 16, mins: 45, img: 'kettle.jpg' },
}

export const SLOTS = [[9, 0], [12, 0], [17, 30], [19, 0]]
export const CLASS_DAYS = [6, 0, 1, 2, 3, 4] // Saturday → Thursday
// Sample timetable: [kind, coach, free places, ladies only]
const T = {
  6: [['pilates', 'رنا', 8], ['strength', 'سامر', 5], ['cycle', 'رامي', 3], ['combat', 'كرم', 6]],
  0: [['strength', 'سامر', 9], ['pilates', 'رنا', 2, 1], ['cross', 'كرم', 7], ['cycle', 'رامي', 15]],
  1: [['pilates', 'رنا', 6, 1], ['cross', 'كرم', 4], ['cycle', 'لين', 8, 1], ['strength', 'سامر', 5]],
  2: [['strength', 'لين', 7], ['pilates', 'رنا', 3], ['combat', 'كرم', 9], ['cycle', 'رامي', 0]],
  3: [['cycle', 'رامي', 10], ['strength', 'سامر', 6], ['pilates', 'رنا', 4, 1], ['cross', 'كرم', 8]],
  4: [['pilates', 'رنا', 5], ['cycle', 'لين', 7, 1], ['strength', 'سامر', 2], ['combat', 'كرم', 11]],
}
export const CLASSES = CLASS_DAYS.flatMap((day) =>
  T[day].map(([kind, coach, free, ladies], slot) => ({
    id: `${day}-${slot}`, day, slot, time: SLOTS[slot], kind, coach, free, ladies: !!ladies, cap: KINDS[kind].cap,
  })),
)

/** Clock in Damascus, whatever the visitor's own timezone is. */
export function damascus(date = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: GYM.timezone, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(date).map((x) => [x.type, x.value]),
  )
  return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h: +p.hour + +p.minute / 60 }
}

export const clock = ([h, m = 0], short = false) => {
  const s = `${h % 12 || 12}:${String(m).padStart(2, '0')}`
  return `${s} ${short ? (h < 12 ? 'ص' : 'م') : h < 12 ? 'صباحاً' : h < 17 ? 'ظهراً' : 'مساءً'}`
}
export const hour = (h) => `${h % 12 || 12} ${h < 12 ? 'ص' : 'م'}`

/** Arabic count for places: مكان، مكانان، 3 أماكن، 11 مكاناً */
export const places = (n) =>
  n === 0 ? 'مكتملة' : n === 1 ? 'مكان واحد' : n === 2 ? 'مكانان' : n <= 10 ? `${n} أماكن` : `${n} مكاناً`
export const plural = (n, [one, two, few, many]) => (n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`)
export const daysAr = (n) => plural(n, ['يوم واحد', 'يومان', 'أيام', 'يوماً'])
export const visitsAr = (n) => (n === 0 ? 'لا زيارات' : plural(n, ['زيارة واحدة', 'زيارتان', 'زيارات', 'زيارة']))

export function status(now = damascus()) {
  const [a, b] = GYM.hours[now.day]
  if (now.h >= a && now.h < b) return { open: true, text: `مفتوح الآن حتى ${clock([b])}` }
  const d = now.h < a ? now.day : (now.day + 1) % 7
  return { open: false, text: `مغلق الآن، يفتح ${d === now.day ? 'اليوم' : 'غداً'} ${clock([GYM.hours[d][0]])}` }
}

/** Typical crowd (% of capacity) for an hour. Sample curve until the door system feeds it. */
const CURVE = [18, 34, 52, 41, 24, 20, 16, 22, 30, 58, 84, 91, 73, 46, 22, 10]
export function crowd(day, h) {
  const [a, b] = GYM.hours[day]
  if (h < a || h >= b) return 0
  const base = CURVE[Math.max(0, Math.min(15, Math.floor(h) - 7))]
  return Math.round(base * [1, .95, 1.06, .9, .82, .6, .88][day])
}
export const crowdWord = (p) => (p < 35 ? 'هادئ' : p < 65 ? 'متوسط' : 'مزدحم')

export function nextClass(kind, now = damascus()) {
  return CLASSES.filter((c) => c.kind === kind && c.free > 0)
    .map((c) => {
      let d = (c.day - now.day + 7) % 7
      if (d === 0 && c.time[0] + c.time[1] / 60 <= now.h) d = 7
      return { ...c, inDays: d }
    })
    .sort((a, b) => a.inDays - b.inDays || a.slot - b.slot)[0]
}
export const dayWord = (c) => (c.inDays === 0 ? 'اليوم' : c.inDays === 1 ? 'غداً' : DAYS[c.day])

/** Bikes already taken in a class: stable for the same class, and as many as the timetable says. */
export function takenBikes(c) {
  const want = c.cap - c.free
  const order = Array.from({ length: 24 }, (_, i) => i + 1).sort((a, b) => hash(c.id + a) - hash(c.id + b))
  return new Set(order.slice(0, want))
}
export const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h ^ (h >>> 13)) >>> 0) / 4294967296 }
export const BIKE_ROWS = [5, 6, 7, 6]
