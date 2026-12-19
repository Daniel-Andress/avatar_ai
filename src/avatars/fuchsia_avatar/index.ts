import type { AvatarDefinition } from '../../core/types'
import { bytePersonality } from './personality'
import { BYTE_PALETTE, FuchsiaAvatar } from './render/FuchsiaAvatar'

/** Byte (fuchsia): a mischievous low-res blob of pixels. */
export const fuchsiaAvatar: AvatarDefinition = {
  id: 'fuchsia',
  name: 'Byte',
  style: 'retro',
  tagline: 'Low-res pixel blob',
  description:
    'Mischievous, curious and greedy. A chunky blob of pixels that changes shape with real sprite frames: it squishes, stretches, splits into little copies, munches stray pixels and digs into the floor to pop up somewhere else. Poke it and it giggles; keep going and its picture tears like a bad signal; overdo it and it falls apart, then snaps back together. It sleeps as a puddle with a blinking cursor.',
  traits: ['Mischievous', 'Curious', 'Greedy', 'Hyperactive'],
  movement: 'Hops in pixel arcs',
  accentColor: '#c026d3',
  palette: BYTE_PALETTE,
  personality: bytePersonality,
  Component: FuchsiaAvatar
}

export { BYTE_PALETTE, FuchsiaAvatar } from './render/FuchsiaAvatar'
export { bytePersonality } from './personality'
