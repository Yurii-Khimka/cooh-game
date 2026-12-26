import { describe, expect, it } from 'vitest'
import { createRandom } from '../../src/rules/random'
import { CHORD_SECONDS, composeChord } from '../../src/sound/score'
import { nextMusic, SCORES, TRACKS, type MusicChoice } from '../../src/sound/tracks'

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

describe.each(TRACKS)('the track "%s"', (name) => {
  const random = createRandom(7)
  const { seconds, compose } = SCORES[name]
  const parts = Array.from({ length: 60 }, (_, i) => compose(i, random))

  it('uses only the white keys, so the tones of the game fit', () => {
    for (const { hz, to, voice } of parts.flat()) {
      // Water has no tone, and a flute comes to its tone from below.
      if (voice === 'wave' || voice === 'drop') continue
      const halfTones = Math.round(12 * Math.log2((voice === 'flute' ? (to ?? hz) : hz) / 110))
      expect(WHITE).toContain(((halfTones % 12) + 12) % 12)
    }
  })

  it('is quiet, never empty and stays in its part', () => {
    for (const notes of parts) {
      expect(notes.length).toBeGreaterThan(2)
      for (const { volume, start } of notes) {
        expect(volume).toBeLessThan(0.06)
        expect(start).toBeGreaterThanOrEqual(0)
        expect(start).toBeLessThan(seconds)
      }
    }
  })
})

it('the button goes through all tracks and "no music"', () => {
  const seen: MusicChoice[] = ['space']
  for (let i = 0; i < 4; i++) seen.push(nextMusic(seen.at(-1) ?? null))
  expect(seen).toEqual(['space', 'sea', 'garden', null, 'space'])
})
