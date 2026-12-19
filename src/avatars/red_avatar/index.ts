import type { AvatarDefinition } from '../../core/types'
import { kiloPersonality } from './personality'
import { KILO_PALETTE, RedAvatar } from './render/RedAvatar'

/** Kilo (red): a brave 8-bit knight-bot with a sword, a shield and three hearts. */
export const redAvatar: AvatarDefinition = {
  id: 'red',
  name: 'Kilo',
  style: 'retro',
  tagline: '8-bit knight-bot',
  description:
    'Brave, eager and a little clumsy. An 8-bit knight-bot with a T visor, a sword and a shield. It patrols, practises its sword, hunts bugs, drinks potions to refill its hearts and finds treasure chests. Poke it and it blocks; keep going and it takes a hit and flickers like in old games; overdo it and it is knocked out. Sleepy, it lights a campfire and sits by it.',
  traits: ['Brave', 'Eager', 'Loyal', 'Clumsy'],
  movement: 'Marches on patrol',
  accentColor: '#dc2626',
  palette: KILO_PALETTE,
  personality: kiloPersonality,
  Component: RedAvatar
}

export { KILO_PALETTE, RedAvatar } from './render/RedAvatar'
export { kiloPersonality } from './personality'
