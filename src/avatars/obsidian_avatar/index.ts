import type { AvatarDefinition } from '../../core/types'
import { noirPersonality } from './personality'
import { NOIR_PALETTE, ObsidianAvatar } from './render/ObsidianAvatar'

/** Noir (obsidian): a mysterious orb that melts into the dark and reappears somewhere else. */
export const obsidianAvatar: AvatarDefinition = {
  id: 'obsidian',
  name: 'Noir',
  style: 'minimalist',
  tagline: 'Minimalist eclipse orb',
  description:
    'Mysterious and cool. A matte-dark orb that watches more than it moves. It melts into the dark and reappears somewhere else, gives you the side-eye, meditates in mid-air and sleeps with one eye open. Poke it too much and it simply vanishes.',
  traits: ['Mysterious', 'Cool', 'Aloof', 'Light sleeper'],
  movement: 'Prowls slowly and teleports',
  accentColor: '#334155',
  palette: NOIR_PALETTE,
  personality: noirPersonality,
  Component: ObsidianAvatar
}

export { NOIR_PALETTE, ObsidianAvatar } from './render/ObsidianAvatar'
export { noirPersonality } from './personality'
