import { describe, expect, it } from 'vitest'
import { createRandom } from '../../src/rules/random'
import { CHORD_SECONDS, composeChord } from '../../src/sound/score'

/** The white keys: A minor and C major. */
const WHITE = [0, 2, 3, 5, 7, 8, 10]

describe('the music', () => {
  const random = createRandom(1)
  const chords = Array.from({ length: 60 }, (_, i) => composeChord(i, random))

  it('uses only notes that fit the tones of the game', () => {
    for (const { hz } of chords.flat()) {
      const halfTones = 12 * Math.log2(hz / 110)
      expect(Math.abs(halfTones - Math.round(halfTones))).toBeLessThan(0.001)
      expect(WHITE).toContain(((Math.round(halfTones) % 12) + 12) % 12)
    }
  })

  it('is always quieter than the tones of the game', () => {
    for (const { volume, voice } of chords.flat()) expect(volume).toBeLessThan(voice === 'bass' ? 0.06 : 0.03)
  })

  it('keeps every note in its chord and breathes', () => {
    for (const notes of chords) for (const { start } of notes) expect(start).toBeLessThan(CHORD_SECONDS)
    const withPulse = chords.filter((notes) => notes.some(({ voice }) => voice === 'pulse'))
    expect(withPulse).toHaveLength(20)
  })
})
