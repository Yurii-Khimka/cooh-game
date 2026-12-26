import { between, type Random } from '../rules/random'

/** How a note is played. */
export type Voice =
  /** Space: a wide slow pad, a deep bass, a small bell, a soft pulse. */
  | 'pad'
  | 'bass'
  | 'bell'
  | 'pulse'
  /** Sea: a soft long tone, a wave of noise, a harp, a drop, a far whale. */
  | 'haze'
  | 'wave'
  | 'harp'
  | 'drop'
  | 'whale'
  /** Garden: a deep drone, a singing bowl, a plucked string, a bamboo flute. */
  | 'drone'
  | 'bowl'
  | 'string'
  | 'flute'

export interface Note {
  voice: Voice
  /** Seconds from the start of the chord. */
  start: number
  /** Until it begins to fade. */
  seconds: number
  hz: number
  /** Some voices slide to this tone. */
  to?: number
  volume: number
  /** From -1 (left) to 1 (right). */
  side: number
}

/** One chord lasts this long, in seconds. */
export const CHORD_SECONDS = 16
const BEAT = CHORD_SECONDS / 24

/**
 * Four wide chords in A minor and C major: the short tones of the game (C, E, G, A) sound well with each one.
 * Numbers are half-tones from A2.
 */
const CHORDS: readonly { bass: number; pad: readonly number[] }[] = [
  { bass: 0, pad: [7, 12, 15, 22, 26] },
  { bass: -4, pad: [8, 12, 15, 19, 27] },
  { bass: 3, pad: [10, 15, 17, 22, 26] },
  { bass: -2, pad: [10, 12, 17, 22, 27] },
]

/** A, C, D, E, G: no two of them hurt each other. */
const BELLS: readonly number[] = [24, 27, 29, 31, 34, 36, 39]

/** Out of every six chords the pulse plays in the last two: the music breathes. */
const PULSE = { every: 6, from: 4 }

export const hertz = (halfTones: number): number => 110 * 2 ** (halfTones / 12)

/** Writes the music of one chord. It never ends and never repeats exactly. */
export function composeChord(index: number, random: Random): Note[] {
  const chord = CHORDS[index % CHORDS.length]
  if (!chord) return []
  const notes: Note[] = [
    { voice: 'bass', start: 0, seconds: CHORD_SECONDS - 4, hz: hertz(chord.bass), volume: 0.05, side: 0 },
  ]
  chord.pad.forEach((tone, i) => {
    notes.push({
      voice: 'pad',
      // The voices come one after another, like slow waves.
      start: i * between({ from: 0.3, to: 0.9 }, random),
      seconds: CHORD_SECONDS - 3,
      hz: hertz(tone),
      volume: 0.017 - i * 0.0018,
      side: (i % 2 ? 1 : -1) * (0.15 + i * 0.12),
    })
  })

  const bells = Math.floor(random() * 4)
  for (let i = 0; i < bells; i++) {
    notes.push({
      voice: 'bell',
      start: BEAT * (3 + Math.floor(random() * 18)),
      seconds: 0,
      hz: hertz(pick(BELLS, random)),
      volume: between({ from: 0.012, to: 0.024 }, random),
      side: random() * 1.4 - 0.7,
    })
  }

  if (index % PULSE.every >= PULSE.from) {
    const steps = CHORD_SECONDS / BEAT
    for (let step = 0; step < steps; step++) {
      if (random() < 0.25) continue
      const tone = chord.pad[step % chord.pad.length] ?? 12
      // It grows from nothing and goes back to nothing.
      const swell = Math.sin((Math.PI * (step + 0.5)) / steps)
      notes.push({
        voice: 'pulse',
        start: step * BEAT,
        seconds: 0,
        hz: hertz(tone + 12),
        volume: 0.013 * swell,
        side: Math.sin(step * 0.8) * 0.5,
      })
    }
  }
  return notes
}

export function pick(list: readonly number[], random: Random): number {
  return list[Math.floor(random() * list.length)] ?? 24
}
