import { createRandom } from '../rules/random'
import { MELODIES, type Melody, type MelodyName } from './melodies'

/** Seconds between the starts of two notes. */
const NOTE_STEP = 0.09
const ATTACK = 0.02
const SILENCE = 0.0001
/** The quiet sound of water: soft noise that slowly rises and falls. */
const WATER = { volume: 0.05, seconds: 8, join: 1, tone: 320, wave: { every: 9, depth: 0.35 } }
/** How fast the sound comes and goes, in seconds. */
const FADE = 0.4

/** All sounds of the game. Browsers allow sound only after the player's first action. */
export class Sound {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private water: GainNode | null = null
  private isCalm = false

  constructor(private isOn: boolean) {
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

  /** On pause the water is silent. */
  calm(isCalm: boolean): void {
    if (isCalm === this.isCalm) return
    this.isCalm = isCalm
    if (this.water && this.context) fade(this.water.gain, isCalm ? 0 : 1, this.context)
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
      fade(this.water.gain, this.isCalm ? 0 : 1, context)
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
  noise.buffer = createNoise(context)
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

/** Noise with more low tones than high ones. Its end flows into its start, so the loop is not heard. */
function createNoise(context: BaseAudioContext): AudioBuffer {
  const { sampleRate } = context
  const length = WATER.seconds * sampleRate
  const join = WATER.join * sampleRate
  const random = createRandom(1)
  const raw = new Float32Array(length + join)
  let last = 0
  for (let i = 0; i < raw.length; i++) {
    last = (last + 0.02 * (random() * 2 - 1)) / 1.02
    raw[i] = last * 3.5
  }
  const buffer = context.createBuffer(1, length, sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    const part = Math.min(1, i / join)
    data[i] = (raw[i] ?? 0) * Math.sqrt(part) + (raw[length + i] ?? 0) * Math.sqrt(1 - part)
  }
  return buffer
}
