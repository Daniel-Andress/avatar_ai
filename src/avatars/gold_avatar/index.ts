import type { AvatarDefinition } from '../../core/types'
import { sunnyPersonality } from './personality'
import { GoldAvatar, SUNNY_PALETTE } from './render/GoldAvatar'

/** Sunny (gold): a radiant optimist with turning sun rays. */
export const goldAvatar: AvatarDefinition = {
  id: 'gold',
  name: 'Sunny',
  style: 'expressive',
  tagline: 'Radiant star-tuft optimist',
  description:
    'A radiant optimist. Its rays turn all the time and spin when it is happy; it claps, bounces around and bursts into golden stars. Every poke in a row adds a star to its combo. Ignore it and it tries to get your attention, then sulks, and the sun sets behind the horizon. It wakes up with a sunrise.',
  traits: ['Optimistic', 'Cheerful', 'Outgoing', 'Needs attention'],
  movement: 'Bounces all over the place',
  accentColor: '#f59e0b',
  palette: SUNNY_PALETTE,
  personality: sunnyPersonality,
  Component: GoldAvatar
}

export { GoldAvatar, SUNNY_PALETTE } from './render/GoldAvatar'
export { sunnyPersonality } from './personality'
