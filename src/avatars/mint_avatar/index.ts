import type { AvatarDefinition } from '../../core/types'
import { dropPersonality } from './personality'
import { DROP_PALETTE, MintAvatar } from './render/MintAvatar'

/** Drop (mint): a zen, slightly shy dewdrop. */
export const mintAvatar: AvatarDefinition = {
  id: 'mint',
  name: 'Drop',
  style: 'minimalist',
  tagline: 'Minimalist dewdrop',
  description:
    'Zen and a little shy. A mint dewdrop that breathes slowly, flicks droplets that ripple on the floor and slides around like water. Come close and it blushes and looks away; a gust makes it slosh; bother it and it splashes into a puddle, then pulls itself back together. Asleep, it drips.',
  traits: ['Zen', 'Fluid', 'Shy', 'Easily ruffled'],
  movement: 'Slides along like water',
  accentColor: '#10b981',
  palette: DROP_PALETTE,
  personality: dropPersonality,
  Component: MintAvatar
}

export { DROP_PALETTE, MintAvatar } from './render/MintAvatar'
export { dropPersonality } from './personality'
