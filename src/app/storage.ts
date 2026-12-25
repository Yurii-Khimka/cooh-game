import { readSave, type Save } from '../rules/save'

const KEY = 'cooh-save'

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
}
