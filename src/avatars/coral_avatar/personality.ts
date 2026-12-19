import type { Action, ActionContext, Personality } from '../../core/personality'

const stretch: Action = (ctx) => {
  ctx.activity('stretch')
  ctx.express('happy')
  ctx.look({ x: ctx.face.facing * 0.4, y: -0.2 })
  return 2300
}

/** Crouches, wiggles, and pounces towards `side`. */
function pounce(ctx: ActionContext, side: -1 | 1, onLand?: () => void): number {
  ctx.patch({ facing: side })
  ctx.activity('crouch')
  ctx.express('focused')
  ctx.look({ x: side * 0.9, y: 0.1 })
  ctx.later(900, () => {
    ctx.activity(null)
    ctx.express('surprised')
    if (ctx.roaming && !ctx.reducedMotion) {
      ctx.walkTo(ctx.face.x + side * ctx.random(0.5, 0.8), { gait: 'hop', pace: 2.2, minMs: 380 }, () => {
        ctx.move('boing')
        ctx.express('happy')
        onLand?.()
      })
    } else {
      ctx.move('jump')
      ctx.later(450, () => {
        ctx.express('happy')
        onLand?.()
      })
    }
  })
  return 2100
}

/**
 * Mochi: an affectionate coral jelly with the soul of a cat. It jiggles, stretches, stalks and
 * pounces on the cursor, kneads before a nap and sleeps as a loaf. Pet it and it melts into a
 * blushing puddle; bother it and it puffs up and hisses.
 */
export const mochiPersonality: Personality = {
  gaze: { followRadius: 680, attentionRadius: 240, memoryMs: 2400 },
  blink: { intervalMs: [1800, 5600], doubleChance: 0.24 },
  idle: { intervalMs: [1500, 4600], restWeight: 6 },
  sleep: { drowsyAfterMs: 26_000, sleepAfterMs: 46_000, wakeRadius: 170, asleepActivity: 'loaf' },
  temper: { pokeAnnoyance: 0.26, halfLifeMs: 3400 },
  touch: { petDistance: 200, dashSpeed: 2 },
  locomotion: { gait: 'hop', pace: 0.6 },
  basics: { glance: 18, wander: 10, stare: 6, 'double-blink': 10, wink: 8, doze: 6, distracted: 6 },
  signature: 'stretch',
  habits: {
    stretch: {
      label: 'Stretches like a cat',
      weight: 8,
      cooldownMs: [14_000, 40_000],
      initialDelayMs: [6000, 20_000],
      run: stretch
    },
    jiggle: {
      label: 'Jiggles like jelly',
      weight: 12,
      cooldownMs: 3500,
      run: (ctx) => {
        ctx.activity('jiggle')
        ctx.express('happy')
        return 1200
      }
    },
    pounce: {
      label: 'Stalks and pounces',
      weight: 7,
      cooldownMs: [10_000, 26_000],
      initialDelayMs: [8000, 20_000],
      run: (ctx) => pounce(ctx, ctx.cursorSide() || ctx.pick([-1, 1] as const))
    },
    pulse: {
      label: 'Cozy pulse',
      weight: 5,
      cooldownMs: [16_000, 50_000],
      run: (ctx) => {
        ctx.move('boing')
        ctx.activity('pulse')
        ctx.express('happy')
        ctx.look({ x: 0, y: 0.25 })
        ctx.later(420, () => ctx.wink('left', 320))
        return 1450
      }
    },
    knead: {
      label: 'Kneads before a nap',
      weight: 12,
      when: ['drowsy'],
      cooldownMs: 6000,
      run: (ctx) => {
        ctx.activity('knead')
        ctx.look({ x: 0, y: 0.5 })
        ctx.tire(2500)
        return ctx.random(2800, 4200)
      }
    }
  },
  reactions: {
    hover: (ctx) => {
      ctx.move('boing')
      ctx.express('happy')
      return 900
    },
    approach: (ctx) => {
      ctx.activity('jiggle')
      ctx.express('surprised')
      ctx.later(350, () => ctx.express('happy'))
      return 1100
    },
    pet: (ctx) => {
      ctx.activity('melt')
      ctx.express('happy')
      return 2000
    },
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo === 1) {
        ctx.move('boing')
        ctx.express('surprised')
        ctx.later(300, () => ctx.express('happy'))
        return 850
      }
      if (combo === 2) {
        ctx.activity('jiggle')
        ctx.express('surprised')
        return 1100
      }
      ctx.activity('puff')
      ctx.express('grumpy')
      return 1200
    },
    overwhelmed: (ctx) => {
      ctx.activity('hiss')
      ctx.express('grumpy')
      ctx.look(ctx.cursorGaze() ?? { x: 0, y: 0 })
      ctx.later(1100, () => {
        ctx.activity(null)
        const away = -(ctx.cursorSide() || 1) as -1 | 1
        ctx.patch({ facing: away })
        ctx.look({ x: away * 0.8, y: 0 })
        if (ctx.roaming) ctx.walkTo(away * ctx.random(0.6, 1), { gait: 'hop', pace: 1.4 })
      })
      return 2600
    },
    dash: (ctx) => pounce(ctx, ctx.input.direction ?? 1),
    greet: (ctx) => {
      ctx.move('boing')
      ctx.express('happy')
      ctx.look({ x: 0, y: 0.25 })
      ctx.later(420, () => ctx.wink('left', 320))
      return 1450
    },
    celebrate: (ctx) => {
      ctx.activity('jiggle')
      ctx.express('proud')
      ctx.later(500, () => ctx.wink('right', 320))
      return 1500
    },
    wake: stretch,
    startle: (ctx) => {
      ctx.move('jump')
      ctx.activity('puff')
      ctx.express('surprised')
      ctx.later(800, () => {
        ctx.activity(null)
        ctx.express('normal')
      })
      return 1400
    }
  },
  working: { stepMs: [450, 950], blinkChance: 0.2, doneExpression: 'happy', doneMotion: 'boing' }
}
