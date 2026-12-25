import { ACIDS, type AcidName } from './acids'
import type { Random } from './random'

/** Source: discovering/02_STAGES.md → Organelles. */
export const ORGANELLE_OF = {
  glycine: 'mitochondrion',
  alanine: 'vacuole',
  serine: 'ribosome',
  valine: 'chloroplast',
} as const satisfies Record<AcidName, string>

export type OrganelleKind = (typeof ORGANELLE_OF)[AcidName]

/** Ten looks, chosen at random. A look changes no numbers. Source: discovering/11_ORGANISMS.md. */
export const ORGANELLE_LOOKS = 10
export const ORGANELLE_RADIUS = 64

export interface Organelle {
  kind: OrganelleKind
  /** From 0 to 9. */
  look: number
  /** The ten amino acids it is made of. */
  chain: readonly AcidName[]
}

export function createOrganelle(chain: readonly AcidName[], random: Random): Organelle {
  const main = mostCommon(chain, random)
  return { kind: ORGANELLE_OF[main], look: Math.floor(random() * ORGANELLE_LOOKS), chain: [...chain] }
}

/** The amino acid that the chain has most of. If several have the same number, luck decides. */
function mostCommon(chain: readonly AcidName[], random: Random): AcidName {
  const count = (name: AcidName): number => chain.filter((acid) => acid === name).length
  const most = Math.max(...ACIDS.map(count))
  const best = ACIDS.filter((name) => count(name) === most)
  return best[Math.floor(random() * best.length)] ?? 'glycine'
}

export function countOf(organelles: readonly Organelle[], kind: OrganelleKind): number {
  return organelles.filter((organelle) => organelle.kind === kind).length
}

const GAP = 10

/** Where the finished organelles stand around the middle of the player, and how far they reach. */
export function clusterShape(count: number): {
  places: readonly { x: number; y: number }[]
  reach: number
} {
  if (count <= 1) return { places: [{ x: 0, y: 0 }], reach: ORGANELLE_RADIUS }
  const distance = (ORGANELLE_RADIUS + GAP / 2) / Math.sin(Math.PI / count)
  const places = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI * 0.4
    return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance }
  })
  return { places, reach: distance + ORGANELLE_RADIUS }
}

/** Checks data that comes from outside. What is not good is left out. */
export function readOrganelles(data: unknown, most: number): Organelle[] {
  const isGood = (value: unknown): value is Organelle => {
    if (typeof value !== 'object' || value === null) return false
    const { kind, look, chain } = value as Record<string, unknown>
    return (
      Object.values<unknown>(ORGANELLE_OF).includes(kind) &&
      Number.isInteger(look) &&
      Number(look) >= 0 &&
      Number(look) < ORGANELLE_LOOKS &&
      Array.isArray(chain) &&
      chain.length > 0 &&
      chain.every((name) => ACIDS.some((acid) => acid === name))
    )
  }
  return Array.isArray(data) ? data.filter(isGood).slice(0, most) : []
}
