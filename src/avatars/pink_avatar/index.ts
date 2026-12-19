import type { AvatarDefinition } from '../../core/types'
import { blossomPersonality } from './personality'
import { BLOSSOM_PALETTE, PinkAvatar } from './render/PinkAvatar'

/** Blossom (pink): a sweet, shy sakura spirit. */
export const pinkAvatar: AvatarDefinition = {
  id: 'pink',
  name: 'Blossom',
  style: 'expressive',
  tagline: 'Sweet sakura spirit',
  description:
    'Sweet, shy and romantic. It hums little tunes, makes the flower on its bun bloom, daydreams and skips around. It turns away blushing when the cursor comes close, giggles when poked, pours out hearts when petted and pouts if you overdo it. Asleep, its flower closes.',
  traits: ['Sweet', 'Shy', 'Romantic', 'Ticklish'],
  movement: 'Skips around happily',
  accentColor: '#ec4899',
  palette: BLOSSOM_PALETTE,
  personality: blossomPersonality,
  Component: PinkAvatar
}

export { BLOSSOM_PALETTE, PinkAvatar } from './render/PinkAvatar'
export { blossomPersonality } from './personality'
