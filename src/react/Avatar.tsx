import { forwardRef, useImperativeHandle, type CSSProperties } from 'react'
import type { InteractionId, ReactionId } from '../core/personality'
import type { AvatarDefinition, Mood } from '../core/types'
import { useAvatarBrain, type AvatarBrainOptions } from './useAvatarBrain'

export interface AvatarProps extends Omit<AvatarBrainOptions, 'roam'> {
  /**
   * The character to draw: a definition such as `tealAvatar` (from `avatar-ai/avatars/teal`) or one
   * of your own. The main `avatar-ai` entry also accepts an id such as `"teal"`.
   */
  character: AvatarDefinition
  /** Size in pixels (default 48). */
  size?: number
  /**
   * Room to walk around: `true` gives a strip three times the size, a number is the strip width in
   * pixels. Without it the character only sways inside its own box, so it never breaks a layout.
   */
  roam?: boolean | number
  /** Color overrides by palette key (see the character's `palette`). */
  palette?: Partial<Record<string, string>>
  /** Accessible name (defaults to the character's name). */
  label?: string
  className?: string
  style?: CSSProperties
}

/** Imperative handle exposed through `ref`. */
export interface AvatarHandle {
  react: (reaction: ReactionId) => void
  play: (habitId: string) => void
  simulate: (interaction: InteractionId) => void
  getMood: () => Mood
}

/**
 * A living character in one line: `<Avatar character={tealAvatar} size={48} working={isThinking} />`.
 * This one only knows the character it is given, so an app carries just the characters it imports.
 */
export const Avatar = forwardRef<AvatarHandle, AvatarProps>(function Avatar(
  { character: definition, size = 48, roam, palette, label, className, style, ...options },
  ref
) {
  if (!definition?.Component) throw new Error('avatar-ai: <Avatar> needs a character definition')

  const stageWidth = roam === true ? size * 3 : typeof roam === 'number' ? Math.max(size, roam) : size
  const brain = useAvatarBrain(definition.personality, { ...options, roam: stageWidth > size })

  useImperativeHandle(
    ref,
    () => ({ react: brain.react, play: brain.play, simulate: brain.simulate, getMood: brain.getMood }),
    [brain.react, brain.play, brain.simulate, brain.getMood]
  )

  const Component = definition.Component
  return (
    <Component
      face={brain.face}
      size={size}
      speed={options.speed}
      stageWidth={stageWidth}
      palette={palette}
      label={label ?? definition.name}
      className={className}
      style={style}
      rootRef={brain.ref}
    />
  )
})
