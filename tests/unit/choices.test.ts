import { describe, expect, it } from 'vitest'
import { SecretCode, isSecretCode } from '../../src/app/secretCode'
import { choicesOf } from '../../src/rules/choices'
import { fillWater } from '../../src/rules/fullWater'
import { familyOf } from '../../src/rules/organism'
import { isRare } from '../../src/rules/path'
import { playerStage } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
import { STEP } from '../../src/rules/time'
import { createWorld, stepWorld } from '../../src/rules/world'

const STAGES = ['atom', 'molecule', 'aminoAcid', 'organelle', 'cell', 'organism'] as const

describe('a secret code', () => {
  const type = (keys: string[]) => {
    const code = new SecretCode()
    return keys.map((key) => code.press(key)).at(-1)
  }
  const long = [...'abcdefghijklm'].map((letter) => `Key${letter.toUpperCase()}`)

  it('is a long row of letters and Enter', () => {
    expect(type([...long, 'ShiftLeft', 'Space', 'Enter'])).toBe('abcdefghijklm')
    expect(type(long)).toBeNull()
    expect(type([...long.slice(0, 8), 'Enter'])).toBeNull()
  })

  it('is forgotten after Enter and after a key without Shift', () => {
    expect(type([...long, 'Enter', 'Enter'])).toBeNull()
    const code = new SecretCode()
    for (const key of long) code.press(key)
    code.forget()
    expect(code.press('Enter')).toBeNull()
  })

  it('does not open to other letters', async () => {
    expect(await isSecretCode('abcdefghijklm')).toBe(false)
  })
})

describe('the choice of a creature', () => {
  it.each(STAGES.map((stage, level) => [stage, level] as const))('gives every %s alive', (stage, level) => {
    const random = createRandom(3)
    const saves = choicesOf(level, random, 5)
    expect(saves).toHaveLength([3, saves.length, 22, 40, 10, 32][level] ?? 0)
    for (const save of saves) {
      expect(readSave(save)).toEqual(save)
      const world = createWorld({ width: 1280, height: 800 }, random)
      restore(world, save, random)
      expect(playerStage(world.player)).toBe(stage)
      for (let i = 0; i < 2 / STEP; i++) stepWorld(world, null, random)
      expect(playerStage(world.player)).toBe(stage)
      expect(readSave(saveOf(world, 5))?.organism).toEqual(save.organism)
    }
  })

  it.each([
    ['atom', 0, 0, [0, 0, 0, 0, 0]],
    ['molecule', 1, 1, [3, 0, 0, 0, 0]],
    ['amino acid', 2, 2, [3, 3, 0, 0, 0]],
    ['organelle', 3, 4, [3, 3, 2, 2, 0]],
    ['cell', 4, 5, [3, 3, 2, 2, 1]],
    ['organism', 5, 5, [3, 3, 2, 2, 1]],
  ] as const)('brings its own water to %s', (_, stage, level, counts) => {
    for (let seed = 0; seed < 10; seed++) {
      const random = createRandom(seed)
      const [save] = choicesOf(stage, random, 5)
      if (!save) throw new Error('No creature')
      const world = createWorld({ width: 1280, height: 800 }, random)
      restore(world, save, random)
      fillWater(world, random)
      const { molecules, acids, visitors, strangers, space } = world
      const count = (type: string) => visitors.filter(({ brings }) => brings.type === type).length
      const now = [molecules.length, acids.length, count('protein'), count('organelle'), strangers.length]
      expect(now).toEqual(counts)
      expect(space.level).toBe(level)
      const all = [...molecules, ...acids, ...visitors, ...strangers]
      const seen = new Set<object>()
      for (let i = 0; i < 25 / STEP; i++) {
        stepWorld(world, null, random)
        for (const one of all) if (one.away <= 0) seen.add(one)
      }
      expect(seen.size).toBe(all.length)
      const kept = saveOf(world, 5)
      const { molecules: formulas, visitors: brought, strangers: cells } = kept
      expect(readSave(kept)).toMatchObject({ molecules: formulas, visitors: brought, strangers: cells })
    }
  })

  it('shows forms that can grow in a real game', () => {
    const random = createRandom(8)
    for (const { cell, organism } of choicesOf(5, random, 0)) {
      if (!cell || !organism) throw new Error('No organism')
      // Luck can bring a rare form to any cells.
      if (isRare(organism.family)) continue
      const forms = Array.from({ length: 200 }, () => familyOf(cell, random))
      expect(forms).toContain(organism.family)
    }
  })

  it('has every molecule once', () => {
    const formulas = choicesOf(1, createRandom(1), 0).map(({ formula }) => formula)
    expect(new Set(formulas).size).toBe(formulas.length)
    expect(formulas.length).toBeGreaterThan(40)
  })
})
