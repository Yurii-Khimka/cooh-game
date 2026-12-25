import { createRandom } from '../rules/random'

/** Noise with more low tones than high ones. Its end flows into its start, so the loop is not heard. */
export function createWaterNoise(
  context: BaseAudioContext,
  seconds: number,
  joinSeconds: number,
): AudioBuffer {
  const { sampleRate } = context
  const length = seconds * sampleRate
  const join = joinSeconds * sampleRate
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

/** The answer of a huge soft room: noise that fades and gets darker. */
export function createRoom(context: BaseAudioContext, seconds: number): AudioBuffer {
  const { sampleRate } = context
  const length = Math.ceil(seconds * sampleRate)
  const buffer = context.createBuffer(2, length, sampleRate)
  const random = createRandom(2)
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side)
    let last = 0
    for (let i = 0; i < length; i++) {
      const age = i / length
      const brightness = 0.5 * (1 - age) ** 2 + 0.04
      last += brightness * (random() * 2 - 1 - last)
      const start = Math.min(1, i / (0.03 * sampleRate))
      data[i] = last * start * (1 - age) ** 3
    }
  }
  return buffer
}
