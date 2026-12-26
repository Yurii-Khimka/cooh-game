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
  compose: (index: number, random: Random) => Note[]
}

const SEA = { seconds: 15, step: 15 / 18 }
/** F, C, A minor and G with soft extra tones. Numbers are half-tones from A2. */
const SEA_CHORDS: readonly { bass: number; tones: readonly number[] }[] = [
  { bass: -4, tones: [8, 12, 15, 19, 22] },
  { bass: 3, tones: [10, 15, 19, 22, 26] },
  { bass: 0, tones: [7, 12, 15, 22, 24] },
  { bass: -2, tones: [10, 14, 17, 22, 24] },
]
/** The harp goes up and comes back, like a wave on the sand. */
const HARP = [0, 1, 2, 3, 4, 3, 2, 1]

/** Under water: waves that roll in and out, a soft harp, drops, and now and then a far voice of a whale. */
function composeSea(index: number, random: Random): Note[] {
  const chord = SEA_CHORDS[index % SEA_CHORDS.length]
  if (!chord) return []
  const { seconds, step } = SEA
  const notes: Note[] = [
    { voice: 'bass', start: 0, seconds: seconds - 4, hz: hertz(chord.bass), volume: 0.045, side: 0 },
  ]
  chord.tones.slice(0, 3).forEach((tone, i) => {
    const side = (i - 1) * 0.4
    notes.push({ voice: 'haze', start: i * 0.8, seconds: seconds - 4, hz: hertz(tone), volume: 0.016, side })
  })
  for (const at of [0, seconds / 2]) {
    const start = at + random() * 1.5
    const side = random() * 1.2 - 0.6
    const volume = between({ from: 0.018, to: 0.028 }, random)
    notes.push({
      voice: 'wave',
      start,
      seconds: 7,
      hz: between({ from: 700, to: 1200 }, random),
      volume,
      side,
    })
  }
  // The harp rests in every fourth part.
  if (index % 4 !== 3) {
    for (let i = 0; i < 16; i++) {
      if (random() < 0.22) continue
      const tone = chord.tones[HARP[i % HARP.length] ?? 0] ?? 12
      const swell = 0.4 + 0.6 * Math.sin((Math.PI * (i + 0.5)) / 16)
      const start = (i + 0.5) * step + random() * 0.05
      const side = Math.sin(i * 0.8) * 0.45
      notes.push({ voice: 'harp', start, seconds: 0, hz: hertz(tone + 12), volume: 0.02 * swell, side })
    }
  }
  const drops = Math.floor(random() * 4)
  for (let i = 0; i < drops; i++) {
    const hz = hertz(pick([34, 36, 39, 41, 43], random))
    const side = random() * 1.6 - 0.8
    notes.push({ voice: 'drop', start: random() * 13, seconds: 0, hz, to: hz * 1.5, volume: 0.012, side })
  }
  if (index % 3 === 2) {
    const [low, high] = [hertz(chord.tones[0] ?? 7), hertz(chord.tones[2] ?? 15)]
    const [hz, to] = random() < 0.5 ? [low, high] : [high, low]
    const start = 3 + random() * 4
    notes.push({ voice: 'whale', start, seconds: 4.5, hz, to, volume: 0.018, side: random() - 0.5 })
  }
  return notes
}

const GARDEN = { seconds: 20 }
/** A, B, C, E, F: an old Japanese scale (hirajoshi). It has only white keys, like the tones of the game. */
const SCALE = [12, 14, 15, 19, 20, 24, 26, 27, 31, 32, 36]

/** A quiet garden: a deep drone, singing bowls, a few plucked strings, a bamboo flute, and much silence. */
function composeGarden(index: number, random: Random): Note[] {
  const { seconds } = GARDEN
  const notes: Note[] = [
    { voice: 'drone', start: 0, seconds: seconds - 5, hz: hertz(0), volume: 0.026, side: -0.2 },
    {
      voice: 'drone',
      start: 2,
      seconds: seconds - 7,
      hz: hertz(index % 4 === 2 ? 8 : 7),
      volume: 0.018,
      side: 0.2,
    },
    { voice: 'bowl', start: 0.2, seconds: 0, hz: hertz(index % 2 ? 19 : 12), volume: 0.026, side: 0.3 },
  ]
  // The strings ask, then wait. Every third part is empty.
  if (index % 3 !== 2) {
    let at = Math.floor(random() * 6) + 2
    let start = 3 + random() * 2
    const count = 4 + Math.floor(random() * 4)
    for (let i = 0; i < count; i++) {
      const hz = hertz(SCALE[at] ?? 24)
      const volume = between({ from: 0.018, to: 0.028 }, random)
      notes.push({ voice: 'string', start, seconds: 0, hz, volume, side: -0.35 + random() * 0.3 })
      at = Math.max(1, Math.min(SCALE.length - 1, at + pick([-2, -1, -1, 1, 1, 2], random)))
      // Short steps, and sometimes a long breath.
      start += random() < 0.3 ? 2.4 : 0.8
    }
  }
  if (index % 2 === 1) {
    let at = 5 + Math.floor(random() * 3)
    let start = 10 + random()
    for (let i = 0; i < 3; i++) {
      const to = hertz(SCALE[at] ?? 24)
      const long = i === 2 ? 3 : 1.5
      // The breath comes to its tone from a little below.
      notes.push({ voice: 'flute', start, seconds: long, hz: to * 0.95, to, volume: 0.016, side: 0.3 })
      at = Math.max(3, Math.min(8, at + pick([-2, -1, 1], random)))
      start += long + 0.5
    }
  }
  return notes
}

export const SCORES: Record<TrackName, Track> = {
  space: { seconds: CHORD_SECONDS, volume: 1, compose: composeChord },
  sea: { seconds: SEA.seconds, volume: 1, compose: composeSea },
  garden: { seconds: GARDEN.seconds, volume: 1.7, compose: composeGarden },
}

/** Space, sea, garden, no music, and again from the start. */
export function nextMusic(now: MusicChoice): MusicChoice {
  return now === null ? TRACKS[0] : (TRACKS[TRACKS.indexOf(now) + 1] ?? null)
}
