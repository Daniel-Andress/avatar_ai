import type { AvatarDefinition } from '../../core/types'
import { sparkPersonality } from './personality'
import { OrangeAvatar, SPARK_PALETTE } from './render/OrangeAvatar'

/** Spark (orange): a dramatic, anxious bundle of energy. */
export const orangeAvatar: AvatarDefinition = {
  id: 'orange',
  name: 'Spark',
  style: 'expressive',
  tagline: 'Dramatic spiky triangle',
  description:
    'Dramatic, anxious and high-energy. It paces nervously, sweats, almost has an idea (the bulb flickers and dies), panics and then finds its eureka. Pet it and it crackles with static; overdo it and it faints theatrically. It can barely fall asleep.',
  traits: ['Dramatic', 'Anxious', 'High-energy', 'Insomniac'],
  movement: 'Paces back and forth',
  accentColor: '#f97316',
  palette: SPARK_PALETTE,
  personality: sparkPersonality,
  Component: OrangeAvatar
}

export { OrangeAvatar, SPARK_PALETTE } from './render/OrangeAvatar'
export { sparkPersonality } from './personality'
