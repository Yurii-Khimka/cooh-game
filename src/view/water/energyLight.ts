import type { Size } from '../../rules/motion'
import { theme } from '../theme'

/**
 * Where the light of the energy source stands. In a narrow window it moves to the left,
 * so that it always fades out softly before the end of its part of the screen.
 */
export function placeEnergyLight({ width, height }: Size): { x: number; y: number; radius: number } {
  const { radius: share, maxWidth } = theme.energySource
  const radius = height * share
  return { x: Math.min(0, width * maxWidth - radius), y: height / 2, radius }
}
