/** What the player can read again: the latest news of this creature. The discoveries are kept in the player. */
export interface Diary {
  /** The newest one first. */
  news: Entry[]
  /** Something new came after the player opened the diary. */
  isNew: boolean
}

export interface Entry {
  title: string
  note: string
  /** When it happened, as in Date.now(). The first diaries did not keep it. */
  at?: number
}

/** Older news are forgotten. */
export const DIARY_LENGTH = 30

export function emptyDiary(): Diary {
  return { news: [], isNew: false }
}

export function writeDown(diary: Diary, entry: Entry, isNew: boolean): void {
  const { title, note, at } = entry
  diary.news.unshift({ title, note, ...(at !== undefined && { at }) })
  diary.news.length = Math.min(diary.news.length, DIARY_LENGTH)
  diary.isNew ||= isNew
}

/** Checks data that comes from outside. What is not good is left out. */
export function readDiary(data: unknown): Diary {
  if (typeof data !== 'object' || data === null) return emptyDiary()
  const { news, isNew } = data as Record<string, unknown>
  const isEntry = (value: unknown): value is Entry => {
    if (typeof value !== 'object' || value === null) return false
    const { title, note, at } = value as Record<string, unknown>
    const isTime = at === undefined || (typeof at === 'number' && Number.isFinite(at))
    return typeof title === 'string' && typeof note === 'string' && isTime
  }
  return {
    news: Array.isArray(news) ? news.filter(isEntry).slice(0, DIARY_LENGTH) : [],
    isNew: isNew === true,
  }
}
