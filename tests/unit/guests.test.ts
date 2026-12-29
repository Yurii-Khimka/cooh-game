import { describe, expect, it } from 'vitest'
import { EVOLUTION, GUEST, LUCK } from '../../src/rules/balance'
import { choicesOf } from '../../src/rules/choices'
import { wayOfColour } from '../../src/rules/cell'
import { changesOf, noEvolution } from '../../src/rules/evolution'
import {
  chanceAgainst,
  createGuest,
  lightTaken,
  nextGuest,
  rivalPower,
  stakesOf,
  type Guest,
} from '../../src/rules/guests'
import { createTraveller } from '../../src/rules/far'
import type { Lead } from '../../src/rules/motion'
import { isRare } from '../../src/rules/path'
import { incomeFor, storeFor, type News } from '../../src/rules/player'
import { createRandom, type Random } from '../../src/rules/random'
import { restore, saveOf } from '../../src/rules/save'
import { createWorld, stepWorld, type World } from '../../src/rules/world'

const water = { width: 1440, height: 850 }

function organism(seed: number): { world: World; random: Random } {
  const random = createRandom(seed)
  const [save] = choicesOf(5, random, 0)
  if (!save) throw new Error('No organism')
  const world = createWorld(water, random)
  restore(world, save, random)
  world.player.energy = storeFor(world.player)
  return { world, random }
}

/** A guest that stands to the right of the player. */
function call(world: World, random: Random, isOwn: boolean, power: number): Guest {
  let one = createGuest(world.player, random)
  while (one.isOwn !== isOwn) one = createGuest(world.player, random)
  Object.assign(world.player, { x: 500, y: 425, vx: 0, vy: 0 })
  Object.assign(one, { x: 760, y: 425, power: storeFor(world.player) * power })
  world.guests.now = one
  return one
}

function play(world: World, random: Random, seconds: number, lead: () => Lead = () => null): News[] {
  const news: News[] = []
  for (let i = 0; i < seconds * 60; i++) {
    stepWorld(world, lead(), random)
    news.push(...world.news.splice(0).filter(({ type }) => type.startsWith('guest') || type === 'pulled'))
  }
  return news
}

/** The first seed with this answer of luck. */
function meeting(isOwn: boolean, power: number, answer: News['type'], attacks = true) {
  for (let seed = 1; seed < 60; seed++) {
    const { world, random } = organism(seed)
    const guest = call(world, random, isOwn, power)
    const before = world.player.energy
    const to = (): Lead => (attacks && guest.mood === 'comes' ? { x: guest.x, y: guest.y } : null)
    let news: News[] = []
    for (let i = 0; i < 30 && !news.some(({ type }) => type === answer); i++) {
      news = [...news, ...play(world, random, 1, to)]
    }
    if (news.some(({ type }) => type === answer)) return { world, random, guest, before, news }
  }
  throw new Error(`No ${answer}`)
}

describe('meetings with other organisms', () => {
  it('come about three times in an hour, at random moments', () => {
    const random = createRandom(1)
    const all = Array.from({ length: 5000 }, () => nextGuest(random) + GUEST.rest)
    const mean = all.reduce((sum, one) => sum + one, 0) / all.length
    // The visit itself takes a few minutes more.
    expect(3600 / (mean + 180)).toBeGreaterThan(2.8)
    expect(3600 / (mean + 180)).toBeLessThan(3.3)
    expect(Math.min(...all)).toBeLessThan(120)
    expect(Math.max(...all)).toBeGreaterThan(3600)
  })

  it('are never with a very rare form, and the guest has changed about as often as the player', () => {
    const { world, random } = organism(2)
    const { player } = world
    if (player.organism) player.organism.evolution.ways.collect = { count: 10, gain: 0.5, mark: 'cilia' }
    for (let i = 0; i < 200; i++) {
      const { kind } = createGuest(player, random)
      if (kind.type !== 'organism') throw new Error('Not an organism')
      expect(isRare(kind.organism.family)).toBe(false)
      expect(changesOf(kind.organism.evolution)).toBeGreaterThanOrEqual(6)
      expect(changesOf(kind.organism.evolution)).toBeLessThanOrEqual(14)
    }
  })

  it('more energy gives a better chance, but never a sure one', () => {
    expect(chanceAgainst({ power: 100 }, { energy: 100 })).toBeCloseTo(0.5)
    expect(chanceAgainst({ power: 100 }, { energy: 9000 })).toBe(0.8)
    expect(chanceAgainst({ power: 100 }, { energy: 1 })).toBe(0.2)
  })

  it('the player holds the place: the guest leaves energy and swims away', () => {
    const { world, random, guest, news } = meeting(false, 0.4, 'guestGave')
    expect(news.map(({ type }) => type)).toEqual(['guestHolds', 'pulled', 'guestGave'])
    expect(guest.mood).toBe('leaves')
    expect(lightTaken(world.guests, world.player)).toBe(0)
    play(world, random, 40)
    expect(world.guests.now).toBeNull()
  })

  it('the player went at it and lost: it costs a lot', () => {
    const { player } = organism(1).world
    const { takes, needs } = GUEST.fight
    expect(stakesOf(player)).toEqual({ gives: 12000, takes: 12000, isEnough: true })
    const { news, before } = meeting(false, 3, 'guestTook')
    const took = news.find((item) => item.type === 'guestTook')
    expect(took?.energy).toBeGreaterThanOrEqual(takes.from)
    expect(took?.energy).toBeLessThanOrEqual(Math.min(before, takes.to))
    player.energy = needs - 1
    expect(stakesOf(player).isEnough).toBe(false)
  })

  it('the guest is stronger: it takes energy at once, then half of the light for some minutes', () => {
    const { world, random, guest, before, news } = meeting(false, 3, 'guestTook', false)
    const { player } = world
    const took = news.find((item) => item.type === 'guestTook')
    expect(took?.energy).toBeGreaterThan(0)
    expect(took?.energy).toBeLessThanOrEqual(
      Math.ceil(Math.min(before * 0.1, incomeFor(player) * 240 * LUCK.to)),
    )
    expect(guest.mood).toBe('stays')
    expect(lightTaken(world.guests, player)).toBe(0.5)
    expect(guest.timeLeft).toBeGreaterThan(110)
    // Without the player it only stays near, and leaves by itself.
    const later = play(world, random, 245)
    expect(later).toEqual([{ type: 'guestLeft', isPushed: false }])
    expect(lightTaken(world.guests, player)).toBe(0)
  })

  it('a second try can send it away, and it is a fight too', () => {
    const answers = new Set<string>()
    for (let i = 0; i < 6; i++) {
      const { world, random, guest } = meeting(false, 0.9, 'guestTook')
      for (let k = 0; k < i * 7; k++) random()
      // Now the player has the best chance.
      guest.power = 1
      const news = play(world, random, 60, () => (guest.mood === 'stays' ? { x: guest.x, y: guest.y } : null))
      for (const item of news) {
        answers.add(item.type)
      }
    }
    expect(answers).toContain('guestHolds')
    expect(answers).toContain('guestGave')
  }, 20000)

  it('of the same colour come in peace, and the player pushes them away', () => {
    const { world, random } = organism(4)
    const guest = call(world, random, true, 1)
    const calm = play(world, random, 60)
    expect(calm.map(({ type }) => type)).toEqual(['guestStays'])
    expect(lightTaken(world.guests, world.player)).toBe(0.5)
    const pushed = play(world, random, 20, () => (guest.mood === 'stays' ? { x: guest.x, y: guest.y } : null))
    expect(pushed).toEqual([{ type: 'guestLeft', isPushed: true }])
    expect(guest.mood).toBe('leaves')
  })

  it('the player can swim away from a guest', () => {
    const { world, random } = organism(5)
    const guest = call(world, random, false, 1)
    // In a wide circle around the middle, always on the other side of it.
    const away = (): Lead => {
      const angle = Math.atan2(world.player.y - 425, world.player.x - 720)
      const behind = Math.atan2(guest.y - 425, guest.x - 720) + Math.PI
      const turn = Math.sign(Math.sin(behind - angle)) * 0.5
      return { x: 720 + Math.cos(angle + turn) * 520, y: 425 + Math.sin(angle + turn) * 280 }
    }
    expect(play(world, random, 70, away)).toEqual([])
  })

  it('nobody stays after a break', () => {
    const { world, random } = organism(6)
    call(world, random, false, 1)
    restore(world, saveOf(world, 0), random)
    expect(world.guests.now).toBeNull()
  })

  describe('with a traveller', () => {
    /** An organism that swims by, to the right of the player. */
    function pass(seed: number, isOwn: boolean) {
      const { world, random } = organism(seed)
      const { player } = world
      let one = createTraveller('organism', random)
      while ((rivalPower(one, player) === null) !== isOwn) one = createTraveller('organism', random)
      Object.assign(player, { x: 500, y: 425, vx: 0, vy: 0 })
      Object.assign(one, { x: 760, y: 425, fromX: 760, fromY: 425 })
      world.far = { travellers: [one], next: 1000 }
      world.guests.next = 10_000
      return { world, random, one }
    }

    it('begins only when the player steers at it, and ends as with a guest', () => {
      const answers = new Set<string>()
      for (let seed = 0; seed < 12; seed++) {
        const { world, random, one } = pass(seed, false)
        const news = play(world, random, 12, () => (world.guests.now ? null : { x: one.x, y: one.y }))
        expect(news[0]?.type).toBe('guestHolds')
        expect(world.far.travellers).toHaveLength(0)
        for (const { type } of news) answers.add(type)
        const gave = news.find((item) => item.type === 'guestGave')
        const pulled = news.find((item) => item.type === 'pulled')
        expect(pulled !== undefined).toBe(gave !== undefined)
        if (gave?.type === 'guestGave') {
          const way = one.kind.type === 'organism' ? wayOfColour(one.kind.organelles) : null
          expect(pulled).toEqual({ type: 'pulled', way })
          const { tastes } = world.player.organism?.evolution ?? noEvolution()
          expect(tastes[way ?? 'collect']).toBeGreaterThan(EVOLUTION.taste.colour.won * 0.95)
          expect(gave.energy).toBeLessThanOrEqual(GUEST.fight.gives.to)
        }
        // The next guest is not later because of it.
        expect(world.guests.next).toBeGreaterThan(9900)
      }
      expect(answers).toContain('guestGave')
      expect(answers).toContain('guestTook')
    })

    it('never begins by itself, or with one of the same colour', () => {
      const quiet = pass(1, false)
      Object.assign(quiet.one, { x: 640, vx: -20 })
      expect(play(quiet.world, quiet.random, 12)).toEqual([])
      const own = pass(2, true)
      expect(play(own.world, own.random, 12, () => ({ x: own.one.x, y: own.one.y }))).toEqual([])
    })
  })
})
