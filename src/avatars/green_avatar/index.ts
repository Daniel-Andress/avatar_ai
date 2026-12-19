import type { AvatarDefinition } from '../../core/types'
import { limaPersonality } from './personality'
import { GreenAvatar, LIMA_PALETTE } from './render/GreenAvatar'

/** Lima (green): a curious, hyperactive citrus orb that bounces everywhere and chases mosquitoes. */
export const greenAvatar: AvatarDefinition = {
  id: 'green',
  name: 'Lima',
  style: 'minimalist',
  tagline: 'Playful citrus orb',
  description:
    'Curious and hyperactive, like a puppy. Bounces everywhere, leans towards anything that moves, loves attention and gets dizzy if you overdo it. Left alone it slows down, sits and naps until a mosquito wakes it up.',
  traits: ['Curious', 'Hyperactive', 'Affectionate', 'Easily distracted'],
  movement: 'Bounces and hops around',
  accentColor: '#7cb518',
  palette: LIMA_PALETTE,
  personality: limaPersonality,
  Component: GreenAvatar
}

export { GreenAvatar, LIMA_PALETTE } from './render/GreenAvatar'
export { limaPersonality } from './personality'
export { createMosquitoFlight } from './interactions/mosquito'
