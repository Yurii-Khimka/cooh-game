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

/** What the mutations gave: a small sign for each way. The colour of its atom fills it: what the organism ate turns the next mutation there.
 * Its words are seen under the mouse or the focus. */
export class Gains {
  readonly root = element('div', 'gains')
  private readonly signs = WAYS.map((way) => {
    const part = element('b')
    const about = element('span', '', texts.evolution.about[way])
    const feeds = element('span', 'feeds')
    const chance = element('em')
    const tip = element('div', 'tip', element('strong', '', texts.evolution.names[way]), about, feeds, chance)
    tip.id = `gain-${way}`
    tip.setAttribute('role', 'tooltip')
    const picture = svgElement('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true' })
    picture.append(svgElement('path', { d: SIGNS[way] }))
    const sign = element('div', 'gain', picture, part, tip)
    sign.style.setProperty('--atom', theme.atoms[atomOfWay(way)])
    sign.tabIndex = 0
    sign.setAttribute('role', 'img')
    sign.setAttribute('aria-describedby', tip.id)
    return { way, sign, part, feeds, chance }
  })

  constructor() {
    this.root.append(...this.signs.map(({ sign }) => sign))
    this.root.hidden = true
  }

  update(player: Player): void {
    const { organism } = player
    this.root.hidden = !organism
    if (!organism) return
    const { names, feeds: feedsIt, chance: chanceNow, needs } = texts.evolution
    const now = chanceInHour(player)
    const next = now > 0 ? chanceNow(Math.max(1, Math.round(now * 100))) : needs(EVOLUTION.price)
    const odds = oddsOf(organism.evolution)
    for (const { way, sign, part, feeds, chance } of this.signs) {
      const share = Math.round(odds[way] * 100)
      const words = feedsIt(texts.atoms[atomOfWay(way)], share)
      if (feeds.textContent !== words) sign.style.setProperty('--part', `${share}%`)
      setText(feeds, words)
      const gain = `${Math.round(organism.evolution.ways[way].gain * 100)}%`
      if (part.textContent !== gain) sign.setAttribute('aria-label', `${names[way]} +${gain}`)
      setText(part, gain)
      setText(chance, next)
    }
  }
}
