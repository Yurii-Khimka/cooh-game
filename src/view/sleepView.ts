import { Container, Sprite } from 'pixi.js'
import { drawTexture } from './bubble'
import { soft, type Spot } from './geometry'
import { paintShell, SHELL_RADIUS } from './portrait'

/** Seconds in which a creature falls asleep or wakes up. */
const SECONDS = 3.5
/** So small it is in its shell. */
const SMALL = 0.5
const SHELL_SIZE = 100

interface Change {
  kind: 'sleep' | 'wake'
  time: number
  onEnd: () => void
}

/** A creature falls asleep: it becomes small, a shell closes around it and it sinks into the dark. It wakes up the other way round. */
export class SleepView extends Container {
  private shell: Sprite | null = null
  private change: Change | null = null
  private isStopped = false

  get isPlaying(): boolean {
    return this.change !== null
  }

  play(kind: Change['kind'], colour: string, onEnd: () => void): void {
    this.shell?.destroy({ texture: true, textureSource: true })
    const half = SHELL_SIZE * 1.1
    const texture = drawTexture(half * 2, half * 2, 2, (ctx) => {
      ctx.translate(half, half)
      ctx.scale(SHELL_SIZE, SHELL_SIZE)
      paintShell(ctx, colour)
    })
    this.shell = this.addChild(new Sprite({ texture, anchor: 0.5 }))
    this.change = { kind, time: 0, onEnd }
  }

  /** Another creature comes in the middle of it: nothing more happens to this one. */
  stop(): void {
    this.isStopped = this.change !== null
  }

  /** Call it after the views of the player: it makes them small together. */
  update(seconds: number, { x, y }: Spot, radius: number, views: readonly Container[]): void {
    const { change, shell } = this
    if (!change || !shell) return
    change.time += seconds
    const part = Math.min(1, change.time / SECONDS)
    // 0: awake, 1: gone.
    const sleep = change.kind === 'sleep' ? part : 1 - part
    const scale = 1 - (1 - SMALL) * soft(sleep / 0.6)
    const seen = 1 - soft((sleep - 0.75) / 0.25)
    const isOver = part === 1 || this.isStopped
    for (const view of views) {
      view.pivot.set(isOver ? 0 : x, isOver ? 0 : y)
      view.position.set(isOver ? 0 : x, isOver ? 0 : y)
      view.scale.set(isOver ? 1 : scale)
      view.alpha = isOver ? 1 : seen
    }
    shell.position.set(x, y)
    shell.scale.set(((radius * SMALL * 1.35) / SHELL_SIZE / SHELL_RADIUS) * (1.5 - 0.5 * soft(sleep / 0.6)))
    shell.alpha = soft((sleep - 0.15) / 0.4) * seen
    if (!isOver) return
    this.change = null
    shell.destroy({ texture: true, textureSource: true })
    this.shell = null
    if (!this.isStopped) change.onEnd()
    this.isStopped = false
  }
}
