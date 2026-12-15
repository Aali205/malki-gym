const PATHS = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3M21 14v7h-7v-2"/>',
  mt: '<path d="M2 20l7-12 4 6 3-4 6 10z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  ck: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  cl: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  bk: '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5L9 9h6l3.5 7.5M9 9l3.5 7.5h-7M14 6h2.5"/>',
  db: '<path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/>',
  wa: '<path d="M4 20l1.3-4A8.2 8.2 0 1 1 8.2 19z"/><path d="M9 9c0 3.5 2.5 6 6 6l.8-1.8-2-1-1 .8c-1-.4-1.8-1.2-2.2-2.2l.8-1-1-2z"/>',
  sn: '<path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10"/>',
  fam: '<circle cx="8" cy="8" r="3.5"/><circle cx="17" cy="10" r="2.5"/><path d="M2 20c.5-4 3-6 6-6s5.5 2 6 6M15 15c3 0 5 1.5 5.5 5"/>',
  up: '<path d="M4 17l6-6 4 4 6-8M15 7h5v5"/>',
  ar: '<path d="M15 5l-7 7 7 7"/>',
  wf: '<path d="M2 2l20 20M5 12.5a10 10 0 0 1 4-2.3M2 9a15 15 0 0 1 5-3M12 5c4 0 7.5 1.5 10 4M15 11.5c1.500.4 3 1 4 2M8.5 16a5 5 0 0 1 7 0M12 20h.01"/>',
  w: '<circle cx="12" cy="8" r="5"/><path d="M12 13v8M9 18h6"/>',
  st: '<path d="M12 3l2.7 5.7 6.300.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="3"/><circle cx="12" cy="12" r="3"/>',
  s: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  gr: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  menu: '<path d="M4 8h16M4 16h16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  dl: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  moon: '<path d="M20 14.5A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  door: '<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M15 12v1"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V6a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h2"/>',
  find: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
  chart: '<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M3 15h18M10 10v10"/>',
  fire: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500.5 1.500 1.500 2 2.500 2C11 9 10.500 6 12 3z"/>',
  warn: '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>',
}

export const icon = (name, size = 20, width = 1.8) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${PATHS[name]}</svg>`

/** The pyramid mark. Colours come from CSS: currentColor for the lattice, --mark for the frame. */
export const mark = (size = 28) =>
  `<svg aria-hidden="true" width="${size}" height="${size * .9}" viewBox="0 0 40 36" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M20 2L38 33H2z" stroke="var(--mark, #5b86ff)" stroke-width="2.6"/><g stroke="currentColor" stroke-width="1.4"><path d="M20 9.500L32 30H8z"/><path d="M16 16.400L24 30M12 23.200L16 30M24 16.400L16 30M28 23.200L24 30"/></g></svg>`
export const logo = (size = 26) => `<span class="logo" dir="ltr" role="img" aria-label="Malki Gym"><span>MALKI</span>${mark(size)}<span>GYM</span></span>`
