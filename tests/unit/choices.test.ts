import { describe, expect, it } from 'vitest'
import { SecretCode, isSecretCode } from '../../src/app/secretCode'
import { choicesOf } from '../../src/rules/choices'
import { familyOf } from '../../src/rules/organism'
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
    expect(saves).toHaveLength([3, saves.length, 4, 40, 10, 16][level] ?? 0)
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

  it('shows forms that can grow in a real game', () => {
    const random = createRandom(8)
    for (const { cell, organism } of choicesOf(5, random, 0)) {
      if (!cell || !organism) throw new Error('No organism')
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
