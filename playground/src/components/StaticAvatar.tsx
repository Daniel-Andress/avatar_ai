import { createFace, type AvatarDefinition } from '../../../src'

const RESTING = createFace()

/** A character drawn at rest, without a brain: cheap enough for lists and icons. */
export function StaticAvatar({ avatar, size }: { avatar: AvatarDefinition; size: number }) {
  const { Component } = avatar
  return (
    <span className="pg-static-avatar" aria-hidden="true">
      <Component face={RESTING} size={size} label={avatar.name} />
    </span>
  )
}
