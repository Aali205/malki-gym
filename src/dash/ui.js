import gsap from 'gsap'
import { icon } from '../shared/icons.js'
import { daysAr } from '../shared/data.js'
import { wa } from '../shared/config.js'
import { still } from './charts.js'
import * as D from './data.js'

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const go = (k) => (location.hash = k)
export const av = (m) => `<span class="av" style="--a:${(m.id ? String(m.id).charCodeAt(String(m.id).length - 1) : 1) % 5}">${esc(m.name.trim()[0])}</span>`
export const tag = (m) => { const s = D.state(m); return `<span class="tag ${s.id}">${icon(s.icon, 14, 2.4)}${s.t}</span>` }
export const PHONE = (m) => `09•• ••• ${m.tail}`

const map = {}
export const bus = { on(k, f) { (map[k] ??= new Set()).add(f); return () => map[k].delete(f) }, emit(k, v) { map[k]?.forEach((f) => f(v)) } }

export function toast(title, text = '', i = 'ck', ms = 4500) {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<span>${icon(i, 20, 2.2)}</span><div><b>${title}</b>${text ? `<p>${esc(text)}</p>` : ''}</div>`
  const box = $('#toasts'); box.append(t); box.popover = 'manual'; if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); if (!still) gsap.from(t, { x: -60, opacity: 0, duration: 0.55, ease: 'expo.out' })
  setTimeout(() => (still ? t.remove() : gsap.to(t, { x: -40, opacity: 0, duration: 0.3, onComplete: () => t.remove() })), ms)
}
export function popup(title, html, after) {
  const d = $('#pop'); d.innerHTML = `<header><h2 id="pop-t">${title}</h2><button class="ic" type="button" data-x aria-label="إغلاق">${icon('x', 18, 2.2)}</button></header><div class="pop-in">${html}</div>`
  if (!d.open) d.showModal(); after?.(d); return d
}

export const TEMPLATES = {
  miss: ['اشتقنا لك', (m) => `مرحباً ${D.firstName(m)}، لم نرك في النادي منذ ${m.name[0] === '{' ? 'مدة' : daysAr(D.lastVisit(m))}. حصتك القادمة علينا، متى تحب أن نحجز لك؟`],
  renew: ['تذكير بالتجديد', (m) => `مرحباً ${D.firstName(m)}، اشتراكك ${m.left < 0 ? 'انتهى' : m.name[0] === '{' ? 'ينتهي هذا الأسبوع' : `ينتهي ${D.leftAr(m.left).replace('ينتهي ', '')}`}. يمكنك التجديد عند الاستقبال أو عبر شام كاش، ويبقى تقدّمك على قاسيون كما هو.`],
  bday: ['كل عام وأنت بخير', (m) => `كل عام وأنت بخير يا ${D.firstName(m)}. لك عندنا قهوة من الكافيه في زيارتك القادمة.`],
  classes: ['دعوة إلى حصة', (m) => `مرحباً ${D.firstName(m)}، فُتحت أماكن جديدة في حصة ${D.KINDS[m.kind].name} هذا الأسبوع. تحب أن نحجز لك مكاناً؟`],
}
/** Write one WhatsApp message. Nothing is sent from here: it opens WhatsApp with the text ready. */
export function compose(m, kind = 'miss') {
  popup(`رسالة إلى ${esc(D.firstName(m))}`, `<div class="chips">${Object.entries(TEMPLATES).map(([k, [t]]) => `<button type="button" class="chip" data-k="${k}">${t}</button>`).join('')}</div><textarea rows="5" aria-label="نص الرسالة"></textarea><a class="btn green wide" target="_blank" rel="noopener" data-x>${icon('wa', 21)}افتح في واتساب</a><p class="note">تُفتح الرسالة جاهزة في واتساب، وأنت من يضغط إرسال.</p>`, (d) => {
    const t = $('textarea', d), a = $('a', d), set = (k) => { t.value = TEMPLATES[k][1](m); $$('.chip', d).forEach((c) => c.setAttribute('aria-pressed', c.dataset.k === k)); t.oninput() }
    t.oninput = () => (a.href = wa(t.value)); $$('.chip', d).forEach((c) => (c.onclick = () => set(c.dataset.k))); set(kind)
  })
}
export function csv(name, head, rows) {
  const b = new Blob(['﻿' + [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: `${name}.csv` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('نُزّل الملف', `${name}.csv، ويفتح في Excel`, 'dl')
}
