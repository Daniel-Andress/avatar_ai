import type { AvatarDefinition } from '../../core/types'
import { orbitaPersonality } from './personality'
import { IndigoAvatar, ORBITA_PALETTE } from './render/IndigoAvatar'

/** Orbita (indigo): a contemplative little planet with a curious moon. */
export const indigoAvatar: AvatarDefinition = {
  id: 'indigo',
  name: 'Orbita',
  style: 'minimalist',
  tagline: 'Minimalist ringed planet',
  description:
    'A contemplative little planet. It drifts slowly through space, gazes at the stars and spins like a top when it gets excited. Its moon has a mind of its own: it glides along the ring towards whatever Orbita looks at, your cursor included.',
  traits: ['Contemplative', 'Dreamy', 'Calm', 'Stargazer'],
  movement: 'Drifts slowly through space',
  accentColor: '#6366f1',
  palette: ORBITA_PALETTE,
  personality: orbitaPersonality,
  Component: IndigoAvatar
}

export { IndigoAvatar, ORBITA_PALETTE } from './render/IndigoAvatar'
export { orbitaPersonality } from './personality'
