import { useRef, useState } from 'react'
import {
  AVATARS,
  Avatar,
  GreenAvatar,
  REACTIONS,
  greenAvatar,
  useAvatarBrain,
  type AvatarHandle,
  type AvatarId
} from '../src'

/** 1. A chat badge: thinks while the reply is generated, talks while it streams. */
export function AssistantBadge({ thinking, streaming }: { thinking: boolean; streaming: boolean }) {
  return <Avatar character="cyan" size={32} working={thinking} speaking={streaming} allowSleep={false} />
}

/** 2. A companion with room to walk, controlled through a ref. */
export function Companion() {
  const avatar = useRef<AvatarHandle>(null)
  const [id, setId] = useState<AvatarId>('purple')
  return (
    <div>
      <Avatar ref={avatar} character={id} size={96} roam={360} energy="lively" />
      <div>
        {AVATARS.map((item) => (
          <button key={item.id} onClick={() => setId(item.id as AvatarId)}>
            {item.name}
          </button>
        ))}
        {REACTIONS.map((reaction) => (
          <button key={reaction.id} onClick={() => avatar.current?.react(reaction.id)}>
            {reaction.label}
          </button>
        ))}
        <button onClick={() => avatar.current?.simulate('poke')}>Poke</button>
      </div>
    </div>
  )
}

/** 3. Full control: your own brain, recolored, logging what it does. */
export function CustomLima() {
  const brain = useAvatarBrain(greenAvatar.personality, {
    speed: 0.8,
    onActivity: (event) => console.info(`[Lima] ${event.label}`)
  })
  return (
    <GreenAvatar
      rootRef={brain.ref}
      face={brain.face}
      size={72}
      speed={0.8}
      palette={{ light: '#fde68a', base: '#f59e0b', shade: '#b45309' }}
    />
  )
}
