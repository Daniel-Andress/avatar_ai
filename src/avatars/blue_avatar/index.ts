import type { AvatarDefinition } from '../../core/types'
import { bitPersonality } from './personality'
import { BIT_PALETTE, BlueAvatar } from './render/BlueAvatar'

/** Bit (blue): an analytical cyber-cube that thinks in glyphs. */
export const blueAvatar: AvatarDefinition = {
  id: 'blue',
  name: 'Bit',
  style: 'expressive',
  tagline: 'Analytical cyber-cube',
  description:
    'Analytical and precise. A cyber-cube with an OLED visor that scans things, sends signals with its antenna, thinks in glyphs (? ! %) and patrols around. Poke it and it glitches; overdo it and it reboots. Sleepy, it warns of low battery; asleep, it runs a screensaver.',
  traits: ['Analytical', 'Precise', 'Nerdy', 'Glitchy'],
  movement: 'Patrols with little robot steps',
  accentColor: '#2563eb',
  palette: BIT_PALETTE,
  personality: bitPersonality,
  Component: BlueAvatar
}

export { BIT_PALETTE, BlueAvatar } from './render/BlueAvatar'
export { bitPersonality } from './personality'
