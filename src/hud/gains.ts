import { EVOLUTION } from '../rules/balance'
import { atomOfWay, chanceInHour, oddsOf, WAYS, type Way } from '../rules/evolution'
import type { Player } from '../rules/player'
import { texts } from '../texts/en'
import { element, setText } from './dom'
import { svgElement } from './svg'
import { theme } from '../view/theme'

const SIGNS: Record<Way, string> = {
  collect: 'M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z',
  recover: 'M13 8a5 5 0 1 1-1.6-3.7M13 1.8v3H10',
  hold: 'M8 1.5C5 5.5 3.5 7.7 3.5 10a4.5 4.5 0 0 0 9 0C12.5 7.7 11 5.5 8 1.5z',
  keep: 'M8 1.5 13.5 3.5V8c0 3-2.3 5.3-5.5 6.5C4.8 13.3 2.5 11 2.5 8V3.5z',
}

function pictureOf(way: Way): SVGSVGElement {
  const picture = svgElement('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true' })
  picture.append(svgElement('path', { d: SIGNS[way] }))
  return picture
}

const tipOf = (id: string, ...parts: HTMLElement[]): HTMLElement => {
  const tip = element('div', 'tip', ...parts)
  tip.id = id
  tip.setAttribute('role', 'tooltip')
  return tip
}

/**
 * Three different things, each in its own place: the signs show what the mutations gave,
 * the words under them how soon the next one may come, and the coloured line which one it may be.
 * More is seen under the mouse or the focus.
 */
export class Gains {
  readonly root = element('div', 'gains')
  private readonly when = element('em')
  private readonly ways = WAYS.map((way) => {
    const { names, about, feeds, eat } = texts.evolution
    const atom = texts.atoms[atomOfWay(way)]
    const title = element('strong')
    const part = element('b')
    const tip = tipOf(
      `gain-${way}`,
      title,
      element('span', '', about[way]),
      element('span', 'feeds', feeds(atom)),
    )
    const sign = element('div', 'gain', pictureOf(way), part, tip)
    sign.tabIndex = 0
    sign.setAttribute('role', 'img')
    sign.setAttribute('aria-describedby', tip.id)
    const piece = element('i', '', pictureOf(way))
    const share = element('b')
    const row = element('div', 'row', pictureOf(way), names[way], element('span', '', eat(atom)), share)
    for (const node of [sign, piece, row]) node.style.setProperty('--atom', theme.atoms[atomOfWay(way)])
    return { way, sign, title, part, piece, row, share }
  })

  constructor() {
    const { next, when, which } = texts.evolution
    const tip = tipOf(
      'next-mutation',
      ...[when, which].flatMap(([ask, answer]) => [element('strong', '', ask), element('span', '', answer)]),
      ...this.ways.map(({ row }) => row),
    )
    const line = element('div', 'odds', ...this.ways.map(({ piece }) => piece))
    const node = element(
      'div',
      'next',
      element('div', 'when', element('span', '', next), this.when),
      line,
      tip,
    )
    node.tabIndex = 0
    node.setAttribute('role', 'group')
    node.setAttribute('aria-label', next)
    node.setAttribute('aria-describedby', tip.id)
    this.root.append(element('div', 'signs', ...this.ways.map(({ sign }) => sign)), node)
    this.root.hidden = true
  }

  update(player: Player): void {
    const { organism } = player
    this.root.hidden = !organism
    if (!organism) return
    const { names, gain: gainOf, whenNow, whenPoor } = texts.evolution
    const now = chanceInHour(player)
    setText(this.when, now > 0 ? whenNow(Math.max(1, Math.round(now * 100))) : whenPoor(EVOLUTION.price))
    const odds = oddsOf(organism.evolution)
    for (const { way, sign, title, part, piece, share } of this.ways) {
      const percent = `${Math.round(odds[way] * 100)}%`
      if (share.textContent !== percent) piece.style.flexGrow = String(odds[way] * 100)
      setText(share, percent)
      const gain = Math.round(organism.evolution.ways[way].gain * 100)
      const words = gain > 0 ? gainOf(names[way], gain) : names[way]
      if (title.textContent === words) continue
      setText(title, words)
      setText(part, gain > 0 ? `+${gain}%` : '')
      sign.classList.toggle('empty', gain === 0)
      sign.setAttribute('aria-label', words)
    }
  }
}
