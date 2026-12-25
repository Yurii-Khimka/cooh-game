import { describe, expect, it } from 'vitest'
import { DIARY_LENGTH, emptyDiary, readDiary, writeDown } from '../../src/rules/diary'

describe('the diary', () => {
  it('keeps the newest news first and forgets the oldest', () => {
    const diary = emptyDiary()
    for (let i = 0; i < DIARY_LENGTH + 5; i++) writeDown(diary, { title: `${i}`, note: '' }, false)
    expect(diary.news).toHaveLength(DIARY_LENGTH)
    expect(diary.news[0]?.title).toBe(`${DIARY_LENGTH + 4}`)
    expect(diary.isNew).toBe(false)
  })

  it('stays new until it is read', () => {
    const diary = emptyDiary()
    writeDown(diary, { title: 'a', note: '' }, true)
    writeDown(diary, { title: 'b', note: '' }, false)
    expect(diary.isNew).toBe(true)
    expect(readDiary(JSON.parse(JSON.stringify(diary)))).toEqual(diary)
  })

  it('leaves out what is broken', () => {
    for (const bad of [null, 5, 'x', {}, { news: 'x', isNew: 1 }])
      expect(readDiary(bad)).toEqual(emptyDiary())
    const good = { title: 'a', note: 'b' }
    expect(readDiary({ news: [good, null, { title: 1, note: 'b' }], isNew: true }).news).toEqual([good])
  })
})
