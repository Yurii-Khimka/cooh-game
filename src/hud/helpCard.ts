import { texts } from '../texts/en'
import { createButton, createDialog } from './dialog'
import { element } from './dom'

/** The rules of the game and "Start again". While it is open, the world waits. */
export class HelpCard {
  private readonly dialog: HTMLDialogElement
  private readonly rules: HTMLElement
  private readonly question: HTMLElement
  private readonly warning = element('p')

  constructor(parent: HTMLElement, onStartAgain: () => void) {
    const { help, startAgain } = texts
    this.dialog = createDialog(parent, 'help', help.name)
    const back = createButton('gold', help.back, () => this.dialog.close())
    const ask = createButton('quiet', startAgain.name, () => this.show(true))
    this.rules = element(
      'div',
      '',
      element('h2', '', help.title),
      element(
        'p',
        'keys',
        ...help.keys.map(([key, does]) => element('span', '', element('kbd', '', key), ` ${does}`)),
      ),
      element('ul', '', ...help.rules.map((rule) => element('li', '', rule))),
      element('div', 'choice', back, ask),
    )

    const keep = createButton('gold', startAgain.keep, () => this.show(false))
    const reset = createButton('quiet', startAgain.name, () => {
      this.dialog.close()
      onStartAgain()
    })
    this.question = element(
      'div',
      '',
      element('h2', '', startAgain.question),
      this.warning,
      element('div', 'choice', keep, reset),
    )
    this.dialog.append(this.rules, this.question)
  }

  get isOpen(): boolean {
    return this.dialog.open
  }

  /** `isWhole`: a finished organism goes into the collection, so only the diary begins again. */
  open(isWhole: boolean): void {
    this.warning.textContent = isWhole ? texts.organismCard.kept : texts.startAgain.warning
    this.dialog.showModal()
    this.show(false)
  }

  private show(question: boolean): void {
    this.rules.hidden = question
    this.question.hidden = !question
    // The safe answer always has the focus.
    const part = question ? this.question : this.rules
    part.querySelector('button')?.focus({ preventScroll: true })
    // The list is long; the player reads it from the start.
    this.dialog.scrollTop = 0
  }
}
