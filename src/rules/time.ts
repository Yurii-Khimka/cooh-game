/** One step of the game, in seconds. The feel values of the prototype were tuned at 60 steps a second. */
export const STEP = 1 / 60

/** The longest time one frame may add, in seconds. A hidden tab must not make the game jump. */
export const MAX_FRAME = 0.05

/** Turns the time between two frames (milliseconds) into safe seconds. */
export function toSeconds(elapsedMs: number): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0
  return Math.min(elapsedMs / 1000, MAX_FRAME)
}

/** Cuts uneven frames into equal steps, so the game moves the same on every screen. */
export class StepClock {
  private rest = 0

  /** Runs the steps that fit. Returns how far we are between the last step and the next one, from 0 to 1. */
  advance(seconds: number, step: () => void): number {
    this.rest += seconds
    // A tiny margin: 1/120 + 1/120 must count as one full step.
    while (this.rest >= STEP - 1e-9) {
      this.rest -= STEP
      step()
    }
    return Math.max(0, this.rest / STEP)
  }
}
