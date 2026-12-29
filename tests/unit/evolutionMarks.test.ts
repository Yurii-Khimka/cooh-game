import { expect, it } from 'vitest'
import { reachOf } from '../../src/view/evolutionMarks'

it('gives the picture enough room for a shell and a cloud around a long form', () => {
  const long = (): number => 1.45
  expect(reachOf([{ mark: 'shell', count: 8 }], long)).toBeGreaterThan(1.45 * 1.09 + 0.173)
  expect(reachOf([{ mark: 'cloud', count: 1 }], long)).toBeGreaterThan(1.45 * 1.28)
  expect(reachOf([{ mark: 'shell', count: 1 }], () => 0.9)).toBe(1.5)
})
