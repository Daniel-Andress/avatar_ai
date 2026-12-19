import type { AvatarDefinition } from '../../core/types'
import { mochiPersonality } from './personality'
import { CoralAvatar, MOCHI_PALETTE } from './render/CoralAvatar'

/** Mochi (coral): an affectionate jelly with the soul of a cat. */
export const coralAvatar: AvatarDefinition = {
  id: 'coral',
  name: 'Mochi',
  style: 'minimalist',
  tagline: 'Minimalist coral squircle',
  description:
    'Affectionate and soft, with the soul of a cat. A coral jelly that jiggles, stretches, stalks the cursor and pounces on it, kneads before a nap and sleeps as a loaf. Pet it and it melts into a blushing puddle; poke it too much and it puffs up and hisses.',
  traits: ['Affectionate', 'Playful', 'Cat-like', 'Touchy when poked'],
  movement: 'Soft hops and pounces',
  accentColor: '#fb7185',
  palette: MOCHI_PALETTE,
  personality: mochiPersonality,
  Component: CoralAvatar
}

export { CoralAvatar, MOCHI_PALETTE } from './render/CoralAvatar'
export { mochiPersonality } from './personality'
