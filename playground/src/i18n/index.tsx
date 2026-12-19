import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { BASIC_HABITS, INTERACTIONS, REACTIONS, type ActivityEvent, type AvatarDefinition } from '../../../src'
import { CHARACTERS_ES, LABELS_ES } from './characters'
import { UI, type Lang, type Strings } from './ui'

export type { Lang, Strings } from './ui'

const STORAGE_KEY = 'avatar-ai-lang'

/** English names of what the engine reports on its own (the library emits these as event labels). */
const EVENTS_EN: Record<string, string> = {
  hover: 'Noticed you',
  approach: 'Sees you coming',
  poke: 'Got poked',
  pet: 'Being petted',
  dash: 'Caught in a gust',
  overwhelmed: 'Had enough',
  drowse: 'Getting sleepy',
  'fall-asleep': 'Fell asleep',
  wake: 'Woke up',
  startle: 'Woke up startled',
  'work-start': 'Started working',
  working: 'Working',
  'work-done': 'Finished working'
}

export interface I18n {
  lang: Lang
  t: Strings
  toggleLang: () => void
  /** The character's descriptive text in the current language. */
  text: (avatar: AvatarDefinition) => { tagline: string; description: string; traits: readonly string[]; movement: string }
  /** A habit of the character, or one of the everyday habits every character has. */
  habit: (avatar: AvatarDefinition, id: string) => string
  reaction: (id: string) => string
  interaction: (id: string) => { label: string; hint?: string }
  /** The label of an entry of the activity log. */
  event: (avatar: AvatarDefinition, event: ActivityEvent) => string
  /** What the character is doing right now, from Mood.doing. */
  doing: (avatar: AvatarDefinition, id: string) => string
}

const I18nContext = createContext<I18n | null>(null)

/** The language chosen before (index.html reads it before the first paint); Spanish by default. */
function initialLang(): Lang {
  return document.documentElement.lang === 'en' ? 'en' : 'es'
}

const humanize = (id: string) => id.replace(/[-_]/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // Storage can be unavailable (private mode, file://); the language still applies.
    }
  }, [lang])

  const toggleLang = useCallback(() => setLang((current) => (current === 'es' ? 'en' : 'es')), [])

  const value = useMemo<I18n>(() => {
    const es = lang === 'es'
    const basic = (id: string) =>
      (es ? LABELS_ES.basics[id] : undefined) ?? BASIC_HABITS[id as keyof typeof BASIC_HABITS]?.label
    const reaction = (id: string) =>
      (es ? LABELS_ES.reactions[id] : undefined) ?? REACTIONS.find((item) => item.id === id)?.label ?? humanize(id)
    const interaction = (id: string) => {
      const base = INTERACTIONS.find((item) => item.id === id)
      const local = es ? LABELS_ES.interactions[id] : undefined
      return { label: local?.label ?? base?.label ?? humanize(id), hint: local?.hint ?? base?.hint }
    }
    const ownHabit = (avatar: AvatarDefinition, id: string) =>
      (es ? CHARACTERS_ES[avatar.id]?.habits[id] : undefined) ?? avatar.personality.habits?.[id]?.label
    const engineEvent = (id: string) => (es ? LABELS_ES.events[id] : EVENTS_EN[id])

    return {
      lang,
      t: UI[lang],
      toggleLang,
      text: (avatar) => {
        const local = es ? CHARACTERS_ES[avatar.id] : undefined
        return {
          tagline: local?.tagline ?? avatar.tagline,
          description: local?.description ?? avatar.description,
          traits: local?.traits ?? avatar.traits,
          movement: local?.movement ?? avatar.movement
        }
      },
      habit: (avatar, id) => ownHabit(avatar, id) ?? basic(id) ?? humanize(id),
      reaction,
      interaction,
      event: (avatar, event) => {
        if (!es) return event.label
        if (event.kind === 'habit') return ownHabit(avatar, event.id) ?? basic(event.id) ?? event.label
        if (event.kind === 'reaction') return LABELS_ES.reactions[event.id] ?? event.label
        return engineEvent(event.id) ?? LABELS_ES.reactions[event.id] ?? event.label
      },
      doing: (avatar, id) =>
        ownHabit(avatar, id) ?? basic(id) ?? engineEvent(id) ?? (REACTIONS.some((item) => item.id === id) ? reaction(id) : interaction(id).label)
    }
  }, [lang, toggleLang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18n {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>')
  return value
}
