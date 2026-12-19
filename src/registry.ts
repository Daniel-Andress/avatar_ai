import type { AvatarDefinition } from './core/types'
import { blueAvatar } from './avatars/blue_avatar'
import { coralAvatar } from './avatars/coral_avatar'
import { cyanAvatar } from './avatars/cyan_avatar'
import { fuchsiaAvatar } from './avatars/fuchsia_avatar'
import { goldAvatar } from './avatars/gold_avatar'
import { grayAvatar } from './avatars/gray_avatar'
import { greenAvatar } from './avatars/green_avatar'
import { indigoAvatar } from './avatars/indigo_avatar'
import { mintAvatar } from './avatars/mint_avatar'
import { obsidianAvatar } from './avatars/obsidian_avatar'
import { orangeAvatar } from './avatars/orange_avatar'
import { pearlAvatar } from './avatars/pearl_avatar'
import { pinkAvatar } from './avatars/pink_avatar'
import { purpleAvatar } from './avatars/purple_avatar'
import { redAvatar } from './avatars/red_avatar'
import { tealAvatar } from './avatars/teal_avatar'

export const AVATAR_MAP = {
  green: greenAvatar,
  obsidian: obsidianAvatar,
  coral: coralAvatar,
  indigo: indigoAvatar,
  mint: mintAvatar,
  pearl: pearlAvatar,
  blue: blueAvatar,
  orange: orangeAvatar,
  purple: purpleAvatar,
  pink: pinkAvatar,
  gray: grayAvatar,
  gold: goldAvatar,
  cyan: cyanAvatar,
  teal: tealAvatar,
  red: redAvatar,
  fuchsia: fuchsiaAvatar
} as const satisfies Record<string, AvatarDefinition>

export type AvatarId = keyof typeof AVATAR_MAP

/** Every character: minimalist ones first, then expressive and retro ones. */
export const AVATARS: readonly AvatarDefinition[] = Object.values(AVATAR_MAP)

export function getAvatar(id: string): AvatarDefinition | undefined {
  return (AVATAR_MAP as Record<string, AvatarDefinition | undefined>)[id]
}
