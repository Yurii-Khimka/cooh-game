import type { Random } from '../rules/random'
import { createRoom } from './noise'
import { CHORD_SECONDS, composeChord, type Note } from './score'

/** Seconds of music that are ready before they are heard. */
const AHEAD = 6
const CHECK_EVERY = 2000
const ROOM = { seconds: 5, wet: 0.9 }
const ECHO = { seconds: CHORD_SECONDS / 24 / 2 + CHORD_SECONDS / 24, again: 0.42, wet: 0.5 }
/** The pads open and close slowly, like light under water. */
const PAD = { attack: 5, release: 7, dark: 420, bright: 1100, apart: 4 }

/** Quiet endless music. It is written chord by chord while it plays; there is no sound file. */
export class Music {
  private readonly dry: GainNode
  private readonly echo: GainNode
  private readonly room: GainNode
  private next = 0
  private nextAt: number

  constructor(
    private readonly context: BaseAudioContext,
    output: AudioNode,
    private readonly random: Random,
  ) {
    this.dry = context.createGain()
    this.echo = context.createGain()
    this.room = context.createGain()
    this.dry.connect(output)

    const space = context.createConvolver()
    space.buffer = createRoom(context, ROOM.seconds)
    const wet = context.createGain()
    wet.gain.value = ROOM.wet
    this.room.connect(space).connect(wet).connect(output)

    const delay = context.createDelay(2)
    delay.delayTime.value = ECHO.seconds
    const again = context.createGain()
    again.gain.value = ECHO.again
    this.echo.gain.value = ECHO.wet
    this.echo.connect(delay).connect(again).connect(delay)
    delay.connect(output)
    delay.connect(this.room)
    this.nextAt = context.currentTime + 0.5
  }

  /** Writes the next chords in time. A hidden tab stops the clock of the sound, so nothing piles up. */
  start(): void {
    this.writeUntil(this.context.currentTime + AHEAD)
    setInterval(() => this.writeUntil(this.context.currentTime + AHEAD), CHECK_EVERY)
  }

  writeUntil(time: number): void {
    while (this.nextAt < time) {
      for (const note of composeChord(this.next, this.random)) this.play(note, this.nextAt + note.start)
      this.next += 1
      this.nextAt += CHORD_SECONDS
    }
  }

  private play(note: Note, at: number): void {
    const { context } = this
    const side = context.createStereoPanner()
    side.pan.value = note.side
    side.connect(this.dry)
    side.connect(this.room)
    if (note.voice === 'pad') return this.playPad(note, at, side)
    if (note.voice === 'bass') return this.playBass(note, at, side)
    side.connect(this.echo)
    // A bell rings long, a pulse is short and dark.
    const isBell = note.voice === 'bell'
    this.pluck(note.hz, note.volume, at, isBell ? 3.5 : 0.9, isBell ? 0.03 : 0.05, side)
    if (isBell) this.pluck(note.hz * 2, note.volume * 0.25, at, 1.6, 0.02, side)
  }

  private playPad({ hz, volume, seconds }: Note, at: number, output: AudioNode): void {
    const { attack, release, dark, bright, apart } = PAD
    const end = at + seconds + release
    const filter = this.context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(dark, at)
    filter.frequency.linearRampToValueAtTime(bright, at + seconds * 0.6)
    filter.frequency.linearRampToValueAtTime(dark, end)
    const level = this.swell(volume, at, attack, seconds, release)
    filter.connect(level).connect(output)
    for (const detune of [-apart, apart]) this.tone('sawtooth', hz, detune, at, end).connect(filter)
  }

  private playBass({ hz, volume, seconds }: Note, at: number, output: AudioNode): void {
    const level = this.swell(volume, at, 4, seconds, 5)
    this.tone('sine', hz, 0, at, at + seconds + 5).connect(level)
    level.connect(output)
  }

  private swell(volume: number, at: number, attack: number, hold: number, release: number): GainNode {
    const level = this.context.createGain()
    level.gain.setValueAtTime(0, at)
    level.gain.linearRampToValueAtTime(volume, at + attack)
    level.gain.setValueAtTime(volume, at + hold)
    level.gain.linearRampToValueAtTime(0, at + hold + release)
    return level
  }

  private pluck(
    hz: number,
    volume: number,
    at: number,
    ring: number,
    attack: number,
    output: AudioNode,
  ): void {
    if (volume <= 0) return
    const level = this.context.createGain()
    level.gain.setValueAtTime(0, at)
    level.gain.linearRampToValueAtTime(volume, at + attack)
    level.gain.setTargetAtTime(0, at + attack, ring / 5)
    this.tone('sine', hz, 0, at, at + attack + ring * 1.6)
      .connect(level)
      .connect(output)
  }

  private tone(type: OscillatorType, hz: number, detune: number, from: number, to: number): OscillatorNode {
    const tone = this.context.createOscillator()
    tone.type = type
    tone.frequency.value = hz
    tone.detune.value = detune
    tone.start(from)
    tone.stop(to)
    return tone
  }
}
