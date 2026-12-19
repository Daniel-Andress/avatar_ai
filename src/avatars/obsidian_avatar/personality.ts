import type { Action, ActionContext, Personality } from '../../core/personality'

/** Melts into the dark and reappears at `target` (or, without room to roam, only the eyes move). */
function teleport(ctx: ActionContext, target: number, onAppear?: () => void): number {
  if (!ctx.roaming || ctx.reducedMotion) {
    ctx.activity('fade')
    ctx.later(520, () => ctx.look({ x: ctx.random(-1, 1), y: ctx.random(-0.6, 0.5) }))
    ctx.later(760, () => {
      ctx.activity(null)
      onAppear?.()
    })
    return 1500
  }
  ctx.activity('teleport')
  ctx.later(360, () => {
    ctx.walkTo(target, { pace: 40, minMs: 40 })
    ctx.later(120, () => {
      ctx.activity('appear')
      onAppear?.()
    })
  })
  return 1300
}

/** A spot on the far side from where it stands. */
const farSpot = (ctx: ActionContext) => {
  const side = ctx.face.x > 0 ? -1 : 1
  return side * ctx.random(0.45, 1)
}

const vanish: Action = (ctx) => {
  ctx.express('normal')
  const ms = teleport(ctx, farSpot(ctx), () => ctx.later(300, () => ctx.blink()))
  return ms + 500
}

const sideEye: Action = (ctx) => {
  const side = ctx.cursorSide() || ctx.pick([-1, 1] as const)
  ctx.patch({ facing: side })
  ctx.activity('peek')
  ctx.express('focused')
  ctx.wink(side === 1 ? 'left' : 'right', 1700)
  ctx.look({ x: side * 0.95, y: -0.05 })
  return 2200
}

/**
 * Noir: mysterious and cool. A matte-dark orb that watches more than it moves, melts into the
 * dark and reappears somewhere else, gives you the side-eye, meditates, and sleeps with one eye open.
 */
export const noirPersonality: Personality = {
  gaze: { followRadius: 720, attentionRadius: 230, memoryMs: 2600 },
  blink: { intervalMs: [2600, 7200], doubleChance: 0.1 },
  idle: { intervalMs: [2000, 5600], restWeight: 10 },
  sleep: { drowsyAfterMs: 40_000, sleepAfterMs: 70_000, wakeRadius: 280 },
  temper: { pokeAnnoyance: 0.24, halfLifeMs: 3600 },
  touch: { petDistance: 260, dashSpeed: 2.4 },
  locomotion: { gait: 'drift', pace: 0.35 },
  basics: { glance: 14, wander: 0, stare: 22, 'double-blink': 5, wink: 4, doze: 4, distracted: 4 },
  signature: 'vanish',
  habits: {
    vanish: {
      label: 'Vanishes and reappears',
      weight: 10,
      cooldownMs: [14_000, 40_000],
      initialDelayMs: [6000, 18_000],
      run: vanish
    },
    peek: {
      label: 'Gives you the side-eye',
      weight: 9,
      cooldownMs: 6000,
      run: sideEye
    },
    meditate: {
      label: 'Meditates',
      weight: 6,
      cooldownMs: [20_000, 45_000],
      initialDelayMs: [12_000, 30_000],
      run: (ctx) => {
        ctx.activity('meditate')
        ctx.express('normal')
        ctx.look({ x: 0, y: 0 })
        return ctx.random(4200, 6200)
      }
    },
    prowl: {
      label: 'Prowls like a shadow',
      weight: 7,
      cooldownMs: 5000,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'drift', pace: 0.35 })
        ctx.express('focused')
        ctx.look({ x: ctx.face.facing * 0.7, y: 0.05 }, false)
        return ms + 300
      }
    },
    eclipse: {
      label: 'Eclipse halo',
      weight: 5,
      cooldownMs: [18_000, 60_000],
      initialDelayMs: [9000, 30_000],
      run: (ctx) => {
        ctx.move('pop')
        ctx.activity('eclipse')
        ctx.express('proud')
        ctx.look({ x: 0, y: 0 })
        ctx.later(600, () => ctx.wink('right', 360))
        return 1700
      }
    },
    'one-eye': {
      label: 'Sleeps with one eye open',
      weight: 10,
      when: ['asleep'],
      minStateMs: 6000,
      cooldownMs: [9000, 20_000],
      run: (ctx) => {
        ctx.patch({ blink: false, wink: 'left' })
        ctx.later(300, () => ctx.look({ x: ctx.random(-0.8, 0.8), y: 0.1 }))
        ctx.later(1500, () => ctx.patch({ blink: true, wink: null }))
        return 1900
      }
    }
  },
  reactions: {
    hover: (ctx) => {
      // A slow blink: "I see you".
      ctx.express('sleepy')
      ctx.later(520, () => ctx.express('normal'))
      return 1100
    },
    approach: (ctx) => {
      ctx.express('focused')
      ctx.later(700, () => ctx.express('normal'))
      return 1100
    },
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo === 1) {
        ctx.activity('fade')
        ctx.express('surprised')
        ctx.later(300, () => ctx.activity(null))
        return 900
      }
      if (combo === 2) {
        ctx.move('shake')
        ctx.express('grumpy')
        return 900
      }
      return sideEye(ctx) as number
    },
    overwhelmed: (ctx) => {
      ctx.express('grumpy')
      const away = -(ctx.cursorSide() || (ctx.face.x > 0 ? 1 : -1))
      const ms = teleport(ctx, away * ctx.random(0.7, 1), () => ctx.express('grumpy'))
      return ms + 1400
    },
    pet: (ctx) => {
      ctx.activity('glow')
      ctx.express('happy')
      return 1700
    },
    dash: (ctx) => {
      const direction = ctx.input.direction ?? 1
      ctx.activity('fade')
      ctx.express('surprised')
      ctx.later(380, () => {
        ctx.look({ x: direction * 0.9, y: 0 })
        ctx.activity(null)
      })
      return 1200
    },
    greet: (ctx) => {
      ctx.move('nod')
      ctx.express('happy')
      ctx.look({ x: 0, y: 0.2 })
      ctx.later(500, () => ctx.wink('right', 360))
      return 1200
    },
    alert: (ctx) => {
      ctx.express('surprised')
      ctx.look({ x: -0.9, y: 0 })
      ctx.later(380, () => ctx.look({ x: 0.9, y: 0 }))
      ctx.later(760, () => {
        ctx.look({ x: 0, y: 0 })
        ctx.express('focused')
      })
      return 1500
    },
    celebrate: (ctx) => {
      ctx.move('pop')
      ctx.activity('eclipse')
      ctx.express('proud')
      ctx.later(600, () => ctx.wink('right', 360))
      return 1700
    },
    wake: (ctx) => {
      // One eye opens first.
      ctx.wink('left', 700)
      ctx.express('sleepy')
      ctx.later(700, () => ctx.express('normal'))
      return 1100
    },
    startle: (ctx) => {
      ctx.move('jump')
      ctx.express('surprised')
      ctx.later(650, () => ctx.express('grumpy'))
      return 1300
    }
  },
  working: {
    gazes: [
      { x: -0.65, y: -0.4 },
      { x: 0.65, y: -0.4 },
      { x: 0, y: -0.7 }
    ],
    stepMs: [500, 1000],
    blinkChance: 0.14,
    doneExpression: 'happy',
    doneMotion: 'nod'
  }
}
