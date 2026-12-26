import { emptyDiary, readDiary, type Diary } from '../rules/diary'
import { TRACKS, type MusicChoice } from '../sound/tracks'
import { readSave, type Save } from '../rules/save'

const KEY = 'cooh-save'
const COLLECTION_KEY = 'cooh-collection'
const DIARY_KEY = 'cooh-diary'
const SOUND_KEY = 'cooh-sound'
const MUSIC_KEY = 'cooh-music'
const INTRO_KEY = 'cooh-intro'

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

  /** Puts a finished creature with its diary into the collection. It is never deleted. Returns false if the browser did not keep it. */
  collect(save: Save, diary: Diary): boolean {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(COLLECTION_KEY) ?? '[]')
      if (!Array.isArray(data)) return false
      localStorage.setItem(COLLECTION_KEY, JSON.stringify([...(data as unknown[]), { save, diary }]))
      return true
    } catch {
      return false
    }
  },

  readDiary(): Diary {
    try {
      return readDiary(JSON.parse(localStorage.getItem(DIARY_KEY) ?? 'null'))
    } catch {
      return emptyDiary()
    }
  },

  writeDiary(diary: Diary): void {
    try {
      localStorage.setItem(DIARY_KEY, JSON.stringify(diary))
    } catch {
      // The game says it once, when it cannot keep the progress.
    }
  },

  /** True when this player has already seen the first minute. */
  hasSeenIntro(): boolean {
    try {
      return localStorage.getItem(INTRO_KEY) !== null
    } catch {
      return false
    }
  },

  rememberIntro(): void {
    try {
      localStorage.setItem(INTRO_KEY, 'seen')
    } catch {
      // Then the player sees it again.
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

  /** The first track plays until the player chooses another one, or none. */
  readMusic(): MusicChoice {
    try {
      const kept = localStorage.getItem(MUSIC_KEY)
      return kept === 'off' ? null : (TRACKS.find((name) => name === kept) ?? TRACKS[0])
    } catch {
      return TRACKS[0]
    }
  },

  writeMusic(choice: MusicChoice): void {
    try {
      localStorage.setItem(MUSIC_KEY, choice ?? 'off')
    } catch {
      // It is only not remembered.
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
