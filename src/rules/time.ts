/** The longest step the game may take at once, in seconds. A hidden tab must not make it jump. */
export const MAX_STEP = 0.05

/** Turns the time between two frames (milliseconds) into a safe game step (seconds). */
export function toStep(elapsedMs: number): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0
  return Math.min(elapsedMs / 1000, MAX_STEP)
}
