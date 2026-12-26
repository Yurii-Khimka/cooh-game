import { changePrice, WAYS, type Evolution, type Way } from '../rules/evolution'
import { texts } from '../texts/en'
import { element, setText } from './dom'

/** How far the next change of the organism is, and where the player wants it to grow. */
export class EvolutionPanel {
  readonly root = element('div', 'evolution')
  private readonly bar = element('i')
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
    const bar = element('div', 'bar', this.bar)
    bar.setAttribute('role', 'progressbar')
    bar.setAttribute('aria-label', texts.evolution.next)
    this.root.append(bar, row)
    this.root.hidden = true
  }

  update(evolution: Evolution | null): void {
    this.root.hidden = !evolution
    if (!evolution) return
    const { stored, chosen, ways } = evolution
    const part = Math.min(100, Math.floor((stored / changePrice(evolution)) * 100))
    const now = `${part} ${chosen ?? ''} ${WAYS.map((way) => ways[way].count).join()}`
    if (now === this.shown) return
    this.shown = now
    this.bar.style.width = `${part}%`
    this.bar.parentElement?.setAttribute('aria-valuenow', `${part}`)
    for (const { way, button, count } of this.buttons) {
      const { gain } = ways[way]
      button.setAttribute('aria-pressed', `${way === chosen}`)
      button.title = way === chosen ? texts.evolution.isChosen : texts.evolution.choose
      setText(count, gain > 0 ? texts.evolution.total(gain) : '')
    }
  }
}
