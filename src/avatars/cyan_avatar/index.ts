import type { AvatarDefinition } from '../../core/types'
import { nubePersonality } from './personality'
import { CyanAvatar, NUBE_PALETTE } from './render/CyanAvatar'

/** Nube (cyan): a sleepy, dreamy cloud that drifts with the breeze and naps at every chance. */
export const cyanAvatar: AvatarDefinition = {
  id: 'cyan',
  name: 'Nube',
  style: 'expressive',
  tagline: 'Dreamy cloud napper',
  description:
    'Sleepy and dreamy. Drifts with the breeze, daydreams and yawns, which only makes it sleepier. A deep sleeper: you have to come really close to wake it. Poke it too much and it rains a little; pet it and a rainbow comes out. A fast swipe blows it away like wind.',
  traits: ['Sleepy', 'Dreamy', 'Gentle', 'Moody when bothered'],
  movement: 'Floats and drifts with the wind',
  accentColor: '#0ea5e9',
  palette: NUBE_PALETTE,
  personality: nubePersonality,
  Component: CyanAvatar
}

export { CyanAvatar, NUBE_PALETTE } from './render/CyanAvatar'
export { nubePersonality } from './personality'
