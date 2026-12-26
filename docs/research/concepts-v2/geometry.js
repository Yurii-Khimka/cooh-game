// Shapes that press against each other like cells under a microscope.
export const TAU = Math.PI * 2
export const at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r]

/** Keeps the part of a polygon where nx·x + ny·y <= c. */
function clip(points, nx, ny, c) {
  const out = []
  for (let i = 0; i < points.length; i++) {
    const a = points[i]
    const b = points[(i + 1) % points.length]
    const da = nx * a[0] + ny * a[1] - c
    const db = nx * b[0] + ny * b[1] - c
    if (da <= 0) out.push(a)
    if (da <= 0 !== db <= 0) {
      const t = da / (da - db)
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
  }
  return out
}

/** Evenly spaced points, then every point moves to the middle of its neighbours: corners become round. */
export function soften(points, round, count = 72) {
  if (points.length < 3) return []
  const lengths = points.map((p, i) => {
    const q = points[(i + 1) % points.length]
    return Math.hypot(q[0] - p[0], q[1] - p[1])
  })
  const whole = lengths.reduce((a, b) => a + b, 0)
  let even = []
  let i = 0
  let done = 0
  for (let k = 0; k < count; k++) {
    const goal = (k / count) * whole
    while (i < points.length - 1 && done + lengths[i] < goal) done += lengths[i++]
    const p = points[i]
    const q = points[(i + 1) % points.length]
    const t = lengths[i] ? (goal - done) / lengths[i] : 0
    even.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])
  }
  // `round` in the same units as the points.
  const reach = Math.max(1, Math.min(count / 5, Math.round((round / whole) * count)))
  for (let pass = 0; pass < 2; pass++) {
    even = even.map((_, k) => {
      let x = 0
      let y = 0
      for (let d = -reach; d <= reach; d++) {
        const p = even[(k + d + count) % count]
        x += p[0]
        y += p[1]
      }
      return [x / (2 * reach + 1), y / (2 * reach + 1)]
    })
  }
  return even
}

/** Every site gets its part of the outline. A heavier site gets more. `gap` stays free between neighbours. */
export function split(outline, sites, gap) {
  return sites.map((s, i) => {
    let part = outline
    sites.forEach((o, j) => {
      if (i === j || part.length === 0) return
      const dx = o.x - s.x
      const dy = o.y - s.y
      const d = Math.hypot(dx, dy) || 1e-6
      const [nx, ny] = [dx / d, dy / d]
      const middle = (o.x * o.x + o.y * o.y - s.x * s.x - s.y * s.y + (s.w ?? 0) - (o.w ?? 0)) / (2 * d)
      part = clip(part, nx, ny, middle - gap / 2)
    })
    return part
  })
}

export function centre(points) {
  let [x, y, area] = [0, 0, 0]
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length]
    const k = p[0] * q[1] - q[0] * p[1]
    area += k
    x += (p[0] + q[0]) * k
    y += (p[1] + q[1]) * k
  })
  if (Math.abs(area) < 1e-9) return { x: 0, y: 0, area: 0 }
  return { x: x / (3 * area), y: y / (3 * area), area: Math.abs(area / 2) }
}

export const outlineOf = (edge, count = 160) =>
  Array.from({ length: count }, (_, i) => at((i / count) * TAU, edge((i / count) * TAU)))

/** Sites that share the outline evenly. The first `big` ones are the four mothers: larger, near the middle. */
export function settle(outline, count, big, weight, random) {
  const { x: mx, y: my } = centre(outline)
  const sites = Array.from({ length: count }, (_, i) => {
    if (i < big) {
      const [x, y] = at((i / big) * TAU + 0.6, 0.22)
      return { x: mx + x, y: my + y, w: weight }
    }
    const [x, y] = at(random() * TAU, 0.35 + random() * 0.45)
    return { x: mx + x, y: my + y, w: 0 }
  })
  for (let round = 0; round < 40; round++) {
    split(outline, sites, 0).forEach((part, i) => {
      if (part.length < 3) {
        const [x, y] = at(random() * TAU, 0.5)
        Object.assign(sites[i], { x: mx + x, y: my + y })
        return
      }
      const c = centre(part)
      // The mothers stay in the middle.
      const [hx, hy] = at((i / big) * TAU + 0.6, 0.23)
      sites[i].x = i < big ? (c.x + mx + hx) / 2 : c.x
      sites[i].y = i < big ? (c.y + my + hy) / 2 : c.y
    })
  }
  return sites
}
