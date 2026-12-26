import { EVOLUTION } from '../rules/balance'
import { chanceInHour, WAYS, type Way } from '../rules/evolution'
import { storeFor, type Player } from '../rules/player'
import { texts } from '../texts/en'
import { element, setText } from './dom'

/** What evolution gave, how near the next mutation is, and where the player would like it to go. Nothing has to be pressed. */
export class EvolutionPanel {
  readonly root = element('div', 'evolution')
  private readonly state = element('p')
  private readonly buttons: { way: Way; button: HTMLButtonElement; count: HTMLElement }[]
  private shown = ''

  constructor(onChoose: (way: Way) => void) {
    const { ways, choose } = texts.evolution
    this.buttons = WAYS.map((way) => {
      const count = element('b')
      const button = element('button', '', element('span', '', ways[way]), count)
      button.type = 'button'
      button.dataset.way = way
      button.addEventListener('click', (event) => {
        // The space bar still means "pause" after a mouse click.
        if (event.detail > 0) button.blur()
        onChoose(way)
      })
      return { way, button, count }
    })
    const row = element('div', 'choices', ...this.buttons.map(({ button }) => button))
    row.setAttribute('role', 'group')
    row.setAttribute('aria-label', choose)
    this.root.append(row, this.state)
    this.root.hidden = true
  }

  update(player: Player): void {
    const { organism, energy } = player
    this.root.hidden = !organism
    if (!organism) return
    const { chosen, ways } = organism.evolution
    const chance = Math.round(chanceInHour(player) * 100)
    const words = texts.evolution
    const state =
      energy < EVOLUTION.price
        ? words.needs(EVOLUTION.price)
        : energy >= storeFor(player) - 1
          ? words.isFull(chance)
          : words.canChange(Math.max(1, chance))
    setText(this.state, state)
    const now = `${chosen ?? ''} ${WAYS.map((way) => ways[way].count).join()}`
    if (now === this.shown) return
    this.shown = now
    for (const { way, button, count } of this.buttons) {
      const { gain } = ways[way]
      const isChosen = way === chosen
      button.setAttribute('aria-pressed', `${isChosen}`)
      button.title = isChosen ? words.isChosen : words.choose
      const total = gain > 0 ? words.total(gain) : ''
      setText(count, isChosen ? [total, words.isNext].filter(Boolean).join(' · ') : total || '–')
    }
  }
}
