import { texts } from '../texts/en'
import { createButton } from './dialog'
import type { HomeScreen } from './homeScreen'

/** What the card can ask from the account. */
interface Desk {
  readonly isOpen: boolean
  readonly isKept: boolean
  readonly email: string
  prepare: () => Promise<void>
  signIn: () => Promise<boolean>
}

/** A small card over the screen of creatures: signing in and out. It never opens by itself. */
export class AccountCard {
  constructor(
    private readonly home: HomeScreen,
    private readonly desk: Desk,
    private readonly onIn: () => void,
    /** Returns false when the player had to stay signed in. */
    private readonly onOut: () => Promise<boolean>,
  ) {}

  open(): void {
    const { desk } = this
    const { title, note, here, hereNote, lost, lostNote, signOut, goOn, again } = texts.account
    if (!desk.isOpen) return this.offer(title, note)
    if (!desk.isKept) return this.offer(lost, lostNote, again)
    const leave = createButton('quiet', signOut, () => void this.leave(leave))
    this.home.showNotice(here, hereNote(desk.email), [this.createClose(goOn), leave])
  }

  private offer(title: string, note: string, words: string = texts.account.google): void {
    const go = createButton('gold', words, () => void this.enter(go))
    this.home.showNotice(title, note, [go, this.createClose(texts.account.later)])
    // The window of Google may open only right after the click, so everything is loaded before it.
    go.disabled = true
    this.desk.prepare().then(
      () => (go.disabled = false),
      () => this.tellFailed(go),
    )
  }

  private async enter(go: HTMLButtonElement): Promise<void> {
    go.disabled = true
    try {
      if (await this.desk.signIn()) return this.onIn()
      go.disabled = false
    } catch (error) {
      console.warn('Signing in did not work', error)
      this.tellFailed(go)
    }
  }

  private async leave(button: HTMLButtonElement): Promise<void> {
    button.disabled = true
    button.textContent = texts.account.wait
    if (await this.onOut()) return
    const { notOut, notOutNote, goOn } = texts.account
    this.home.showNotice(notOut, notOutNote, [this.createClose(goOn)])
  }

  /** The player may have closed the card already; then nothing opens again. */
  private tellFailed(button: HTMLButtonElement): void {
    if (!button.isConnected || !button.checkVisibility()) return
    const { failed, failedNote, google } = texts.account
    const again = createButton('gold', google, () => void this.enter(again))
    this.home.showNotice(failed, failedNote, [again, this.createClose(texts.account.later)])
  }

  private createClose(words: string): HTMLButtonElement {
    return createButton('quiet', words, () => this.home.closeNotice())
  }
}
