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

/**
 * What the mutations gave: a small sign for each way. Under the mouse or the focus one card tells what the way gives,
 * how soon the next mutation may come, and which one it may be.
 */
export class Gains {
  readonly root = element('div', 'gains')
  private readonly title = element('strong')
  private readonly about = element('span')
  private readonly when = element('em')
  private shown: Way = 'collect'
  private readonly ways = WAYS.map((way) => {
    const part = element('b')
    const sign = element('div', 'gain', pictureOf(way), part)
    sign.tabIndex = 0
    sign.setAttribute('role', 'img')
    sign.setAttribute('aria-describedby', 'gain-tip')
    for (const event of ['pointerenter', 'focus']) sign.addEventListener(event, () => this.show(way))
    const line = element('i')
    const share = element('b')
    const row = element(
      'div',
      'row',
      pictureOf(way),
      element('span', '', texts.evolution.names[way]),
      line,
      share,
    )
    for (const node of [sign, row]) node.style.setProperty('--atom', theme.atoms[atomOfWay(way)])
    return { way, sign, part, row, line, share }
  })

  constructor() {
    const next = element('div', 'when', element('span', '', texts.evolution.next), this.when)
    const tip = element('div', 'tip', this.title, this.about, next, ...this.ways.map(({ row }) => row))
    tip.id = 'gain-tip'
    tip.setAttribute('role', 'tooltip')
    this.root.append(element('div', 'signs', ...this.ways.map(({ sign }) => sign)), tip)
    this.root.hidden = true
    this.show(this.shown)
  }

  private show(way: Way): void {
    this.shown = way
    const { about, eat } = texts.evolution
    setText(this.about, `${about[way]} ${eat(texts.atoms[atomOfWay(way)])}`)
    for (const one of this.ways) {
      one.row.classList.toggle('shown', one.way === way)
      if (one.way === way) setText(this.title, one.sign.getAttribute('aria-label') ?? '')
    }
  }

  update(player: Player): void {
    const { organism } = player
    this.root.hidden = !organism
    if (!organism) return
    const { names, gain: gainOf, whenNow, whenPoor } = texts.evolution
    const now = chanceInHour(player)
    setText(this.when, now > 0 ? whenNow(Math.max(1, Math.round(now * 100))) : whenPoor(EVOLUTION.price))
    const odds = oddsOf(organism.evolution)
    for (const { way, sign, part, line, share } of this.ways) {
      const percent = `${Math.round(odds[way] * 100)}%`
      if (share.textContent !== percent) line.style.setProperty('--part', percent)
      setText(share, percent)
      const gain = Math.round(organism.evolution.ways[way].gain * 100)
      const words = gain > 0 ? gainOf(names[way], gain) : names[way]
      if (way === this.shown) setText(this.title, words)
      if (sign.getAttribute('aria-label') === words) continue
      sign.setAttribute('aria-label', words)
      setText(part, gain > 0 ? `+${gain}%` : '')
      sign.classList.toggle('empty', gain === 0)
    }
  }
}
