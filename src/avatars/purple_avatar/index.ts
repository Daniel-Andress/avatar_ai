import type { AvatarDefinition } from '../../core/types'
import { sweepPersonality } from './personality'
import { PurpleAvatar, SWEEP_PALETTE } from './render/PurpleAvatar'

/** Sweep (purple): a chill lo-fi sweeper bot that glides around brushing the floor. */
export const purpleAvatar: AvatarDefinition = {
  id: 'purple',
  name: 'Sweep',
  style: 'expressive',
  tagline: 'Chill lo-fi sweeper',
  description:
    'Relaxed and a little lazy. Glides around brushing the floor, nods to the music in its headphones and yawns a lot. Almost impossible to upset: poke it enough and it simply glides away. Falls asleep with the music still playing.',
  traits: ['Chill', 'Lazy', 'Unflappable', 'Music lover'],
  movement: 'Glides side to side, sweeping',
  accentColor: '#8b5cf6',
  palette: SWEEP_PALETTE,
  personality: sweepPersonality,
  Component: PurpleAvatar
}

export { PurpleAvatar, SWEEP_PALETTE } from './render/PurpleAvatar'
export { sweepPersonality } from './personality'
