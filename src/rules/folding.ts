import { CHAIN, ORGANELLE } from './balance'
import { createOrganelle } from './organelles'
import { fit, type News, type Player } from './player'
import type { Random } from './random'
import { STEP } from './time'

/** A full chain folds by itself and becomes an organelle. Then the player starts the next chain. */
export function stepFolding(player: Player, random: Random, news: News[]): void {
  if (player.chain.length < CHAIN.length || player.organelles.length >= ORGANELLE.most) return
  player.folding ??= { organelle: createOrganelle(player.chain, random), time: 0 }
  player.folding.time += STEP
  if (player.folding.time < ORGANELLE.foldSeconds) return
  const { organelle } = player.folding
  player.folding = null
  player.organelles.push(organelle)
  player.chain = []
  fit(player)
  news.push({ type: 'organelleBorn', organelle, count: player.organelles.length })
}
