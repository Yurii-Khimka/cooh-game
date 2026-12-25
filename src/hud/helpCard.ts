import { texts } from '../texts/en'
import { element } from './dom'

/** The rules of the game and "Start again". While it is open, the world waits. */
export class HelpCard {
  private readonly dialog = element('dialog', 'help glass')
  private readonly rules: HTMLElement
  private readonly question: HTMLElement

  constructor(parent: HTMLElement, onStartAgain: () => void) {
    const { help, startAgain } = texts
    const back = button('gold', help.back, () => this.dialog.close())
    const ask = button('quiet', startAgain.name, () => this.show(true))
    this.rules = element(
      'div',
      '',
      element('h2', '', help.title),
      element('ul', '', ...help.rules.map((rule) => element('li', '', rule))),
      element('div', 'choice', back, ask),
    )

    const keep = button('gold', startAgain.keep, () => this.show(false))
    const reset = button('quiet', startAgain.name, () => {
      this.dialog.close()
      onStartAgain()
    })
    this.question = element(
      'div',
      '',
      element('h2', '', startAgain.question),
      element('p', '', startAgain.warning),
      element('div', 'choice', keep, reset),
    )
    this.dialog.append(this.rules, this.question)
    this.dialog.setAttribute('aria-label', help.name)
    // A click next to the card closes it.
    this.dialog.addEventListener('click', (event) => {
      if (event.target === this.dialog) this.dialog.close()
    })
    parent.append(this.dialog)
  }

  get isOpen(): boolean {
    return this.dialog.open
  }

  open(): void {
    this.dialog.showModal()
    this.show(false)
  }

  private show(question: boolean): void {
    this.rules.hidden = question
    this.question.hidden = !question
    // The safe answer always has the focus.
    const part = question ? this.question : this.rules
    part.querySelector('button')?.focus()
  }
}

function button(look: 'gold' | 'quiet', label: string, onPress: () => void): HTMLButtonElement {
  const node = element('button', `wide ${look}`, label)
  node.type = 'button'
  node.addEventListener('click', onPress)
  return node
}
