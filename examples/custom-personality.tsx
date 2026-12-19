import { Avatar, greenAvatar, type AvatarDefinition, type Personality } from '../src'

/** A shy character: walks away from the cursor and startles easily. Same example as the README. */
export const shyPersonality: Personality = {
  sleep: { drowsyAfterMs: 40_000, sleepAfterMs: 70_000 },
  locomotion: { gait: 'walk', pace: 0.7 },
  signature: 'hide',
  habits: {
    hide: {
      label: 'Hides',
      weight: 8,
      cooldownMs: [20_000, 50_000],
      run: (ctx) => {
        ctx.walkTo(ctx.cursorSide() * -1) // walk away from the cursor
        ctx.express('nervous')
        ctx.later(1200, () => ctx.express('happy'))
        return 2000
      }
    }
  },
  reactions: {
    poke: (ctx) => {
      ctx.move(ctx.input.combo && ctx.input.combo > 2 ? 'shake' : 'boing')
      ctx.express('surprised')
      return 900
    }
  }
}

/** Lima's look with the shy personality. */
export const shyLima: AvatarDefinition = { ...greenAvatar, id: 'shy-lima', name: 'Shy Lima', personality: shyPersonality }

export function ShyCompanion() {
  return <Avatar character={shyLima} size={64} roam />
}
