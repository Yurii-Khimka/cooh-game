import { readSave, type Save } from '../rules/save'

const KEY = 'cooh-save'
const SOUND_KEY = 'cooh-sound'

/** The save in this browser. Some pages and private windows do not allow it; the game still works there. */
export const storage = {
  read(): Save | null {
    try {
      return readSave(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
    } catch {
      return null
    }
  },

  /** Returns false if the browser did not keep it. */
  write(save: Save): boolean {
    try {
      localStorage.setItem(KEY, JSON.stringify(save))
      return true
    } catch {
      return false
    }
  },

  /** The sound is on until the player turns it off. "Start again" does not change it. */
  readSound(): boolean {
    try {
      return localStorage.getItem(SOUND_KEY) !== 'off'
    } catch {
      return true
    }
  },

  writeSound(on: boolean): void {
    try {
      localStorage.setItem(SOUND_KEY, on ? 'on' : 'off')
    } catch {
      // It is only not remembered.
    }
  },
}
