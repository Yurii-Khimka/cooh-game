import { ACID_FAMILIES, familyOfAcid, isAcidName, type AcidFamily, type AcidName } from './acids'
import { ORGANELLE, ORGANISM } from './balance'
import type { Random } from './random'

/** Source: discovering/02_STAGES.md → Organelles. */
export const ORGANELLE_OF = {
  glycine: 'mitochondrion',
  alanine: 'vacuole',
  serine: 'ribosome',
  valine: 'droplet',
} as const satisfies Record<AcidFamily, string>

/** Each family leads to one of them. */
export type UsualKind = (typeof ORGANELLE_OF)[AcidFamily]
/** The green one belongs to no family: it comes only by luck, eats everything and gives its colour to the whole cell. */
export type OrganelleKind = UsualKind | 'chloroplast'
const KINDS: readonly unknown[] = [...Object.values(ORGANELLE_OF), 'chloroplast']

/** The organelle that this amino acid leads to. */
export const kindOfAcid = (name: AcidName): UsualKind => ORGANELLE_OF[familyOfAcid(name)]
/** The family that leads to this organelle; null for the green one. */
export const familyOfKind = (kind: OrganelleKind): AcidFamily | null =>
  ACID_FAMILIES.find((family) => ORGANELLE_OF[family] === kind) ?? null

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
  const look = Math.floor(random() * ORGANELLE_LOOKS)
  const isGreen = random() >= 1 - ORGANELLE.greenChance
  return { kind: isGreen ? 'chloroplast' : ORGANELLE_OF[main], look, chain: [...chain] }
}

/** The family that the chain has most of. If several have the same number, luck decides. */
function mostCommon(chain: readonly AcidName[], random: Random): AcidFamily {
  const count = (family: AcidFamily): number => chain.filter((name) => familyOfAcid(name) === family).length
  const most = Math.max(...ACID_FAMILIES.map(count))
  const best = ACID_FAMILIES.filter((family) => count(family) === most)
  return best[Math.floor(random() * best.length)] ?? 'glycine'
}

export function countOf(organelles: readonly Organelle[], kind: OrganelleKind): number {
  return organelles.filter((organelle) => organelle.kind === kind).length
}

const GAP = 10
/** Several organelles together, and those next to a chain, are smaller: the whole player stays easy to steer. */
export const BESIDE = 0.6

/** Free water between the chain and the organelles next to it. */
const BESIDE_GAP = 14

/** The organelles next to a chain, from its middle. `side`: 1 is right, -1 is left. */
export function placesBeside(count: number, chainRadius: number, side: number): { x: number; y: number }[] {
  const radius = ORGANELLE_RADIUS * BESIDE
  const distance = chainRadius + radius + BESIDE_GAP
  // Two neighbours never lie on each other.
  const step = 2 * Math.asin(Math.min(1, (radius + 6) / distance))
  return Array.from({ length: count }, (_, i) => {
    const angle = (i - (count - 1) / 2) * step
    return { x: side * Math.cos(angle) * distance, y: Math.sin(angle) * distance }
  })
}

/** Where the finished organelles stand around the middle of the player, and how far they reach. */
export function clusterShape(count: number): {
  places: readonly { x: number; y: number }[]
  reach: number
  /** How big one organelle is in it. */
  scale: number
} {
  if (count <= 1) return { places: [{ x: 0, y: 0 }], reach: ORGANELLE_RADIUS, scale: 1 }
  const distance = (ORGANELLE_RADIUS + GAP / 2) / Math.sin(Math.PI / count)
  const scale = ORGANISM.radius / (distance + ORGANELLE_RADIUS)
  const places = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI * 0.4
    return { x: Math.cos(angle) * distance * scale, y: Math.sin(angle) * distance * scale }
  })
  return { places, reach: ORGANISM.radius, scale }
}

/** Checks data that comes from outside. What is not good is left out. */
export function readOrganelles(data: unknown, most: number): Organelle[] {
  const isGood = (value: unknown): value is Organelle => {
    if (typeof value !== 'object' || value === null) return false
    const { kind, look, chain } = value as Record<string, unknown>
    return (
      KINDS.includes(kind) &&
      Number.isInteger(look) &&
      Number(look) >= 0 &&
      Number(look) < ORGANELLE_LOOKS &&
      Array.isArray(chain) &&
      chain.length > 0 &&
      chain.every(isAcidName)
    )
  }
  return Array.isArray(data) ? data.filter(isGood).slice(0, most) : []
}
