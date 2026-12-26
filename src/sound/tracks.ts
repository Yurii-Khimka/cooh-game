import { between, type Random } from '../rules/random'
import { CHORD_SECONDS, composeChord, hertz, pick, type Note } from './score'

/** The three moods of the music. Source: discovering/07_UI_UX.md → Sound. */
export const TRACKS = ['space', 'sea', 'garden'] as const
export type TrackName = (typeof TRACKS)[number]
/** Null: no music, only the sounds of the game. */
export type MusicChoice = TrackName | null

/** A track is written part by part. A part lasts `seconds`. */
export interface Track {
  seconds: number
  /** So all tracks sound equally loud. */
  volume: number
  /** How much of it goes into the huge room. A big room makes everything heavy and far. */
  room: number
  /** How loud the water of the game is under it. */
  water: number
  compose: (index: number, random: Random) => Note[]
}

/** Six short steps in a bar, like a boat that rocks. */
const SEA = { step: 0.36, bar: 6, bars: 4 }
const SEA_SECONDS = SEA.step * SEA.bar * SEA.bars
/** C, F, G and A minor on a guitar: a low string and three high ones. Numbers are half-tones from A2. */
const STRINGS = { C: [3, 10, 15, 19], F: [-4, 8, 12, 15], G: [-2, 10, 14, 17], Am: [0, 7, 12, 15] } as const
/** Two chords in each part. It always comes home to C. */
const SEA_WAY = [
  ['C', 'F'],
  ['C', 'G'],
  ['Am', 'F'],
  ['G', 'C'],
] as const
const FINGERS = [0, 1, 2, 3, 2, 1]
/** C, D, E, G, A in two octaves. No two of these tones hurt each other. */
const LIGHT = [15, 17, 19, 22, 24, 27, 29, 31, 34, 36, 39]

/** A sunny shore: a guitar that rocks like a boat, a few warm tones of a marimba, and the surf. */
function composeSea(index: number, random: Random): Note[] {
  const { step, bar, bars } = SEA
  const notes: Note[] = []
  const side = random() * 0.8 - 0.4
  const start = random() * 1.5
  const volume = between({ from: 0.014, to: 0.021 }, random)
  notes.push(
    { voice: 'wave', start, seconds: 5, hz: between({ from: 700, to: 1100 }, random), volume, side },
    { voice: 'foam', start: start + 2.4, seconds: 4.5, hz: 1800, volume: volume * 0.5, side: -side },
  )
  // From time to time only the sea is heard.
  if (index % 9 === 8) return notes

  const chords = SEA_WAY[index % SEA_WAY.length] ?? SEA_WAY[0]
  for (let i = 0; i < bar * bars; i++) {
    const strings = STRINGS[chords[i < (bar * bars) / 2 ? 0 : 1]]
    const finger = FINGERS[i % bar] ?? 0
    if (finger > 0 && random() < 0.12) continue
    // The first and the fourth step are a little stronger: there the boat goes down.
    const weight = i % bar === 0 ? 1 : i % bar === 3 ? 0.8 : 0.6
    notes.push({
      voice: 'guitar',
      start: i * step + random() * 0.025,
      seconds: 0,
      hz: hertz(strings[finger] ?? 15),
      volume: 0.05 * weight * between({ from: 0.85, to: 1 }, random),
      side: -0.25,
    })
  }
  // The marimba sings a short line and then listens.
  if (index % 4 === 1 || index % 4 === 2) {
    let at = 4 + Math.floor(random() * 4)
    for (const when of [0, 3, 5, 6, 12, 15, 18]) {
      if (random() < 0.25) continue
      const hz = hertz(LIGHT[at] ?? 27)
      notes.push({ voice: 'marimba', start: when * step, seconds: 0, hz, volume: 0.026, side: 0.3 })
      at = Math.max(3, Math.min(9, at + pick([-2, -1, -1, 1, 1, 2], random)))
    }
  }
  return notes
}

const GARDEN = { seconds: 15, step: 1.25 }
/** Two tones for the left hand; nothing is lower than E3, so nothing presses. */
const LEFT_HAND = [
  [15, 22],
  [8, 15],
  [7, 15],
  [10, 17],
] as const

/** A garden in the morning: a few light tones of a quiet piano, now and then a small bird, and much silence. */
function composeGarden(index: number, random: Random): Note[] {
  const { step } = GARDEN
  const notes: Note[] = []
  const piano = (start: number, tone: number, volume: number): void => {
    const side = Math.max(-0.4, Math.min(0.4, (tone - 24) / 30))
    notes.push({ voice: 'piano', start: start + random() * 0.04, seconds: 0, hz: hertz(tone), volume, side })
  }
  const left = LEFT_HAND[index % LEFT_HAND.length] ?? LEFT_HAND[0]
  piano(0, left[0], 0.024)
  piano(step / 2, left[1], 0.02)
  piano(step * 6, left[1], 0.016)
  // Every fourth part is a rest.
  if (index % 4 !== 3) {
    let at = 6 + Math.floor(random() * 3)
    const line = random() < 0.5 ? [1, 2, 3, 5, 8] : [1, 2, 4, 7, 8]
    for (const [i, when] of line.entries()) {
      piano(when * step, LIGHT[at] ?? 27, 0.026 - i * 0.002)
      // It goes up like a question and comes down like an answer.
      at = Math.max(5, Math.min(10, at + (i < 2 ? 1 : -1) * (random() < 0.7 ? 1 : 2)))
    }
  }
  if (random() < 0.35) {
    const first = 9 + random() * 3
    const side = random() < 0.5 ? -0.7 : 0.7
    const calls = 2 + Math.floor(random() * 2)
    for (let i = 0; i < calls; i++) {
      const hz = between({ from: 2300, to: 2900 }, random)
      notes.push({
        voice: 'bird',
        start: first + i * 0.24,
        seconds: 0.09,
        hz,
        to: hz * 1.25,
        volume: 0.003,
        side,
      })
    }
  }
  return notes
}

export const SCORES: Record<TrackName, Track> = {
  space: { seconds: CHORD_SECONDS, volume: 1, room: 1, water: 1, compose: composeChord },
  sea: { seconds: SEA_SECONDS, volume: 1.5, room: 0.12, water: 0.21, compose: composeSea },
  garden: { seconds: GARDEN.seconds, volume: 1.7, room: 0.3, water: 0.2, compose: composeGarden },
}

/** Space, sea, garden, no music, and again from the start. */
export function nextMusic(now: MusicChoice): MusicChoice {
  return now === null ? TRACKS[0] : (TRACKS[TRACKS.indexOf(now) + 1] ?? null)
}
