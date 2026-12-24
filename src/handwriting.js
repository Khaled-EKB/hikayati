/**
 * Finds the line a pen would follow to write `text` where `box` shows it: for every step across
 * the word, the middle of its ink. Returns [{ x, y }] in the pixels of `box`, in writing order.
 */
export function writingLine(text, box, baseline, rtl, steps = 90) {
  const style = getComputedStyle(box)
  const width = Math.ceil(box.clientWidth), height = Math.ceil(box.clientHeight)
  const flat = Array.from({ length: steps + 1 }, (_, i) => ({ x: (rtl ? 1 - i / steps : i / steps) * width, y: baseline - parseFloat(style.fontSize) * 0.2 }))
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx || !width || !height) return flat
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = 'center'
  ctx.fillText(text, width / 2, baseline)
  const { data } = ctx.getImageData(0, 0, width, height)
  const middles = Array.from({ length: width }, (_, x) => {
    let sum = 0, count = 0
    for (let y = 0; y < height; y += 2) if (data[(y * width + x) * 4 + 3] > 100) { sum += y; count++ }
    return count ? sum / count : null
  })
  const first = middles.findIndex((m) => m !== null), last = middles.findLastIndex((m) => m !== null)
  if (first < 0) return flat
  const line = []
  let y = middles[rtl ? last : first]
  for (let i = 0; i <= steps; i++) {
    const part = rtl ? 1 - i / steps : i / steps
    const x = Math.round(first + (last - first) * part)
    y += ((middles[x] ?? y) - y) * 0.45 // eases over gaps and jumps between letters
    line.push({ x, y })
  }
  return line
}

/**
 * The same for a small text that may wrap: one pass along each of its lines, gliding from the end of one
 * to the start of the next. Returns at(p), p from 0 to 1, giving { x, y, up, clip }: where the pen is, how far
 * it is lifted off the paper, and a clip showing exactly what has been written. Null when there is no text.
 */
export function writingLines(box, rtl) {
  const from = box.getBoundingClientRect(), range = document.createRange()
  range.selectNodeContents(box)
  const lines = []
  for (const r of range.getClientRects()) {
    const last = lines.at(-1)
    if (last && Math.abs(last.top - (r.top - from.top)) < r.height / 2) {
      last.left = Math.min(last.left, r.left - from.left)
      last.right = Math.max(last.right, r.right - from.left)
    } else lines.push({ left: r.left - from.left, right: r.right - from.left, top: r.top - from.top, bottom: r.bottom - from.top })
  }
  if (!lines.length) return null
  const start = rtl ? from.width + 20 : -20, end = rtl ? -20 : from.width + 20
  const point = (n, part) => {
    const { left, right, top, bottom } = lines[n]
    const x = rtl ? right - (right - left) * part : left + (right - left) * part
    return { x, y: (top + bottom) / 2 + Math.sin(((right - left) * part) / 14) * (bottom - top) * 0.09 }
  }
  const clip = (n, edge) => {
    const { top: lineTop, bottom } = lines[n], top = n ? lineTop : -20, above = n ? end : edge
    return `polygon(${[[start, -20], [above, -20], [above, top], [edge, top], [edge, bottom], [start, bottom]].map(([a, b]) => `${a}px ${b}px`).join(',')})`
  }
  // Every line takes time by its length, and each glide between two lines as long as a short word.
  const GLIDE = 110, widths = lines.map((l) => l.right - l.left)
  const total = widths.reduce((a, b) => a + b, 0) + GLIDE * (lines.length - 1)
  return (p) => {
    let way = p * total
    for (let n = 0; n < lines.length; n++) {
      if (way < widths[n]) { const at = point(n, way / widths[n]); return { ...at, up: 0, clip: clip(n, at.x) } }
      way -= widths[n]
      if (n === lines.length - 1) break
      if (way < GLIDE) {
        const k = way / GLIDE, a = point(n, 1), b = point(n + 1, 0)
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, up: Math.sin(k * Math.PI) * 40, clip: clip(n, end) }
      }
      way -= GLIDE
    }
    return { ...point(lines.length - 1, 1), up: 0, clip: clip(lines.length - 1, end) }
  }
}
