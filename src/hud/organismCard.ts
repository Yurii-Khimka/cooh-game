import { cleanName, LONGEST_NAME } from '../rules/organism'
import { texts } from '../texts/en'
import { createButton, createDialog } from './dialog'
import { element } from './dom'

interface Actions {
  onName: (name: string) => void
  onNewCreature: () => void
}

/** The finished organism: its name, what it is made of, and the way to a new creature. While it is open, the world waits. */
export class OrganismCard {
  private readonly dialog: HTMLDialogElement
  private readonly field = element('input')
  private readonly note = element('p')
  private readonly main: HTMLElement
  private readonly question: HTMLElement

  constructor(parent: HTMLElement, { onName, onNewCreature }: Actions) {
    const { label, name, back, newCreature, question, kept, stay } = texts.organismCard
    this.dialog = createDialog(parent, 'organism', label)
    this.field.type = 'text'
    this.field.maxLength = LONGEST_NAME
    this.field.autocomplete = 'off'
    this.field.spellcheck = false
    const saveName = (): void => {
      const good = cleanName(this.field.value)
      if (good) onName(good)
    }
    this.field.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.isComposing) return
      // Without this the same key presses the button that opened the card.
      event.preventDefault()
      this.dialog.close()
    })
    // However the card is closed, the name stays.
    this.dialog.addEventListener('close', saveName)
    this.main = element(
      'div',
      '',
      element('h2', '', label),
      element('label', '', element('span', '', name), this.field),
      this.note,
      element(
        'div',
        'choice',
        createButton('gold', back, () => this.dialog.close()),
        createButton('quiet', newCreature, () => this.show(true)),
      ),
    )
    this.question = element(
      'div',
      '',
      element('h2', '', question),
      element('p', '', kept),
      element(
        'div',
        'choice',
        createButton('gold', stay, () => this.show(false)),
        createButton('quiet', newCreature, () => {
          saveName()
          this.dialog.close()
          onNewCreature()
        }),
      ),
    )
    this.dialog.append(this.main, this.question)
  }

  get isOpen(): boolean {
    return this.dialog.open
  }

  open(name: string, note: string): void {
    this.field.value = name
    this.note.textContent = note
    this.dialog.showModal()
    this.show(false)
  }

  private show(question: boolean): void {
    this.main.hidden = question
    this.question.hidden = !question
    const part = question ? this.question : this.main
    part.querySelector('button')?.focus()
  }
}
