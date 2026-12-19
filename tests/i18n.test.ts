import { describe, expect, it } from 'vitest'
import { AVATARS, BASIC_HABITS, INTERACTIONS, REACTIONS } from '../src'
import { CHARACTERS_ES, LABELS_ES } from '../playground/src/i18n/characters'
import { UI } from '../playground/src/i18n/ui'

/** The playground is in Spanish by default: a new character or habit must come with its translation. */
describe('playground translations', () => {
  it.each(AVATARS.map((avatar) => [avatar.id, avatar] as const))('%s has Spanish text for everything it shows', (_, avatar) => {
    const text = CHARACTERS_ES[avatar.id]
    expect(text, `CHARACTERS_ES.${avatar.id}`).toBeDefined()
    expect(text.traits).toHaveLength(avatar.traits.length)
    expect(Object.keys(text.habits).sort()).toEqual(Object.keys(avatar.personality.habits ?? {}).sort())
  })

  it('has no Spanish text for characters that do not exist', () => {
    const ids = new Set(AVATARS.map((avatar) => avatar.id))
    expect(Object.keys(CHARACTERS_ES).filter((id) => !ids.has(id))).toEqual([])
  })

  it('translates the engine vocabulary', () => {
    expect(Object.keys(LABELS_ES.reactions).sort()).toEqual(REACTIONS.map((item) => item.id).sort())
    expect(Object.keys(LABELS_ES.interactions).sort()).toEqual(INTERACTIONS.map((item) => item.id).sort())
    expect(Object.keys(LABELS_ES.basics).sort()).toEqual(Object.keys(BASIC_HABITS).sort())
  })

  it('names every style family', () => {
    for (const avatar of AVATARS) {
      expect(UI.es.styles[avatar.style]).toBeTruthy()
      expect(UI.en.styles[avatar.style]).toBeTruthy()
    }
  })
})
