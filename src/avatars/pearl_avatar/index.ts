import type { AvatarDefinition } from '../../core/types'
import { ecoPersonality } from './personality'
import { ECO_PALETTE, PearlAvatar } from './render/PearlAvatar'

/** Eco (pearl): a minimalist voice assistant that speaks in waveforms. */
export const pearlAvatar: AvatarDefinition = {
  id: 'pearl',
  name: 'Eco',
  style: 'minimalist',
  tagline: 'Minimalist voice pearl',
  description:
    'Calm, attentive and musical. An iridescent pearl whose voice is a single line: it breathes at rest, grows when it listens, dances while it talks, races while it thinks and goes flat when it sleeps. It rings chimes, hums tunes, tunes its own voice and sends echoes. Poke it and it blips; keep going and it turns into static, then feedback; overdo it and it mutes itself for a while.',
  traits: ['Calm', 'Attentive', 'Musical', 'Sensitive'],
  movement: 'Drifts softly',
  accentColor: '#06b6d4',
  palette: ECO_PALETTE,
  personality: ecoPersonality,
  Component: PearlAvatar
}

export { ECO_PALETTE, PearlAvatar } from './render/PearlAvatar'
export { ecoPersonality } from './personality'
