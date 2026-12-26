import type { Random } from '../rules/random'
import { MELODIES, type Melody, type MelodyName } from './melodies'
import { Music } from './music'
import { nextMusic, SCORES, type MusicChoice } from './tracks'
import { createWaterNoise } from './noise'

/** Seconds between the starts of two notes. */
const NOTE_STEP = 0.09
const ATTACK = 0.02
const SILENCE = 0.0001
/** The quiet sound of water: soft noise that slowly rises and falls. */
const WATER = { volume: 0.05, seconds: 8, join: 1, tone: 320, wave: { every: 9, depth: 0.35 } }
/** On pause the music goes on, but softer. */
const CALM_MUSIC = 0.4
/** How fast the sound comes and goes, in seconds. */
const FADE = 0.4

/** All sounds of the game. Browsers allow sound only after the player's first action. */
export class Sound {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private water: GainNode | null = null
  private music: GainNode | null = null
  private player: Music | null = null
  private isCalm = false

  constructor(
    private isOn: boolean,
    private choice: MusicChoice,
    private readonly random: Random,
  ) {
    const wake = (): void => {
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
      this.wake()
    }
    window.addEventListener('pointerdown', wake)
    window.addEventListener('keydown', wake)
    document.addEventListener('visibilitychange', () => {
      const change = document.hidden ? this.context?.suspend() : this.context?.resume()
      change?.catch(warn)
    })
  }

  get on(): boolean {
    return this.isOn
  }

  toggle(): void {
    this.isOn = !this.isOn
    this.wake()
    if (this.master && this.context) fade(this.master.gain, this.isOn ? 1 : 0, this.context)
    if (this.isOn) this.play('soundOn')
  }

  get track(): MusicChoice {
    return this.choice
  }

  /** The next track, or no music. The sounds of the game stay as they are. */
  changeMusic(): void {
    this.choice = nextMusic(this.choice)
    if (!this.context) return this.wake()
    this.player?.change(this.choice)
    if (this.water) fade(this.water.gain, this.waterLevel, this.context)
  }

  /** On pause the water is silent and the music is softer. */
  calm(isCalm: boolean): void {
    if (isCalm === this.isCalm) return
    this.isCalm = isCalm
    if (!this.context) return
    if (this.water) fade(this.water.gain, this.waterLevel, this.context)
    if (this.music) fade(this.music.gain, isCalm ? CALM_MUSIC : 1, this.context)
  }

  /** Silent on pause, and quieter under a light track. */
  private get waterLevel(): number {
    if (this.isCalm) return 0
    return this.choice ? SCORES[this.choice].water : 1
  }

  play(name: MelodyName): void {
    if (this.isOn && this.context && this.master) playMelody(this.context, this.master, MELODIES[name])
  }

  private wake(): void {
    if (this.context) return
    try {
      const context = new AudioContext()
      this.context = context
      this.master = context.createGain()
      this.master.gain.value = this.isOn ? 1 : 0
      this.master.connect(context.destination)
      this.water = context.createGain()
      this.water.gain.value = 0
      this.water.connect(this.master)
      startWater(context, this.water)
      fade(this.water.gain, this.waterLevel, context)
      this.music = context.createGain()
      this.music.gain.value = this.isCalm ? CALM_MUSIC : 1
      this.music.connect(this.master)
      this.player = new Music(context, this.music, this.random)
      this.player.change(this.choice)
      this.player.start()
      context.resume().catch(warn)
    } catch (error) {
      // The game is fine without sound.
      warn(error)
    }
  }
}

const warn = (error: unknown): void => console.warn('No sound', error)

function fade(gain: AudioParam, to: number, { currentTime }: BaseAudioContext): void {
  gain.cancelScheduledValues(currentTime)
  gain.setTargetAtTime(to, currentTime, FADE / 3)
}

export function playMelody(context: BaseAudioContext, output: AudioNode, melody: Melody): void {
  const { notes, seconds, volume, wave = 'sine' } = melody
  notes.forEach((note, i) => {
    const start = context.currentTime + i * NOTE_STEP
    const tone = context.createOscillator()
    tone.type = wave
    tone.frequency.value = note
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(volume, start + ATTACK)
    gain.gain.exponentialRampToValueAtTime(SILENCE, start + seconds)
    tone.connect(gain).connect(output)
    tone.start(start)
    tone.stop(start + seconds + 0.05)
  })
}

export function startWater(context: BaseAudioContext, output: AudioNode): void {
  const { volume, tone, wave } = WATER
  const noise = context.createBufferSource()
  noise.buffer = createWaterNoise(context, WATER.seconds, WATER.join)
  noise.loop = true
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = tone
  const level = context.createGain()
  level.gain.value = volume
  const swell = context.createOscillator()
  swell.frequency.value = 1 / wave.every
  const depth = context.createGain()
  depth.gain.value = volume * wave.depth
  swell.connect(depth).connect(level.gain)
  noise.connect(filter).connect(level).connect(output)
  noise.start()
  swell.start()
}
