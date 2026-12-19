import { forwardRef } from 'react'
import type { AvatarDefinition } from './core/types'
import { Avatar as AvatarView, type AvatarHandle, type AvatarProps as AvatarViewProps } from './react/Avatar'
import { getAvatar, type AvatarId } from './registry'

export interface AvatarProps extends Omit<AvatarViewProps, 'character'> {
  /** A character id such as `"teal"`, or a definition such as `tealAvatar` or one of your own. */
  character: AvatarId | AvatarDefinition
}

/**
 * The `<Avatar>` of the main `avatar-ai` entry, which also takes a character id:
 * `<Avatar character="green" size={48} working={isThinking} />`. Ids need the whole cast, so this
 * entry brings all of it; import from `avatar-ai/core` and `avatar-ai/avatars/<id>` to carry only
 * the characters you use.
 */
export const Avatar = forwardRef<AvatarHandle, AvatarProps>(function Avatar({ character, ...props }, ref) {
  const definition = typeof character === 'string' ? getAvatar(character) : character
  if (!definition) throw new Error(`avatar-ai: unknown character "${String(character)}"`)
  return <AvatarView ref={ref} character={definition} {...props} />
})
