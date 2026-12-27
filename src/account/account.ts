import { storage } from '../app/storage'
import { markOf, meetingOf, readCreatures, unite } from '../rules/account'
import type * as Firebase from './firebase'
import { clear, Overtaken, put, take, type Kept } from './shelf'

/** `elsewhere`: the same player goes on with the game on another computer. */
export type Sent = 'kept' | 'elsewhere' | 'failed'

/**
 * The account of the player: all creatures are also on the server and come to every computer.
 * Without it the game works as before, only in this browser. Source: discovering/08_TECH.md → The account.
 */
export class Account {
  /** The server sent creatures that this browser did not have. */
  onNews: () => void = () => undefined
  /** The account was deleted on another computer. */
  onGone: () => void = () => undefined
  private google: Promise<typeof Firebase> | null = null
  private person: Firebase.Person | null = null
  /** One conversation with the server at a time. */
  private queue: Promise<unknown> = Promise.resolve()
  private isFine = true

  get isOpen(): boolean {
    return storage.readAccount() !== null
  }

  get email(): string {
    return this.person?.email ?? ''
  }

  /** The last conversation with the server went well. */
  get isKept(): boolean {
    return this.isFine
  }

  /** Loads what signing in needs: a browser opens the window of Google only right after a click. */
  async prepare(): Promise<void> {
    this.google ??= import('./firebase')
    try {
      await this.google
    } catch (error) {
      this.google = null
      throw error
    }
  }

  /** Returns false when the player changed their mind. */
  async signIn(): Promise<boolean> {
    await this.prepare()
    const person = await (await this.google)?.askGoogle()
    if (!person) return false
    this.person = person
    const known = storage.readAccount()
    if (known?.id !== person.id)
      storage.writeAccount({ id: person.id, edition: null, last: null, sent: null })
    await this.meet()
    return true
  }

  /** Takes the news from the server. Never throws: without the internet the game goes on here. */
  async refresh(): Promise<void> {
    if (!this.isOpen) return
    try {
      await this.meet()
    } catch (error) {
      this.isFine = false
      console.warn('The account cannot be reached now', error)
    }
  }

  /** Sends everything that this browser keeps. */
  async send(): Promise<Sent> {
    if (!this.isOpen) return 'kept'
    try {
      await this.inTurn(() => this.write())
      return 'kept'
    } catch (error) {
      if (error instanceof Overtaken) return 'elsewhere'
      this.isFine = false
      console.warn('The account cannot be reached now', error)
      return 'failed'
    }
  }

  /** Only after everything is safe on the server. The browser is empty then, ready for another person. */
  async signOut(): Promise<boolean> {
    // The news of another computer first, so nothing of this one is lost.
    await this.refresh()
    if ((await this.send()) !== 'kept') return false
    await (await this.google)?.forget()
    this.person = null
    storage.leaveAccount()
    return true
  }

  /** Deletes the player from the server for good. The creatures stay in this browser. Returns false when the player changed their mind. */
  async erase(): Promise<boolean> {
    return this.inTurn(async () => {
      const { id, token } = await this.who()
      const google = await this.google
      if (!google || !(await google.askAgain())) return false
      await clear(id, await token())
      // If the next step fails, the player is still here and the creatures go back to the server later.
      storage.writeAccount({ id, edition: null, last: null, sent: null })
      await google.erase()
      this.person = null
      storage.closeAccount()
      return true
    })
  }

  private meet(): Promise<void> {
    return this.inTurn(async () => {
      const { id, token } = await this.who()
      const kept = await take(id, await token())
      if (!kept && storage.readAccount()?.edition) {
        await (await this.google)?.forget()
        this.person = null
        storage.closeAccount()
        return this.onGone()
      }
      if (!kept || this.isOwn(kept)) {
        this.isFine = true
        // The place on the server is empty: everything goes there now.
        if (!kept) await this.write()
        return
      }
      const there = readCreatures(kept.creatures)
      const both = unite(storage.readCreatures(), there, storage.readAccount()?.last ?? null)
      if (!storage.writeCreatures(both)) throw new Error('This browser does not keep the creatures')
      storage.writeAccount({ id, edition: kept.edition, last: meetingOf(there), sent: null })
      this.isFine = true
      // At once: the game must not save the old creature over the new one.
      this.onNews()
      if (both.sleepers.length > there.sleepers.length) await this.write()
    })
  }

  private async write(): Promise<void> {
    const { id, token } = await this.who()
    const creatures = storage.readCreatures()
    const known = storage.readAccount()
    if (!known || !creatures.awake) return
    const last = meetingOf(creatures)
    // The page may close before the answer comes; then this mark tells that the news on the server are our own.
    storage.writeAccount({ ...known, sent: markOf(creatures.awake) })
    const key = await token()
    const edition = await put(id, key, creatures, known.edition).catch(async (error: unknown) => {
      if (!(error instanceof Overtaken) || !known.sent) throw error
      storage.writeAccount(known)
      const kept = await take(id, key)
      if (!kept || !this.isOwn(kept)) throw error
      return put(id, key, creatures, kept.edition)
    })
    storage.writeAccount({ id, edition, last, sent: null })
    this.isFine = true
  }

  /** Nobody else wrote to the server after this browser. */
  private isOwn({ edition, creatures }: Kept): boolean {
    const known = storage.readAccount()
    if (!known) return false
    if (edition === known.edition) return true
    if (!known.sent) return false
    const there = readCreatures(creatures)
    if (!there.awake || markOf(there.awake) !== known.sent) return false
    storage.writeAccount({ ...known, edition, last: meetingOf(there), sent: null })
    return true
  }

  private async who(): Promise<Firebase.Person> {
    await this.prepare()
    this.person ??= (await (await this.google)?.whoIsHere()) ?? null
    if (!this.person || this.person.id !== storage.readAccount()?.id) throw new Error('Nobody is signed in')
    return this.person
  }

  private inTurn<T>(talk: () => Promise<T>): Promise<T> {
    const answer = this.queue.then(talk)
    this.queue = answer.catch(() => undefined)
    return answer
  }
}
