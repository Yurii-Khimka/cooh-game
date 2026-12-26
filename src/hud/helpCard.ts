import { texts } from '../texts/en'
import { createButton } from './dialog'
import { element, setText } from './dom'
import { SCENES } from './helpScenes'

/**
 * How life grows: three small moving pictures for each stage, and for evolution. It opens at the stage of the player.
 * While it is open, the world waits. Source: discovering/07_UI_UX.md → Help.
 */
export class HelpCard {
  private readonly dialog = element('dialog', 'help')
  private readonly back = createButton('quiet', '', () => this.dialog.close())
  private readonly stages: HTMLButtonElement[]
  private readonly tips = element('div', 'tips')

  constructor(parent: HTMLElement) {
    const { help, stages } = texts
    this.dialog.setAttribute('aria-label', help.name)
    this.stages = [...stages, help.evolution].map((name, i) => {
      const button = element('button', '', element('i'), name)
      button.type = 'button'
      button.addEventListener('click', () => this.show(i))
      return button
    })
    const keys = help.keys.map(([key, does]) => element('span', '', element('kbd', '', key), ` ${does}`))
    this.dialog.append(
      element('header', '', element('h2', '', help.title), this.back),
      element('nav', '', ...this.stages),
      this.tips,
      element('p', 'keys', ...keys),
    )
    // Nothing moves and nothing is kept while nobody looks.
    this.dialog.addEventListener('close', () => this.tips.replaceChildren())
    parent.append(this.dialog)
  }

  get isOpen(): boolean {
    return this.dialog.open
  }

  /** `now`: the stage of the player. `back`: where the button leads. */
  open(now: number, back: string): void {
    setText(this.back, back)
    this.stages.forEach((button, i) => {
      button.classList.toggle('done', i < now)
      button.classList.toggle('now', i === now)
    })
    this.dialog.showModal()
    this.show(now)
    this.back.focus()
  }

  private show(stage: number): void {
    this.stages.forEach((button, i) => button.setAttribute('aria-pressed', `${i === stage}`))
    const words = texts.help.stages[stage] ?? []
    const tips = (SCENES[stage] ?? []).map((scene, i) => {
      const [title = '', note = ''] = words[i] ?? []
      const picture = element('div', 'scene', ...scene())
      picture.setAttribute('aria-hidden', 'true')
      return element(
        'section',
        '',
        picture,
        element('div', '', element('b', '', title), element('p', '', note)),
      )
    })
    this.tips.replaceChildren(...tips)
    this.tips.scrollTop = 0
  }
}
