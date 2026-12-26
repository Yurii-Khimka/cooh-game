import type { Random } from '../rules/random'
import { createGuitarTone } from './guitar'
import { createRoom, createWaterNoise } from './noise'
import { CHORD_SECONDS, type Note } from './score'
import { SCORES, type MusicChoice, type Track } from './tracks'

/** Seconds of music that are ready before they are heard. */
const AHEAD = 6
const CHECK_EVERY = 2000
const ROOM = { seconds: 5, wet: 0.9 }
const ECHO = { seconds: CHORD_SECONDS / 24 / 2 + CHORD_SECONDS / 24, again: 0.42, wet: 0.5 }
/** The pads open and close slowly, like light under water. */
const PAD = { attack: 5, release: 7, dark: 420, bright: 1100, apart: 4 }
/** The old track goes away while the new one begins. In seconds. */
const CHANGE = { fade: 1, gone: 8, starts: 0.5 }
/** A piano with a cloth on its strings: the high tones are weak and go away first. */
const PIANO = [
  { times: 1, share: 1, ring: 5 },
  { times: 1.0008, share: 0.6, ring: 6 },
  { times: 2.001, share: 0.3, ring: 2.8 },
  { times: 3.003, share: 0.1, ring: 1.6 },
  { times: 4.008, share: 0.04, ring: 0.8 },
] as const

/** One track that plays. Everything of it goes through these two doors, so it can fade away as a whole. */
interface Playing {
  track: Track
  main: GainNode
  echo: GainNode
  next: number
  nextAt: number
}

/** Quiet endless music. It is written part by part while it plays; there is no sound file. */
export class Music {
  private readonly output: GainNode
  private readonly echo: GainNode
  private readonly room: GainNode
  private noise: AudioBuffer | null = null
  /** Each tone of the guitar is made once. */
  private readonly tones = new Map<number, AudioBuffer>()
  private playing: Playing | null = null

  constructor(
    private readonly context: BaseAudioContext,
    output: AudioNode,
    private readonly random: Random,
  ) {
    this.output = context.createGain()
    this.echo = context.createGain()
    this.room = context.createGain()
    this.output.connect(output)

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
  }

  /** Writes the next parts in time. A hidden tab stops the clock of the sound, so nothing piles up. */
  start(): void {
    setInterval(() => this.writeUntil(this.context.currentTime + AHEAD), CHECK_EVERY)
  }

  /** The old track fades away and the new one begins. */
  change(choice: MusicChoice): void {
    const { context, playing } = this
    const now = context.currentTime
    if (playing) {
      for (const door of [playing.main, playing.echo]) {
        door.gain.setTargetAtTime(0, now, CHANGE.fade)
        setTimeout(() => door.disconnect(), CHANGE.gone * 1000)
      }
    }
    this.playing = null
    if (!choice) return
    const main = context.createGain()
    const echo = context.createGain()
    main.gain.value = echo.gain.value = SCORES[choice].volume
    main.connect(this.output)
    const room = context.createGain()
    room.gain.value = SCORES[choice].room
    main.connect(room).connect(this.room)
    echo.connect(this.echo)
    this.playing = { track: SCORES[choice], main, echo, next: 0, nextAt: now + CHANGE.starts }
    this.writeUntil(now + AHEAD)
  }

  writeUntil(time: number): void {
    const { playing } = this
    if (!playing) return
    while (playing.nextAt < time) {
      for (const note of playing.track.compose(playing.next, this.random)) {
        this.play(note, playing.nextAt + note.start, playing)
      }
      playing.next += 1
      playing.nextAt += playing.track.seconds
    }
  }

  private play(note: Note, at: number, { main, echo }: Playing): void {
    const side = this.context.createStereoPanner()
    side.pan.value = note.side
    side.connect(main)
    const { hz, volume } = note
    switch (note.voice) {
      case 'pad':
        return this.playPad(note, at, side)
      case 'bass':
        return this.playLong(note, at, side, 'sine', 4, 5)
      case 'guitar':
        return this.playGuitar(note, at, side)
      case 'marimba':
        this.pluck(hz, volume, at, 1.3, 0.004, side)
        return this.pluck(hz * 4, volume * 0.12, at, 0.25, 0.002, side)
      case 'wave':
        return this.playWave(note, at, side)
      case 'foam':
        return this.playFoam(note, at, side)
      case 'piano':
        for (const { times, share, ring } of PIANO)
          this.pluck(hz * times, volume * share, at, ring, 0.012, side)
        return
      case 'bird':
        return this.playBird(note, at, side)
      case 'bell':
        side.connect(echo)
        this.pluck(hz, volume, at, 3.5, 0.03, side)
        return this.pluck(hz * 2, volume * 0.25, at, 1.6, 0.02, side)
      case 'pulse':
        side.connect(echo)
        return this.pluck(hz, volume, at, 0.9, 0.05, side)
    }
  }

  private playPad({ hz, volume, seconds }: Note, at: number, output: AudioNode): void {
    const { attack, release, dark, bright, apart } = PAD
    const end = at + seconds + release
    const filter = this.lowpass(dark, at)
    filter.frequency.linearRampToValueAtTime(bright, at + seconds * 0.6)
    filter.frequency.linearRampToValueAtTime(dark, end)
    const level = this.swell(volume, at, attack, seconds, release)
    filter.connect(level).connect(output)
    for (const detune of [-apart, apart]) this.tone('sawtooth', hz, detune, at, end).connect(filter)
  }

  private playLong(
    { hz, volume, seconds }: Note,
    at: number,
    output: AudioNode,
    type: OscillatorType,
    attack: number,
    release: number,
  ): void {
    const level = this.swell(volume, at, attack, seconds, release)
    this.tone(type, hz, 0, at, at + seconds + release).connect(level)
    level.connect(output)
  }

  /** Noise that gets brighter while the wave comes, and darker while it goes. `hz`: its brightest moment. */
  private playWave({ hz, volume, seconds }: Note, at: number, output: AudioNode): void {
    const end = at + seconds + 3
    const noise = this.hiss(at, end)
    const filter = this.lowpass(180, at)
    filter.frequency.linearRampToValueAtTime(hz, at + seconds * 0.55)
    filter.frequency.linearRampToValueAtTime(160, end)
    const level = this.swell(volume * 6, at, seconds * 0.55, seconds * 0.6, seconds * 0.4 + 3)
    noise.connect(filter).connect(level).connect(output)
  }

  /** The small bubbles after the wave: only high soft noise. */
  private playFoam({ hz, volume, seconds }: Note, at: number, output: AudioNode): void {
    const filter = this.context.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = hz
    const level = this.swell(volume * 14, at, 0.9, 1, seconds)
    this.hiss(at, at + seconds + 1.1)
      .connect(filter)
      .connect(level)
      .connect(output)
  }

  private playGuitar({ hz, volume }: Note, at: number, output: AudioNode): void {
    const { context, tones } = this
    const buffer = tones.get(hz) ?? createGuitarTone(context, hz)
    tones.set(hz, buffer)
    const tone = context.createBufferSource()
    tone.buffer = buffer
    const level = context.createGain()
    level.gain.value = volume
    tone.connect(level).connect(output)
    tone.start(at)
  }

  private playBird({ hz, to = hz, volume, seconds }: Note, at: number, output: AudioNode): void {
    const end = at + seconds
    const tone = this.tone('sine', hz, 0, at, end + 0.06)
    tone.frequency.setValueAtTime(hz, at)
    tone.frequency.exponentialRampToValueAtTime(to, at + seconds * 0.5)
    tone.frequency.exponentialRampToValueAtTime(hz * 0.95, end)
    tone.connect(this.swell(volume, at, seconds * 0.3, seconds * 0.5, seconds * 0.5)).connect(output)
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
    { type = 'sine', from = 1, slide = 0 }: { type?: OscillatorType; from?: number; slide?: number } = {},
  ): void {
    if (volume <= 0) return
    const level = this.context.createGain()
    level.gain.setValueAtTime(0, at)
    level.gain.linearRampToValueAtTime(volume, at + attack)
    level.gain.setTargetAtTime(0, at + attack, ring / 5)
    const tone = this.tone(type, hz, 0, at, at + attack + ring * 1.6)
    if (slide > 0) {
      tone.frequency.setValueAtTime(hz * from, at)
      tone.frequency.exponentialRampToValueAtTime(hz, at + slide)
    }
    tone.connect(level).connect(output)
  }

  private lowpass(hz: number, at: number): BiquadFilterNode {
    const filter = this.context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(hz, at)
    return filter
  }

  private hiss(from: number, to: number): AudioBufferSourceNode {
    this.noise ??= createWaterNoise(this.context, 6, 1)
    const noise = this.context.createBufferSource()
    noise.buffer = this.noise
    noise.loop = true
    noise.start(from, this.random() * 5)
    noise.stop(to)
    return noise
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
