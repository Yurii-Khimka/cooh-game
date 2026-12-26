import { texts } from '../texts/en'
import { element } from './dom'

/** Covers a window that waits, because the same game goes on in another one. */
export class Elsewhere {
  private readonly cover: HTMLButtonElement

  constructor(
    private readonly parent: HTMLElement,
    onClick: () => void,
  ) {
    const [title, note] = texts.elsewhere
    this.cover = element('button', 'elsewhere', element('b', '', title), element('span', '', note))
    this.cover.type = 'button'
    this.cover.addEventListener('click', onClick)
  }

  get isShown(): boolean {
    return this.cover.isConnected
  }

  show(): void {
    this.parent.append(this.cover)
  }

  hide(): void {
    this.cover.remove()
  }
}
