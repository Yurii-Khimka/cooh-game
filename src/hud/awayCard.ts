import { texts } from '../texts/en'
import { createButton } from './dialog'
import { element, setText } from './dom'

/** A part that joins: its letter and its colour. */
export interface Part {
  sign: string
  colour: string
}

/** The words around the story of the time away: how long it was, what joins now, and a way to skip it. */
export class AwayCard {
  private readonly node = element('div', 'away-story')
  private readonly time = element('span')
  private readonly title = element('b')
  private readonly note = element('span')
  private readonly words = element('div', 'words', this.title, this.note)
  private readonly parts = element('div', 'parts')

  constructor(parent: HTMLElement, onSkip: () => void) {
    this.node.hidden = true
    this.words.setAttribute('role', 'status')
    this.parts.setAttribute('aria-hidden', 'true')
    const skip = createButton('quiet', texts.away.skip, onSkip)
    this.node.append(
      element('div', 'head', element('b', '', texts.welcomeBack), this.time),
      skip,
      this.words,
      this.parts,
    )
    parent.append(this.node)
  }

  open(hours: number, name: string, parts: readonly Part[]): void {
    this.node.hidden = false
    this.words.classList.remove('end')
    setText(this.time, texts.away.time(hours))
    this.say(name, texts.away.before)
    this.parts.replaceChildren(
      ...parts.map(({ sign, colour }) => {
        const part = element('i', '', sign)
        part.style.setProperty('--colour', colour)
        return part
      }),
    )
  }

  /** `count`: how many parts have joined. */
  join(count: number, name: string, note: string): void {
    this.parts.children[count - 1]?.classList.add('on')
    this.say(name, note)
  }

  /** The big moment at the end. */
  end(title: string, note: string): void {
    this.words.classList.add('end')
    this.say(title, note)
  }

  close(): void {
    this.node.hidden = true
  }

  private say(title: string, note: string): void {
    setText(this.title, title)
    setText(this.note, note)
  }
}
