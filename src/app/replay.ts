import { Container } from 'pixi.js'
import type { AcidName } from '../rules/acids'
import { createAtom, type Atom, type AtomKind } from '../rules/atoms'
import type { Body } from '../rules/motion'
import { createAcid, type Acid } from '../rules/waterAcids'
import { AcidsView } from '../view/acidsView'
import { AtomsView } from '../view/atomsView'

export type Step = { type: 'atom'; kind: AtomKind } | { type: 'acid'; name: AcidName }

/** Seconds. The player first sees the creature as it was, and at the end looks at it a little longer. */
const TIME = { first: 1.8, fly: 0.6, last: 4.5 } as const
/** The whole story takes about so long, but no step is faster or slower than these. */
const STORY = { seconds: 12, fastest: 0.75, slowest: 1.2 } as const
/** Each part comes from another side. */
const TURN = 2.4
const FROM = 440

/** Shows what joined the creature while the player was away: one after another. It changes nothing by itself. */
export class Replay extends Container {
  private readonly atomsView = new AtomsView()
  private readonly acidsView = new AcidsView()
  private steps: readonly Step[] = []
  private next = 0
  /** Until the next part starts to fly, or until the end. */
  private wait = 0
  private flying: { body: Atom | Acid; time: number } | null = null
  private time = 0
  private onJoin: (step: Step, count: number) => void = () => undefined
  private onEnd: () => void = () => undefined
  isPlaying = false

  constructor() {
    super()
    this.addChild(this.atomsView, this.acidsView)
  }

  play(steps: readonly Step[], onJoin: (step: Step, count: number) => void, onEnd: () => void): void {
    Object.assign(this, { steps, next: 0, wait: TIME.first, flying: null, onJoin, onEnd, isPlaying: true })
  }

  /** Ends the story at once. */
  skip(): void {
    if (!this.isPlaying) return
    this.isPlaying = false
    this.flying = null
    this.show()
    this.onEnd()
  }

  update(seconds: number, player: Readonly<Body>): void {
    if (!this.isPlaying) return
    this.time += seconds
    if (this.flying) this.fly(seconds, player)
    else {
      this.wait -= seconds
      if (this.wait <= 0) this.start()
    }
    this.show()
  }

  private start(): void {
    const step = this.steps[this.next]
    if (!step) return this.skip()
    const body = step.type === 'atom' ? createAtom(step.kind, 0, 0) : createAcid(step.name, 0, 0)
    this.flying = { body, time: 0 }
  }

  private fly(seconds: number, player: Readonly<Body>): void {
    const { flying } = this
    if (!flying) return
    flying.time += seconds
    const part = Math.min(1, flying.time / TIME.fly)
    const angle = this.next * TURN + 0.4
    const distance = player.radius * 0.7 + FROM * (1 - part * part)
    const { body } = flying
    body.x = body.fromX = player.x + Math.cos(angle) * distance
    body.y = body.fromY = player.y + Math.sin(angle) * distance * 0.7
    if (part < 1) return
    const step = this.steps[this.next]
    this.flying = null
    this.next += 1
    const pace = Math.min(STORY.slowest, Math.max(STORY.fastest, STORY.seconds / this.steps.length))
    this.wait = this.next < this.steps.length ? pace - TIME.fly : TIME.last
    if (step) this.onJoin(step, this.next)
  }

  private show(): void {
    const body = this.flying?.body
    this.atomsView.update(body && 'kind' in body ? [body] : [], 1)
    this.acidsView.update(body && 'name' in body ? [body] : [], 1, this.time)
  }
}
