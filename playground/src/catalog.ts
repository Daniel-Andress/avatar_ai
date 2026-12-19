import { AVATARS, getAvatar, type AvatarDefinition, type AvatarStyle } from '../../src'

export const DEFAULT_CHARACTER = 'green'

export function findCharacter(id: string | undefined): AvatarDefinition {
  return (id && getAvatar(id)) || getAvatar(DEFAULT_CHARACTER) || AVATARS[0]
}

const STYLES: readonly AvatarStyle[] = ['minimalist', 'expressive', 'retro']

/** The cast by family, in the order the registry lists them. */
export const GROUPS: { style: AvatarStyle; items: AvatarDefinition[] }[] = STYLES.map((style) => ({
  style,
  items: AVATARS.filter((avatar) => avatar.style === style)
})).filter((group) => group.items.length > 0)

/** Identifier names exported by the library for a character id. */
export function exportNames(id: string) {
  return { component: `${id[0].toUpperCase()}${id.slice(1)}Avatar`, definition: `${id}Avatar` }
}
