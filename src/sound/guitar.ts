import { createRandom } from '../rules/random'

/** Half of the usual quality: a soft guitar has no very high tones. */
const RATE = 22050
const SECONDS = 3.2
const TONE = { pluck: 0.35, soft: 0.42, fade: 0.9965 }

/**
 * One tone of a soft guitar (Karplus and Strong, 1983): a short noise runs around in a loop as long as the string
 * and loses a little of its brightness each time.
 */
export function createGuitarTone(context: BaseAudioContext, hz: number): AudioBuffer {
  const random = createRandom(Math.round(hz))
  const length = Math.floor(RATE * SECONDS)
  const buffer = context.createBuffer(1, length, RATE)
  const data = buffer.getChannelData(0)
  // The soft filter and the tuning filter also take time, so the loop itself is a little shorter.
  const loop = RATE / hz - TONE.soft
  const whole = Math.floor(loop - 0.2)
  const rest = loop - whole
  const tuning = (1 - rest) / (1 + rest)

  const burst = new Float32Array(whole)
  let last = 0
  for (let i = 0; i < whole; i++) {
    last += TONE.pluck * (random() * 2 - 1 - last)
    burst[i] = last
  }
  const middle = burst.reduce((sum, one) => sum + one, 0) / whole

  let [before, tunedIn, tunedOut, loudest] = [0, 0, 0, 0]
  for (let i = 0; i < length; i++) {
    const old = i >= whole ? (data[i - whole] ?? 0) : (burst[i] ?? 0) - middle
    const softer = old * (1 - TONE.soft) + before * TONE.soft
    before = old
    const tuned = tuning * softer + tunedIn - tuning * tunedOut
    tunedIn = softer
    tunedOut = tuned
    data[i] = i >= whole ? tuned * TONE.fade : old
    loudest = Math.max(loudest, Math.abs(data[i] ?? 0))
  }
  for (let i = 0; i < length; i++) {
    const start = Math.min(1, i / (RATE * 0.004))
    const end = Math.min(1, (length - i) / (RATE * 0.4))
    data[i] = ((data[i] ?? 0) / loudest) * start * end
  }
  return buffer
}
