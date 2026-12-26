import { emptyDiary, readDiary, type Diary } from '../rules/diary'
import { TRACKS, type MusicChoice } from '../sound/tracks'
import { readSave, type Save } from '../rules/save'
import type { Sleeper } from '../rules/sleep'

export const SAVE_KEY = 'cooh-save'
/** The first finished organisms were kept under this name, so it stays. */
const SLEEPERS_KEY = 'cooh-collection'
const DIARY_KEY = 'cooh-diary'
const SOUND_KEY = 'cooh-sound'
const MUSIC_KEY = 'cooh-music'
const INTRO_KEY = 'cooh-intro'

/** Throws when the data is broken: then nothing is written over it. */
function readAll(): unknown[] {
  const data: unknown = JSON.parse(localStorage.getItem(SLEEPERS_KEY) ?? '[]')
  if (!Array.isArray(data)) throw new Error('The sleeping creatures cannot be read')
  return data as unknown[]
}

/** The save in this browser. Some pages and private windows do not allow it; the game still works there. */
export const storage = {
  read(): Save | null {
    try {
      return readSave(JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null'))
    } catch {
      return null
    }
  },

  /** Returns false if the browser did not keep it. */
  write(save: Save): boolean {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save))
      return true
    } catch {
      return false
    }
  },

  /** All sleeping creatures. The oldest first. */
  readSleepers(): Sleeper[] {
    try {
      return readAll().flatMap((one) => {
        const { save, diary } = (one ?? {}) as Record<string, unknown>
        const good = readSave(save)
        return good ? [{ save: good, diary: readDiary(diary) }] : []
      })
    } catch {
      return []
    }
  },

  /** A creature falls asleep. Returns false if the browser did not keep it. */
  putToSleep({ save, diary }: Sleeper): boolean {
    try {
      localStorage.setItem(SLEEPERS_KEY, JSON.stringify([...readAll(), { save, diary }]))
      return true
    } catch {
      return false
    }
  },

  /** Only when the creature is safe in its own save. */
  forgetSleeper({ save }: Sleeper): void {
    try {
      const all = readAll()
      const at = all.findIndex((one) => {
        const same = readSave((one as Partial<Sleeper> | null)?.save)
        return same?.savedAt === save.savedAt && same.time === save.time
      })
      if (at >= 0) localStorage.setItem(SLEEPERS_KEY, JSON.stringify(all.filter((_, i) => i !== at)))
    } catch {
      // Then it is there twice, but never lost.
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
