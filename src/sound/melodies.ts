import { stageOf } from '../rules/molecules'
import type { News } from '../rules/player'

export interface Melody {
  /** Notes in Hz; they start one after another and ring together. */
  notes: readonly number[]
  /** How long each note rings. */
  seconds: number
  volume: number
  wave?: OscillatorType
}

/** Every sound of the game: soft short tones. Values from the prototype. Rising is joy, falling is a quiet "no". */
export const MELODIES = {
  /** The biggest moment of the game: slow and wide. */
  organismBorn: { notes: [262, 392, 523, 659, 784, 1047, 1319, 1568], seconds: 2.6, volume: 0.1 },
  newStage: { notes: [523, 659, 784, 1047, 1319], seconds: 1.2, volume: 0.1 },
  peptideBond: { notes: [523, 659, 784, 1047, 1319], seconds: 1, volume: 0.1 },
  absorbed: { notes: [392, 523, 659, 784], seconds: 0.7, volume: 0.08 },
  joined: { notes: [523, 659, 784, 1047], seconds: 0.8, volume: 0.09 },
  discovery: { notes: [660, 880, 1100], seconds: 0.5, volume: 0.08 },
  wokeUp: { notes: [262, 392, 523, 784], seconds: 1.4, volume: 0.07 },
  fellAsleep: { notes: [784, 659, 523, 392, 262], seconds: 1.6, volume: 0.06 },
  knockedOut: { notes: [200, 150], seconds: 0.4, volume: 0.06 },
  failed: { notes: [180, 140], seconds: 0.3, volume: 0.05 },
  hooked: { notes: [330, 262], seconds: 0.5, volume: 0.05 },
  grew: { notes: [392, 523, 659], seconds: 0.6, volume: 0.05 },
  latched: { notes: [523, 659], seconds: 0.3, volume: 0.05 },
  left: { notes: [392, 330], seconds: 0.35, volume: 0.04 },
  spark: { notes: [880, 1320], seconds: 0.3, volume: 0.05 },
  attempt: { notes: [220], seconds: 0.25, volume: 0.05, wave: 'triangle' },
  soundOn: { notes: [392, 523], seconds: 0.4, volume: 0.08 },
} as const satisfies Record<string, Melody>

export type MelodyName = keyof typeof MELODIES

const ORDER = Object.keys(MELODIES) as MelodyName[]

/** The most important sound of these news, so several things at once do not make noise. */
export function melodyFor(news: readonly News[]): MelodyName | null {
  let best: MelodyName | null = null
  for (const item of news) {
    const name = nameOf(item)
    if (name && (!best || ORDER.indexOf(name) < ORDER.indexOf(best))) best = name
  }
  return best
}

function nameOf(news: News): MelodyName | null {
  switch (news.type) {
    case 'joined':
      return stageOf(news.to) === stageOf(news.from) ? 'joined' : 'newStage'
    case 'organelleBorn':
    case 'organelleJoined':
    case 'cellBorn':
    case 'divided':
    case 'cellJoined':
    case 'copyReady':
      return 'newStage'
    case 'organismBorn':
      return 'organismBorn'
    case 'acidJoined':
    case 'proteinJoined':
      return 'peptideBond'
    case 'fed':
      return news.isBig ? 'joined' : 'spark'
    case 'ateCell':
      return news.isOwn ? 'absorbed' : 'left'
    case 'unwell':
      return 'left'
    case 'refused':
      return news.isBig ? 'left' : null
    case 'broken':
      return 'absorbed'
    case 'ate':
      return news.isBig ? 'latched' : 'spark'
    case 'guestGave':
      return 'absorbed'
    case 'guestStays':
    case 'guestTook':
    case 'guestLeft':
      return 'left'
    case 'guestHolds':
    case 'caught':
      return 'hooked'
    case 'released':
      return 'left'
    case 'spaceGrew':
      return 'grew'
    case 'pushed':
      return news.out ? 'knockedOut' : null
    case 'absorbed':
    case 'failed':
    case 'hooked':
    case 'latched':
    case 'left':
    case 'spark':
      return news.type
    default:
      return null
  }
}
