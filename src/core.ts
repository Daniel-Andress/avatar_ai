/**
 * `avatar-ai/core`: the engine and the React pieces, without any character. Pair it with the
 * characters you want, one import each, so your app carries nothing else:
 *
 * ```tsx
 * import { Avatar } from 'avatar-ai/core'
 * import { tealAvatar } from 'avatar-ai/avatars/teal'
 *
 * <Avatar character={tealAvatar} size={48} working={isThinking} />
 * ```
 */

// Engine (framework-agnostic)
export * from './core/types'
export * from './core/personality'
export { AvatarEngine, createFace, clampSpeed } from './core/engine'
export type { AvatarEngineOptions } from './core/engine'
export { BASIC_HABITS, DEFAULT_REACTIONS, LOOKS, randomGaze } from './core/defaults'

// React
export { Avatar } from './react/Avatar'
export type { AvatarHandle, AvatarProps } from './react/Avatar'
export { useAvatarBrain } from './react/useAvatarBrain'
export type { AvatarBrain, AvatarBrainOptions } from './react/useAvatarBrain'
export { AvatarShell } from './react/AvatarShell'
export type { AvatarShellProps } from './react/AvatarShell'
export { PixelSprite, pixelEllipse, pixelPaths, pixelText, pixelTextWidth } from './react/pixel'
export type { PixelLegend, PixelSpriteProps } from './react/pixel'
