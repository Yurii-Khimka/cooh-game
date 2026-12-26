import { ORGANISM } from './balance'
import { MOST_CELLS } from './cellShape'
import type { Organelle, OrganelleKind } from './organelles'
import { fit, isBusy, type News, type Player } from './player'
import type { Random } from './random'
import { STEP } from './time'

/** Four cells that became one body. Source: discovering/11_ORGANISMS.md. */
export interface Organism {
  /** One number makes the whole look. */
  seed: number
  /** Which generator drew it first: a new one never changes old organisms. */
  version: number
  name: string
}

const GENERATOR = 1
const SEEDS = 2 ** 31
export const LONGEST_NAME = 20

const SYLLABLES = [
  ['La', 'Mi', 'O', 'Nu', 'E', 'Si', 'To', 'Ve', 'Ri', 'A', 'Lu', 'Zo'],
  ['me', 'ri', 'na', 'lu', 'vi', 'to', 'sha', 'ne'],
  ['a', 's', 'ra', 'n', 'la', 'm', 'da', 'l'],
] as const

export function createOrganism(random: Random): Organism {
  const name = SYLLABLES.map((part) => part[Math.floor(random() * part.length)] ?? '').join('')
  return { seed: Math.floor(random() * SEEDS), version: GENERATOR, name }
}

/** Four cells wait until everything is calm, come closer and become one body. */
export function stepOrganism(player: Player, random: Random, news: News[]): void {
  const { cell } = player
  if (!cell || player.organism || cell.others.length < MOST_CELLS - 1) return
  if (!player.rising) {
    if (isBusy(player) || player.clinging.length > 0) return
    player.rising = { organism: createOrganism(random), time: 0 }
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

/** The kinds of organelles from the most common one. If two are equal, the older one is first. They give the colour. */
export function mainKinds(organelles: readonly Organelle[]): OrganelleKind[] {
  const count = new Map<OrganelleKind, number>()
  for (const { kind } of organelles) count.set(kind, (count.get(kind) ?? 0) + 1)
  return [...count].sort(([, a], [, b]) => b - a).map(([kind]) => kind)
}

/** A good name, or null when nothing is left of it. */
export function cleanName(name: string): string | null {
  return Array.from(name.replace(/\s+/g, ' ').trim()).slice(0, LONGEST_NAME).join('').trim() || null
}

/** Checks data that comes from outside. */
export function readOrganism(data: unknown): Organism | null {
  if (typeof data !== 'object' || data === null) return null
  const { seed, version, name } = data as Record<string, unknown>
  if (!Number.isInteger(seed) || Number(seed) < 0 || version !== GENERATOR || typeof name !== 'string') {
    return null
  }
  const good = cleanName(name)
  return good ? { seed: Number(seed), version, name: good } : null
}
