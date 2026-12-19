import type { AvatarDefinition } from '../../core/types'
import { buroPersonality } from './personality'
import { BURO_PALETTE, GrayAvatar } from './render/GrayAvatar'

/** Buro (gray): overworked and grumpy, but responsible. */
export const grayAvatar: AvatarDefinition = {
  id: 'gray',
  name: 'Buro',
  style: 'expressive',
  tagline: 'Overworked office bot',
  description:
    'Overworked and grumpy, but responsible. It checks its watch and sighs, drinks coffee to stay awake, stamps paperwork and fixes its crooked tie. Bother it and it glares (its screen goes red); keep at it and it fumes. Pet it and it is secretly flattered. It falls asleep at its desk and wakes with a jolt.',
  traits: ['Overworked', 'Grumpy', 'Responsible', 'Caffeinated'],
  movement: 'Trudges now and then',
  accentColor: '#64748b',
  palette: BURO_PALETTE,
  personality: buroPersonality,
  Component: GrayAvatar
}

export { BURO_PALETTE, GrayAvatar } from './render/GrayAvatar'
export { buroPersonality } from './personality'
