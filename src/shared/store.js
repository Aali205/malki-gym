// Website and dashboard share bookings through localStorage, so a booking made on the
// site shows up on an open dashboard at once. Swap these three functions for API calls later.
const KEY = 'malki.bookings'
const bus = 'BroadcastChannel' in window ? new BroadcastChannel('malki') : null

export function bookings() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? [] } catch { return [] }
}
export function addBooking(b) {
  const item = { id: Date.now().toString(36), at: Date.now(), ...b }
  try { localStorage.setItem(KEY, JSON.stringify([item, ...bookings()].slice(0, 60))) } catch { /* private mode */ }
  bus?.postMessage(item)
  return item
}
export function onBooking(fn) {
  if (bus) bus.onmessage = (e) => fn(e.data)
}
