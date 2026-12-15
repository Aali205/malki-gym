// Small SVG charts drawn at real pixel size, right to left. Every chart has a hover layer and a table twin.
import gsap from 'gsap'
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const NS = (w, h, inner, label) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${inner}</svg>`

let tip
export function tooltip(el, text) { // text: element → html
  tip ??= document.body.appendChild(Object.assign(document.createElement('div'), { className: 'tip', role: 'status', popover: 'manual' }))
  // a popover sits in the top layer, so it also shows above an open member file
  const show = (t) => { if (!tip.classList.contains('on')) { if (tip.matches(':popover-open')) tip.hidePopover(); tip.showPopover() } tip.innerHTML = text(t); const b = t.getBoundingClientRect(), w = tip.offsetWidth; tip.style.translate = `${Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2))}px ${Math.max(8, b.top - tip.offsetHeight - 8)}px`; tip.classList.add('on') }
  const hide = () => tip.classList.remove('on')
  el.addEventListener('pointerover', (e) => { const t = e.target.closest('[data-i]'); t ? show(t) : hide() }); el.addEventListener('pointerleave', hide)
  el.addEventListener('focusin', (e) => e.target.closest('[data-i]') && show(e.target.closest('[data-i]'))); el.addEventListener('focusout', hide)
}
export const hideTip = () => tip?.classList.remove('on')

const nice = (m) => { const p = 10 ** Math.floor(Math.log10(m)), k = m / p; return [1, 1.2, 2, 4, 6, 8, 10].find((s) => k <= s) * p }
const grid = (w, h, max, pad, fmt = (v) => v) => Array.from({ length: 5 }, (_, i) => { const v = (max / 4) * i, y = h - pad.b - ((h - pad.b - pad.t) * i) / 4; return `<line x1="${pad.l}" x2="${w - pad.r}" y1="${y}" y2="${y}" class="${i ? 'grid' : 'base'}"/><text x="${w - pad.r + 8}" y="${y + 4}" class="ax" text-anchor="start">${fmt(v)}</text>` }).join('')
const bar = (x, y, w, h) => { const r = Math.min(4, w / 2, h); return h < 0.5 ? '' : `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z` }

/** Columns, optionally with a comparison line and one highlighted column. rows: [{label, v, ref?, off?}] */
export function columns(el, { rows, h = 250, hi = -1, tipText, fmt, label, every = 1, refName, partial }) {
  const w = el.clientWidth || 600, pad = { t: 14, r: 44, b: 28, l: 4 }, max = nice(Math.max(...rows.map((r) => Math.max(r.v, r.ref ?? 0))) * 1.04)
  const step = (w - pad.l - pad.r) / rows.length, bw = Math.min(24, step - Math.max(2, step * 0.28)), X = (i) => w - pad.r - (i + 0.5) * step, Y = (v) => h - pad.b - ((h - pad.b - pad.t) * v) / max
  const line = refName ? `<path class="ref" pathLength="1" d="M${rows.map((r, i) => `${X(i)} ${Y(r.ref)}`).join('L')}"/>` : ''
  el.innerHTML = NS(w, h, grid(w, h, max, pad, fmt) + rows.map((r, i) => `<path class="col ${i === hi ? 'hi' : ''} ${i === partial ? 'part' : ''}" d="${bar(X(i) - bw / 2, Y(r.v), bw, h - pad.b - Y(r.v))}"/>${i % every ? '' : `<text x="${X(i)}" y="${h - 8}" class="ax" text-anchor="middle">${r.label}</text>`}`).join('') + line + rows.map((_, i) => `<rect data-i="${i}" tabindex="0" x="${X(i) - step / 2}" y="${pad.t}" width="${step}" height="${h - pad.t - pad.b}" class="hit"/>`).join(''), label)
  tooltip(el, (t) => tipText(rows[t.dataset.i]))
  // one column can grow on its own when somebody walks in; the rest of the chart stays still
  el.bump = (i, v) => { const p = el.querySelectorAll('.col')[i], o = { v: rows[i].v }; rows[i].v = v; if (p) gsap.to(o, { v, duration: still ? 0 : 0.6, ease: 'expo.out', onUpdate: () => p.setAttribute('d', bar(X(i) - bw / 2, Y(o.v), bw, h - pad.b - Y(o.v))) }) }
  if (!still) { gsap.from(el.querySelectorAll('.col'), { scaleY: 0, transformOrigin: 'bottom', duration: 0.8, ease: 'expo.out', stagger: 0.02 }); if (line) gsap.fromTo(el.querySelector('.ref'), { strokeDasharray: '1 1', strokeDashoffset: -1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', delay: 0.25, clearProps: 'strokeDasharray,strokeDashoffset' }) }
}

/** One line with a soft area. rows oldest → newest; time runs right to left like the rest of the page. */
export function line(el, { rows, h = 240, tipText, fmt, label, every = 1, min = 0, max: top, end }) {
  const w = el.clientWidth || 600, pad = { t: 22, r: 44, b: 28, l: 14 }, max = top ?? nice(Math.max(...rows.map((r) => r.v)) * 1.02), n = rows.length
  const X = (i) => w - pad.r - 8 - (i * (w - pad.r - pad.l - 16)) / (n - 1), Y = (v) => h - pad.b - ((h - pad.b - pad.t) * (v - min)) / (max - min), d = `M${rows.map((r, i) => `${X(i).toFixed(1)} ${Y(r.v).toFixed(1)}`).join('L')}`, e = n - 1, step = X(0) - X(1)
  el.innerHTML = NS(w, h, grid(w, h, max, pad, fmt) + `<path class="area" d="${d}V${h - pad.b}H${X(0)}Z"/><path class="line" pathLength="1" d="${d}"/>` + rows.map((r, i) => (i % every ? '' : `<text x="${X(i)}" y="${h - 8}" class="ax" text-anchor="middle">${r.label}</text>`)).join('') + `<circle class="dot" cx="${X(e)}" cy="${Y(rows[e].v)}" r="5"/><text x="${X(e) - 2}" y="${Y(rows[e].v) - 12}" class="val" text-anchor="${'middle'}">${end ?? rows[e].v}</text>` + rows.map((r, i) => `<g data-i="${i}" tabindex="0" class="pt"><rect x="${X(i) - step / 2}" y="${pad.t}" width="${step}" height="${h - pad.t - pad.b}" class="hit"/><line x1="${X(i)}" x2="${X(i)}" y1="${pad.t}" y2="${h - pad.b}"/><circle cx="${X(i)}" cy="${Y(r.v)}" r="5"/></g>`).join(''), label)
  tooltip(el, (t) => tipText(rows[t.dataset.i]))
  if (!still) { gsap.fromTo(el.querySelector('.line'), { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' }); gsap.from(el.querySelectorAll('.area,.dot,.val'), { opacity: 0, duration: 0.6, delay: 0.8 }) }
}

export function spark(values, w = 108, h = 34) {
  const max = Math.max(...values), min = Math.min(...values), X = (i) => w - 4 - (i * (w - 8)) / (values.length - 1), Y = (v) => h - 5 - ((h - 10) * (v - min)) / (max - min || 1), e = values.length - 1
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M${values.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L')}"/><circle cx="${X(e)}" cy="${Y(values[e])}" r="3.5"/></svg>`
}
/** Weekday × hour map. One hue, darker = busier. */
export function heatmap(el, { rows, cols, tipText, label }) {
  const max = Math.max(...rows.flatMap((r) => r.v))
  el.innerHTML = `<div class="heat" style="--n:${cols.length}" role="img" aria-label="${label}"><span></span>${cols.map((c, i) => `<small>${i % 2 ? '' : c}</small>`).join('')}${rows.map((r, y) => `<b>${r.label}</b>${r.v.map((v, x) => `<i data-i="${y},${x}" tabindex="0" style="--v:${(v / max).toFixed(3)}"></i>`).join('')}`).join('')}</div>`
  tooltip(el, (t) => { const [y, x] = t.dataset.i.split(','); return tipText(rows[y], +x) })
  if (!still) gsap.from(el.querySelectorAll('i'), { scale: 0, duration: 0.5, ease: 'back.out(1.4)', stagger: { grid: [rows.length, cols.length], from: 'start', amount: 0.5 }, clearProps: 'all', onComplete() { el.querySelectorAll('i').forEach((i) => { const [y, x] = i.dataset.i.split(','); i.style.setProperty('--v', (rows[y].v[x] / max).toFixed(3)) }) } })
}
/** Number that counts up the first time it is shown, then rolls to each new value. */
export function count(el, to, fmt = (v) => Math.round(v).toLocaleString('en-US')) {
  const from = +(el.dataset.v ?? 0); el.dataset.v = to; if (still || from === to) { el.textContent = fmt(to); return }
  const o = { v: from }; gsap.to(o, { v: to, duration: from ? 0.5 : 1.1, ease: 'expo.out', onUpdate: () => (el.textContent = fmt(o.v)) })
}
/** Card with a chart/table switch. draw(el) paints the chart; table = {head, rows}. */
export function chartCard(host, { title, note = '', legend = '', draw, table, cls = '' }) {
  const s = document.createElement('section'); s.className = `card ${cls}`
  s.innerHTML = `<header><div><h2>${title}</h2>${note ? `<p>${note}</p>` : ''}</div><button class="swap" type="button" aria-pressed="false">جدول</button></header>${legend ? `<div class="legend">${legend}</div>` : ''}<div class="plot"></div>`
  host.append(s); const plot = s.querySelector('.plot'), b = s.querySelector('.swap'); let tab = false
  const paint = () => { if (tab) { const t = table(); plot.innerHTML = `<div class="scroll"><table class="mini"><thead><tr>${t.head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` } else draw(plot) }
  b.onclick = () => { tab = !tab; b.textContent = tab ? 'رسم' : 'جدول'; b.setAttribute('aria-pressed', tab); paint() }
  requestAnimationFrame(paint); s.redraw = () => !tab && paint(); return s
}
