import type { Molecule } from '../rules/molecules'
import { theme } from '../view/theme'
import { svgElement } from './svg'

/** Small molecules do not fill the whole drawing: they look smaller than the big ones. */
const LEAST_REACH = 62
const LINE_GAP = 7

/** The real shape of a molecule as a small drawing. */
export function drawMolecule({ shape }: Molecule): SVGSVGElement {
  const { atoms, bonds, reach } = shape
  const half = Math.max(LEAST_REACH, reach + 6)
  const drawing = svgElement('svg', {
    viewBox: `${-half} ${-half} ${half * 2} ${half * 2}`,
    'aria-hidden': 'true',
  })
  for (const { from, to, order } of bonds) {
    const [a, b] = [atoms[from], atoms[to]]
    if (!a || !b) continue
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1
    for (let i = 0; i < order; i++) {
      const side = ((i - (order - 1) / 2) * LINE_GAP) / length
      const [dx, dy] = [-(b.y - a.y) * side, (b.x - a.x) * side]
      drawing.append(svgElement('line', { x1: a.x + dx, y1: a.y + dy, x2: b.x + dx, y2: b.y + dy }))
    }
  }
  for (const { kind, x, y, radius } of atoms) {
    const letter = svgElement('text', { x, y, 'font-size': radius }, kind)
    const ball = svgElement('g', {}, svgElement('circle', { cx: x, cy: y, r: radius }), letter)
    ball.style.setProperty('--colour', theme.atoms[kind])
    drawing.append(ball)
  }
  return drawing
}
