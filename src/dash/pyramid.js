/** The entrance pyramid as a counter: n rows hold n² small triangles, one per person. Ordered top → bottom. */
export function pyramid(n = 7) {
  const s = 60, hh = s * 0.82, W = n * s, g = 2.2, out = []
  for (let r = 0; r < n; r++) for (let i = 0; i < 2 * r + 1; i++) {
    const up = i % 2 === 0, x = W / 2 - ((r + 1) * s) / 2 + (i * s) / 2, y = r * hh
    const p = up ? [[x + s / 2, y + g * 1.4], [x + s - g * 1.3, y + hh - g], [x + g * 1.3, y + hh - g]] : [[x + g * 1.3, y + g], [x + s - g * 1.3, y + g], [x + s / 2, y + hh - g * 1.4]]
    out.push(`<path class="py" d="M${p.map((q) => q.map((v) => v.toFixed(1))).join('L')}Z"/>`)
  }
  return `<svg class="pyr" viewBox="-14 -12 ${W + 28} ${n * hh + 30}" aria-hidden="true"><path class="pyr-f" d="M${W / 2} -7L${W + 9} ${n * hh + 4}H-9Z"/><g>${out.join('')}</g><path class="pyr-n" d="M-12 ${n * hh + 11}H${W + 12}"/></svg>`
}
