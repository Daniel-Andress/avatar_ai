// Only Rune travels into the app: the core plus one character (the published package spells these
// imports 'avatar-ai/core' and 'avatar-ai/avatars/teal').
import { Avatar } from '../src/core'
import { tealAvatar } from '../src/avatars/teal_avatar'

export function AssistantHeader({ status }: { status: 'idle' | 'thinking' | 'streaming' }) {
  return (
    <Avatar
      character={tealAvatar}
      size={48}
      palette={{ robe: '#7c3aed' }}
      working={status === 'thinking'}
      speaking={status === 'streaming'}
    />
  )
}
