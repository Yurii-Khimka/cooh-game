import { describe, expect, it } from 'vitest'
import { markOf, meetingOf, readCreatures, unite, type Creatures } from '../../src/rules/account'
import { choicesOf } from '../../src/rules/choices'
import { emptyDiary } from '../../src/rules/diary'
import { createRandom } from '../../src/rules/random'
import type { Sleeper } from '../../src/rules/sleep'
import { pack, unpack } from '../../src/account/shelf'

const random = createRandom(4)

function creature(stage: number, savedAt: number, time: number): Sleeper {
  const [save] = choicesOf(stage, random, savedAt)
  if (!save) throw new Error('No creature')
  return { save: { ...save, savedAt, time, hasTried: true }, diary: emptyDiary() }
}
const later = ({ save, diary }: Sleeper, seconds: number): Sleeper => ({
  save: { ...save, time: save.time + seconds, savedAt: save.savedAt + seconds * 1000 },
  diary,
})

const [organism, cell, molecule] = [creature(5, 1000, 9000), creature(4, 2000, 5000), creature(1, 3000, 50)]
const there: Creatures = { awake: organism, sleepers: [cell] }

describe('the creatures of the account and of the browser', () => {
  it('come to an empty browser', () => {
    expect(unite({ awake: null, sleepers: [] }, there, null)).toEqual(there)
  })

  it('replace a game that nobody has played', () => {
    const fresh = { save: { ...molecule.save, hasTried: false }, diary: emptyDiary() }
    expect(unite({ awake: fresh, sleepers: [] }, there, null)).toEqual(there)
  })

  it('live together after the first meeting: the one from here falls asleep', () => {
    const both = unite({ awake: molecule, sleepers: [cell] }, there, null)
    expect(both).toEqual({ awake: organism, sleepers: [cell, molecule] })
  })

  it('do not double when the browser only waited for a while', () => {
    const last = meetingOf(there)
    expect(unite({ awake: later(organism, 200), sleepers: [cell] }, there, last)).toEqual(there)
  })

  it('are both kept when both were played for long', () => {
    const last = meetingOf(there)
    const long = later(organism, 5000)
    const far: Creatures = { awake: later(organism, 9000), sleepers: [cell] }
    expect(unite({ awake: long, sleepers: [cell] }, far, last).sleepers.map(markOf)).toEqual(
      [cell, long].map(markOf),
    )
  })

  it('do not bring back a sleeper that woke up on the other computer', () => {
    const last = meetingOf(there)
    const far: Creatures = { awake: later(cell, 100), sleepers: [organism] }
    expect(unite(there, far, last)).toEqual(far)
  })

  it('keep a new game that began here', () => {
    const last = meetingOf(there)
    const far: Creatures = { awake: later(organism, 900), sleepers: [cell] }
    const both = unite({ awake: molecule, sleepers: [cell, organism] }, far, last)
    expect(both.sleepers).toEqual([cell, organism, molecule])
  })

  it('go through the packing without a change', async () => {
    expect(readCreatures(await unpack(await pack(there)))).toEqual(there)
  })

  it('are never read as nothing when they are broken', () => {
    for (const broken of [
      null,
      {},
      { awake: null, sleepers: [] },
      { awake: organism },
      { awake: { save: 5 }, sleepers: [] },
    ]) {
      expect(() => readCreatures(broken)).toThrow()
    }
  })
})
