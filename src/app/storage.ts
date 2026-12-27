import type { Creatures, Meeting } from '../rules/account'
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
const ASKED_KEY = 'cooh-asked'
const ACCOUNT_KEY = 'cooh-account'

/** Which account this browser belongs to, and how they last met. */
export interface KnownAccount {
  id: string
  /** The edition of the creatures on the server that this browser knows. */
  edition: string | null
  last: Meeting | null
  /** The mark of the creature that was sent, while there is no answer yet. */
  sent: string | null
}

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

  /** Returns true only once in this browser: the player is asked for feedback one time. */
  mayAsk(): boolean {
    try {
      if (localStorage.getItem(ASKED_KEY) !== null) return false
      localStorage.setItem(ASKED_KEY, 'yes')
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

  readAccount(): KnownAccount | null {
    try {
      const data = JSON.parse(localStorage.getItem(ACCOUNT_KEY) ?? 'null') as KnownAccount | null
      return typeof data?.id === 'string' ? data : null
    } catch {
      return null
    }
  },

  writeAccount(account: KnownAccount): void {
    try {
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account))
    } catch {
      // Then the player signs in again next time.
    }
  },

  /** From now on the creatures live only in this browser. */
  closeAccount(): void {
    localStorage.removeItem(ACCOUNT_KEY)
  },

  /** The browser forgets the player: the creatures are safe on the server. */
  leaveAccount(): void {
    for (const key of [ACCOUNT_KEY, SAVE_KEY, DIARY_KEY, SLEEPERS_KEY]) localStorage.removeItem(key)
  },

  readCreatures(): Creatures {
    const save = storage.read()
    return { awake: save && { save, diary: storage.readDiary() }, sleepers: storage.readSleepers() }
  },

  /** All or nothing: without enough room everything stays as it was. */
  writeCreatures({ awake, sleepers }: Creatures): boolean {
    if (!awake) return false
    try {
      const before = localStorage.getItem(SLEEPERS_KEY)
      localStorage.setItem(SLEEPERS_KEY, JSON.stringify(sleepers))
      if (storage.write(awake.save)) {
        storage.writeDiary(awake.diary)
        return true
      }
      if (before === null) localStorage.removeItem(SLEEPERS_KEY)
      else localStorage.setItem(SLEEPERS_KEY, before)
    } catch {
      // Told by the answer.
    }
    return false
  },
}
