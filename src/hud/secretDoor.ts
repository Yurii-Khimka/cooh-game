import type { Save } from '../rules/save'
import { texts } from '../texts/en'
import { createButton } from './dialog'
import { element } from './dom'
import { nameOf, pictureOf } from './homeScreen'
import { Pictures } from './pictures'

interface Actions {
  /** All forms of a stage. The random parts are new each time. */
  choices: (level: number) => Save[]
  onChoose: (save: Save) => void
}

const SIZE = 120
/** From the cell on, a form has many colours. */
const COLOURFUL = 4

/** Behind the secret code: the player takes any creature of any stage. Source: discovering/07_UI_UX.md. */
export class SecretDoor {
  private readonly dialog = element('dialog', 'home door')
  private readonly sea = element('ul', 'sea')
  private readonly pictures = new Pictures(this.sea)
  private readonly stages: HTMLButtonElement[]
  private readonly others = createButton('quiet', texts.door.others, () => this.show(this.level))
  private level = 0

  constructor(
    parent: HTMLElement,
    private readonly actions: Actions,
  ) {
    const { title, note } = texts.door
    this.dialog.setAttribute('aria-label', title)
    this.stages = texts.stages.map((name, i) => {
      const button = element('button', '', element('i'), name)
      button.type = 'button'
      button.addEventListener('click', () => this.show(i))
      return button
    })
    const back = createButton('quiet', texts.help.back, () => this.dialog.close())
    this.sea.tabIndex = -1
    this.dialog.append(
      element(
        'section',
        '',
        element('header', '', element('h2', '', title), this.others, back),
        element('nav', '', ...this.stages),
        this.sea,
        element('p', 'note', note),
      ),
    )
    this.dialog.addEventListener('close', () => {
      this.pictures.clear()
      this.sea.replaceChildren()
    })
    parent.append(this.dialog)
  }

  get isOpen(): boolean {
    return this.dialog.open
  }

  open(level: number): void {
    if (this.dialog.open) return
    this.dialog.showModal()
    this.show(level)
    this.stages[level]?.focus()
  }

  private show(level: number): void {
    this.level = level
    this.stages.forEach((button, i) => button.setAttribute('aria-pressed', `${i === level}`))
    this.others.hidden = level < COLOURFUL
    this.pictures.clear()
    this.sea.replaceChildren(...this.actions.choices(level).map((save) => this.createTile(save)))
    this.sea.scrollTop = 0
  }

  private createTile(save: Save): HTMLElement {
    const place = element('span', 'place')
    this.pictures.add(place, () => pictureOf(save, false, SIZE))
    const [second, ...more] = save.chain
    const name = save.organism
      ? texts.families[save.organism.family]
      : second && more.length === 0
        ? texts.door.pair(nameOf({ ...save, chain: [] }), texts.aminoAcids[second])
        : nameOf(save)
    const button = element('button', '', place, element('b', '', name))
    button.type = 'button'
    button.addEventListener('click', () => {
      this.dialog.close()
      this.actions.onChoose(save)
    })
    return element('li', '', button)
  }
}
