const REFRESH_MS = 500

/**
 * Shows frames per second, the average and the worst frame. For development and performance checks.
 * It is loaded only in development or with `?meter` in the address.
 */
export class FrameMeter {
  private readonly box = document.createElement('div')
  private frames = 0
  private total = 0
  private worst = 0

  constructor(parent: HTMLElement) {
    this.box.className = 'frame-meter'
    parent.append(this.box)
  }

  add(elapsedMs: number): void {
    this.frames += 1
    this.total += elapsedMs
    this.worst = Math.max(this.worst, elapsedMs)
    if (this.total < REFRESH_MS) return

    const average = this.total / this.frames
    this.box.textContent = `${(1000 / average).toFixed(0)} FPS  ${average.toFixed(1)} ms  worst ${this.worst.toFixed(1)} ms`
    this.frames = 0
    this.total = 0
    this.worst = 0
  }
}
