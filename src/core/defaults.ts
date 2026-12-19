import type { Action, BasicHabitId, Habit, ReactionKey } from './personality'
import type { Gaze } from './types'

export const LOOKS: Record<'left' | 'center' | 'right' | 'down' | 'up', Gaze> = {
  left: { x: -1, y: 0 },
  center: { x: 0, y: 0 },
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  up: { x: 0, y: -0.8 }
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)

/** A random gaze, biased towards the lower half (where people usually are). */
export function randomGaze(): Gaze {
  const angle = Math.random() < 0.55 ? rand(Math.PI * 0.15, Math.PI * 0.85) : rand(0, Math.PI * 2)
  const strength = Math.sqrt(Math.random())
  return { x: Math.cos(angle) * strength, y: Math.sin(angle) * strength }
}

/** Built-in habits every personality can weigh through `basics`. */
export const BASIC_HABITS: Record<BasicHabitId, Omit<Habit, 'weight'>> = {
  glance: {
    label: 'Glances around',
    quietOnly: true,
    run: (ctx) => {
      ctx.look(randomGaze())
      return ctx.random(700, 1700)
    }
  },
  wander: {
    label: 'Lets its eyes wander',
    quietOnly: true,
    run: (ctx) => {
      const steps = 2 + Math.floor(Math.random() * 3)
      let at = 0
      for (let i = 0; i < steps; i++) {
        ctx.later(at, () => ctx.look(randomGaze()))
        at += ctx.random(420, 1150)
      }
      return at + 200
    }
  },
  stare: {
    label: 'Stares ahead',
    quietOnly: true,
    run: (ctx) => {
      ctx.look({ x: 0, y: 0 })
      return ctx.random(1200, 3000)
    }
  },
  'double-blink': {
    label: 'Blinks twice',
    run: (ctx) => {
      ctx.blink(true)
      return 520
    }
  },
  wink: {
    label: 'Winks',
    run: (ctx) => {
      ctx.wink()
      ctx.express('happy')
      return 620
    }
  },
  doze: {
    label: 'Nods off for a moment',
    quietOnly: true,
    run: (ctx) => {
      ctx.express('sleepy')
      ctx.look({ x: ctx.random(-0.25, 0.25), y: ctx.random(0.2, 0.55) })
      const ms = ctx.random(1800, 4200)
      ctx.later(ms - 40, () => ctx.blink(Math.random() < 0.45))
      return ms
    }
  },
  distracted: {
    label: 'Gets distracted',
    run: (ctx) => {
      ctx.look(randomGaze())
      return ctx.random(2400, 6000)
    }
  }
}

/** Fallback reactions; personalities override any of them. */
export const DEFAULT_REACTIONS: Partial<Record<ReactionKey, Action>> = {
  wink: (ctx) => {
    ctx.wink(undefined, 540)
    ctx.express('happy')
    return 650
  },
  'look-left': (ctx) => {
    ctx.look(LOOKS.left)
    return 1400
  },
  'look-center': (ctx) => {
    ctx.look(LOOKS.center)
    return 1400
  },
  'look-right': (ctx) => {
    ctx.look(LOOKS.right)
    return 1400
  },
  'look-down': (ctx) => {
    ctx.look(LOOKS.down)
    return 1400
  },
  greet: (ctx) => {
    ctx.move('boing')
    ctx.express('happy')
    ctx.look({ x: 0, y: 0.3 })
    return 1200
  },
  alert: (ctx) => {
    ctx.move('jump')
    ctx.express('surprised')
    ctx.look({ x: 0, y: 0.4 })
    ctx.later(650, () => ctx.express('happy'))
    return 1650
  },
  think: (ctx) => {
    ctx.move('nod')
    ctx.express('focused')
    ctx.look({ x: -0.6, y: -0.6 })
    ctx.later(800, () => ctx.look({ x: 0.65, y: -0.45 }))
    return 1800
  },
  celebrate: (ctx) => {
    ctx.move('pop')
    ctx.express('proud')
    ctx.look({ x: 0, y: -0.2 })
    ctx.later(520, () => ctx.wink('right', 360))
    return 1650
  },
  hover: (ctx) => {
    ctx.move('boing')
    ctx.express('happy')
    return 900
  },
  approach: (ctx) => {
    ctx.blink()
    ctx.express('happy')
    return 700
  },
  poke: (ctx) => {
    if ((ctx.input.combo ?? 1) >= 3) {
      ctx.move('jump')
      ctx.express('nervous')
      return 900
    }
    ctx.move('boing')
    ctx.express('surprised')
    ctx.later(260, () => ctx.express('happy'))
    return 800
  },
  overwhelmed: (ctx) => {
    ctx.move('shake')
    ctx.express('grumpy')
    return 1400
  },
  pet: (ctx) => {
    ctx.express('happy')
    ctx.later(400, () => ctx.blink())
    return 1300
  },
  wake: (ctx) => {
    ctx.blink(true)
    return 800
  },
  startle: (ctx) => {
    ctx.move('jump')
    ctx.express('surprised')
    ctx.later(600, () => ctx.blink())
    return 1100
  }
}
