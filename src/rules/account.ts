import { readDiary } from './diary'
import { readSave, type Save } from './save'
import type { Sleeper } from './sleep'

/** All creatures of one player: the one in the water and the sleeping ones, the oldest first. */
export interface Creatures {
  awake: Sleeper | null
  sleepers: Sleeper[]
}

/** What the browser and the account both had when they last met. */
export interface Meeting {
  /** Seconds of life of the creature in the water. */
  time: number
  sleepers: string[]
}

/** Seconds of play: two times as long as between two letters to the server. Less is not worth a second copy. */
const SHORT_PLAY = 600

/** The same sleeping creature has the same mark in every browser. */
export const markOf = ({ save }: Sleeper): string => `${save.savedAt} ${save.time}`

export const meetingOf = ({ awake, sleepers }: Creatures): Meeting => ({
  time: awake?.save.time ?? 0,
  sleepers: sleepers.map(markOf),
})

/**
 * The account has news from another computer: its creatures come, and nothing of this browser is lost.
 * `last`: null when this browser meets the account for the first time.
 * Source: discovering/08_TECH.md → The account.
 */
export function unite(here: Creatures, there: Creatures, last: Meeting | null): Creatures {
  if (!there.awake) return { awake: here.awake, sleepers: allOf(there.sleepers, here.sleepers) }
  const known = new Set(last?.sleepers)
  // A sleeper that both knew and only this browser still has was woken up on the other computer.
  const fresh = here.sleepers.filter((one) => !known.has(markOf(one)))
  if (here.awake && markOf(here.awake) !== markOf(there.awake) && wasPlayed(here.awake.save, last)) {
    fresh.push(here.awake)
  }
  return { awake: there.awake, sleepers: allOf(there.sleepers, fresh) }
}

/** The creature of this browser lived on after the last meeting, so it must not be thrown away. */
function wasPlayed({ hasTried, time }: Save, last: Meeting | null): boolean {
  return hasTried && (!last || time < last.time || time - last.time > SHORT_PLAY)
}

function allOf(first: readonly Sleeper[], second: readonly Sleeper[]): Sleeper[] {
  const marks = new Set(first.map(markOf))
  return [...first, ...second.filter((one) => !marks.has(markOf(one)))]
}

/** Checks data that comes from outside. A game that this version cannot read is an error: nothing may write over it. */
export function readCreatures(data: unknown): Creatures {
  const { awake, sleepers } = (data ?? {}) as Record<string, unknown>
  const present = readSleeper(awake)
  if (!present || !Array.isArray(sleepers)) throw new Error('The creatures of the account cannot be read')
  return { awake: present, sleepers: sleepers.flatMap((one) => readSleeper(one) ?? []) }
}

function readSleeper(data: unknown): Sleeper | null {
  const { save, diary } = (data ?? {}) as Record<string, unknown>
  const good = readSave(save)
  return good && { save: good, diary: readDiary(diary) }
}
