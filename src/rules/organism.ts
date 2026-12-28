import { noEvolution, readEvolution, type Evolution } from './evolution'
import type { AtomKind } from './atoms'
import { ORGANISM } from './balance'
import { allOrganelles, CELL_LOOKS, randomLayout, randomLook, type Cell } from './cell'
import { MOST_CELLS } from './cellShape'
import type { Organelle, OrganelleKind, UsualKind } from './organelles'
import { isRare, RARE_FAMILIES, rareFormOf } from './path'
import { fit, isBusy, type News, type Player } from './player'
import type { Random } from './random'
import { STEP } from './time'

/** Sixteen forms in four groups, and sixteen very rare ones. Source: discovering/11_ORGANISMS.md → The look. */
export const FAMILIES = {
  /** Cells side by side, like a mosaic. */
  mosaic: ['bean', 'flower', 'cloud', 'mushroom', 'drop', 'clover'],
  /** The same, but long. */
  long: ['caterpillar', 'sprout'],
  /** A ball of small cells with young ones inside. */
  ball: ['sphere', 'pear', 'pumpkin', 'ringlet'],
  /** A soft clear body around the four cells. */
  jelly: ['jellyfish', 'dandelion', 'slipper', 'starlet'],
  /** Almost nobody has them. */
  rare: RARE_FAMILIES,
} as const
export type Family = (typeof FAMILIES)[keyof typeof FAMILIES][number]

/** The drawing of some changes depends on it. */
export const isBall = (family: Family | undefined): boolean => FAMILIES.ball.some((form) => form === family)

/** The look of a pearl has lines inside: it becomes jelly too. */
const PEARL = 5

/** How the four cells stood decides the group; luck decides the form. */
export function familyOf({ look, layout, others }: Cell, random: Random): Family {
  const isJelly = others.some(({ isGuest }) => isGuest) || (layout === 'brick' && look === PEARL)
  const group = isJelly ? 'jelly' : ({ brick: 'mosaic', embryo: 'ball', thread: 'long' } as const)[layout]
  const forms = FAMILIES[group]
  return forms[Math.floor(random() * forms.length)] ?? forms[0]
}

/** The cells that can become this form. */
export function bodyFor(
  family: Family,
  random: Random,
): Pick<Cell, 'look' | 'layout'> & { hasGuest: boolean } {
  const isIn = (forms: readonly Family[]): boolean => forms.includes(family)
  // A rare form can come out of any cells.
  if (isRare(family)) return { look: randomLook(random), layout: randomLayout(random), hasGuest: false }
  if (isIn(FAMILIES.jelly)) return { look: randomLook(random), layout: 'brick', hasGuest: true }
  const layout = isIn(FAMILIES.ball) ? 'embryo' : isIn(FAMILIES.long) ? 'thread' : 'brick'
  // A pearl makes only jelly.
  const looks = Array.from({ length: CELL_LOOKS }, (_, i) => i).filter((look) => look !== PEARL)
  return { look: looks[Math.floor(random() * looks.length)] ?? 0, layout, hasGuest: false }
}

/** Four cells that became one body. Source: discovering/11_ORGANISMS.md. */
export interface Organism {
  family: Family
  /** One number makes everything else of the look. */
  seed: number
  /** Which generator drew it first: a new one never changes old organisms. */
  version: number
  name: string
  evolution: Evolution
}

const GENERATOR = 1
const SEEDS = 2 ** 31
export const LONGEST_NAME = 20

const SYLLABLES = [
  ['La', 'Mi', 'O', 'Nu', 'E', 'Si', 'To', 'Ve', 'Ri', 'A', 'Lu', 'Zo'],
  ['me', 'ri', 'na', 'lu', 'vi', 'to', 'sha', 'ne'],
  ['a', 's', 'ra', 'n', 'la', 'm', 'da', 'l'],
] as const

export function createOrganism(family: Family, random: Random): Organism {
  const name = SYLLABLES.map((part) => part[Math.floor(random() * part.length)] ?? '').join('')
  return { family, seed: Math.floor(random() * SEEDS), version: GENERATOR, name, evolution: noEvolution() }
}

/** Rarely a very rare form, and usually one of the ordinary ones. */
function formOf(player: Player, cell: Cell, time: number, random: Random): Family {
  const life = {
    path: player.path,
    organelles: allOrganelles(player),
    own: player.organelles,
    hasGuest: cell.others.some(({ isGuest }) => isGuest),
    discovered: player.discovered.size,
    time,
  }
  return rareFormOf(life, random) ?? familyOf(cell, random)
}

/** Four cells wait until everything is calm, come closer and become one body. */
export function stepOrganism(player: Player, time: number, random: Random, news: News[]): void {
  const { cell } = player
  if (!cell || player.organism || cell.others.length < MOST_CELLS - 1) return
  if (!player.rising) {
    if (isBusy(player) || player.clinging.length > 0) return
    player.rising = { organism: createOrganism(formOf(player, cell, time, random), random), time: 0 }
  }
  player.rising.time += STEP
  if (player.rising.time < ORGANISM.waits + ORGANISM.birthSeconds) return
  player.organism = player.rising.organism
  player.rising = null
  fit(player)
  news.push({ type: 'organismBorn', name: player.organism.name })
}

/** How far the birth is, from 0 to 1. */
export const birthPart = (time: number): number =>
  Math.min(1, Math.max(0, (time - ORGANISM.waits) / ORGANISM.birthSeconds))

/** The atom that each colour loves: a mitochondrion breathes oxygen, a fat droplet is made of long chains of carbon, a ribosome builds proteins, a vacuole keeps water. */
export const LOVED_ATOM = {
  mitochondrion: 'O',
  droplet: 'C',
  ribosome: 'N',
  vacuole: 'H',
} as const satisfies Record<UsualKind, AtomKind>

/** The atom that each colour does not use: one breathes carbon out, fat has almost no oxygen, a third gives water away. */
export const UNLOVED_ATOM = {
  mitochondrion: 'C',
  droplet: 'O',
  ribosome: 'H',
  vacuole: 'N',
} as const satisfies Record<UsualKind, AtomKind>

/** The green one eats everything: it loves no atom more than the others, and there is none that it does not use. */
export const isGreen = (kind: OrganelleKind | undefined): kind is 'chloroplast' => kind === 'chloroplast'
export const lovedAtom = (kind: OrganelleKind): AtomKind | null => (isGreen(kind) ? null : LOVED_ATOM[kind])
export const unlovedAtom = (kind: OrganelleKind): AtomKind | null =>
  isGreen(kind) ? null : UNLOVED_ATOM[kind]

/** What organelles or a cell throw out: the main colour decides, but not if another organelle loves this atom. */
export function thrownOut(organelles: readonly Organelle[]): AtomKind | null {
  const [main] = mainKinds(organelles)
  if (!main || organelles.some((one) => isGreen(one.kind))) return null
  const kind = unlovedAtom(main)
  return organelles.some((one) => lovedAtom(one.kind) === kind) ? null : kind
}

/**
 * The kinds of organelles from the most common one. If two are equal, the older one is first. They give the colour.
 * Green is stronger than the others: one of three is enough.
 */
export function mainKinds(organelles: readonly Organelle[]): OrganelleKind[] {
  const count = new Map<OrganelleKind, number>()
  for (const { kind } of organelles) count.set(kind, (count.get(kind) ?? 0) + 1)
  const weight = (kind: OrganelleKind, own: number): number =>
    isGreen(kind) && own * 3 >= organelles.length ? Infinity : own
  return [...count].sort(([a, own], [b, other]) => weight(b, other) - weight(a, own)).map(([kind]) => kind)
}

/** A good name, or null when nothing is left of it. */
export function cleanName(name: string): string | null {
  return Array.from(name.replace(/\s+/g, ' ').trim()).slice(0, LONGEST_NAME).join('').trim() || null
}

/** Checks data that comes from outside. */
export function readOrganism(data: unknown): Organism | null {
  if (typeof data !== 'object' || data === null) return null
  const { family, seed, version, name, evolution } = data as Record<string, unknown>
  if (!Number.isInteger(seed) || Number(seed) < 0 || version !== GENERATOR || typeof name !== 'string') {
    return null
  }
  const form = Object.values(FAMILIES)
    .flat()
    .find((one) => one === family)
  const good = cleanName(name)
  return form && good
    ? { family: form, seed: Number(seed), version, name: good, evolution: readEvolution(evolution) }
    : null
}
