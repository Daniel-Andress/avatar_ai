/**
 * `avatar-ai`: everything, the whole cast included, so `<Avatar character="teal" />` works by id.
 * To carry only some characters, use `avatar-ai/core` and `avatar-ai/avatars/<id>` instead.
 */
export * from './core'

// <Avatar> that also takes an id (it replaces the one from ./core)
export { Avatar } from './Avatar'
export type { AvatarProps } from './Avatar'

// Characters
export { AVATARS, AVATAR_MAP, getAvatar } from './registry'
export type { AvatarId } from './registry'
export * from './avatars/green_avatar'
export * from './avatars/obsidian_avatar'
export * from './avatars/coral_avatar'
export * from './avatars/indigo_avatar'
export * from './avatars/mint_avatar'
export * from './avatars/pearl_avatar'
export * from './avatars/blue_avatar'
export * from './avatars/orange_avatar'
export * from './avatars/purple_avatar'
export * from './avatars/pink_avatar'
export * from './avatars/gray_avatar'
export * from './avatars/gold_avatar'
export * from './avatars/cyan_avatar'
export * from './avatars/teal_avatar'
export * from './avatars/red_avatar'
export * from './avatars/fuchsia_avatar'
