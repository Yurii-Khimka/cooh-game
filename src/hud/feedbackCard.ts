import { texts } from '../texts/en'
import { createButton } from './dialog'
import { element } from './dom'
import type { HomeScreen } from './homeScreen'

/** One question and one field. What the player has written stays until it is sent. */
export class FeedbackCard {
  private readonly field = element('textarea')

  constructor(
    private readonly home: HomeScreen,
    longest: number,
    private readonly send: (text: string) => Promise<void>,
  ) {
    this.field.maxLength = longest
    this.field.rows = 5
    this.field.setAttribute('aria-label', texts.feedback.question)
    this.field.placeholder = texts.feedback.hint
  }

  open(): void {
    const { question, send, later } = texts.feedback
    const go = createButton('gold', send, () => void this.post(go))
    this.home.showNotice(question, this.field, [go, this.createClose(later)])
    this.field.focus()
  }

  private async post(go: HTMLButtonElement): Promise<void> {
    const text = this.field.value.trim()
    if (!text) return this.field.focus()
    const { wait, thanks, thanksNote, failed, failedNote, close } = texts.feedback
    go.disabled = true
    go.textContent = wait
    try {
      await this.send(text)
      this.field.value = ''
      this.home.showNotice(thanks, thanksNote, [this.createClose(close)])
    } catch (error) {
      console.warn('The feedback was not sent', error)
      this.home.showNotice(failed, failedNote, [this.createClose(close)])
    }
  }

  private createClose(words: string): HTMLButtonElement {
    return createButton('quiet', words, () => this.home.closeNotice())
  }
}
