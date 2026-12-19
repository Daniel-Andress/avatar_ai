import type { AvatarDefinition } from '../../core/types'
import { runePersonality } from './personality'
import { RUNE_PALETTE, TealAvatar } from './render/TealAvatar'

/** Rune (teal): a theatrical 16-bit mage with an AI crystal on its staff. */
export const tealAvatar: AvatarDefinition = {
  id: 'teal',
  name: 'Rune',
  style: 'retro',
  tagline: '16-bit mage',
  description:
    'Wise, theatrical and a little vain. A hooded 16-bit mage whose eyes glow in the dark of its hood. It casts spells from the AI crystal on its staff, reads its grimoire, levitates in meditation and sometimes levels up. Poke it and it raises a shield; overdo it and the spell backfires, so it teleports away. Sleepy, it lights a candle and dozes off next to it.',
  traits: ['Wise', 'Theatrical', 'Mysterious', 'A bit vain'],
  movement: 'Walks pixel by pixel and teleports',
  accentColor: '#0d9488',
  palette: RUNE_PALETTE,
  personality: runePersonality,
  Component: TealAvatar
}

export { RUNE_PALETTE, TealAvatar } from './render/TealAvatar'
export { runePersonality } from './personality'
