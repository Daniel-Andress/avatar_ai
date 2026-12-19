import type { Action, Personality } from '../../core/personality'

const swingMoon: Action = (ctx) => {
  ctx.move('pop')
  ctx.activity('orbit')
  ctx.express('proud')
  ctx.look({ x: 0, y: -0.25 })
  return 1700
}

const spinTop: Action = (ctx) => {
  ctx.activity('spin')
  ctx.express('surprised')
  ctx.later(900, () => ctx.express('happy'))
  return 2500
}

/**
 * Orbita: a contemplative little planet. It drifts slowly, gazes at the stars, spins like a top
 * when it gets excited, and its moon is drawn to whatever it looks at — including your cursor.
 */
export const orbitaPersonality: Personality = {
  gaze: { followRadius: 760, attentionRadius: 240, memoryMs: 2800 },
  blink: { intervalMs: [2100, 6200], doubleChance: 0.12 },
  idle: { intervalMs: [1800, 5200], restWeight: 8 },
  sleep: { drowsyAfterMs: 32_000, sleepAfterMs: 58_000, wakeRadius: 200 },
  temper: { pokeAnnoyance: 0.18, halfLifeMs: 3400 },
  touch: { petDistance: 240, dashSpeed: 2.2 },
  locomotion: { gait: 'drift', pace: 0.3 },
  basics: { glance: 16, wander: 0, stare: 12, 'double-blink': 6, wink: 6, doze: 4, distracted: 6 },
  signature: 'orbit',
  habits: {
    orbit: {
      label: 'Moon swings by',
      weight: 9,
      cooldownMs: [14_000, 40_000],
      initialDelayMs: [6000, 20_000],
      run: swingMoon
    },
    stargaze: {
      label: 'Gazes at the stars',
      weight: 9,
      cooldownMs: [12_000, 30_000],
      initialDelayMs: [8000, 22_000],
      run: (ctx) => {
        ctx.activity('stargaze')
        ctx.express('happy')
        ctx.look({ x: ctx.random(-0.5, 0.5), y: -0.95 })
        // Follows the shooting star across the sky.
        ctx.later(1400, () => ctx.look({ x: -0.6, y: -0.8 }))
        ctx.later(2300, () => ctx.look({ x: 0.2, y: -0.95 }))
        return 3600
      }
    },
    spin: {
      label: 'Spins like a top',
      weight: 5,
      cooldownMs: [16_000, 40_000],
      run: spinTop
    },
    drift: {
      label: 'Drifts through space',
      weight: 10,
      cooldownMs: 4000,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'drift', pace: 0.3 })
        ctx.look({ x: ctx.face.facing * 0.6, y: -0.2 }, false)
        return ms + 400
      }
    },
    'dream-orbit': {
      label: 'Dreams of space',
      weight: 8,
      when: ['asleep'],
      minStateMs: 8000,
      cooldownMs: [10_000, 24_000],
      run: (ctx) => {
        ctx.activity('orbit')
        return 1700
      }
    }
  },
  reactions: {
    hover: (ctx) => {
      ctx.move('float')
      ctx.express('happy')
      return 1100
    },
    approach: (ctx) => {
      ctx.express('surprised')
      ctx.later(400, () => ctx.express('happy'))
      return 1000
    },
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo >= 3) return spinTop(ctx) as number
      ctx.move(combo === 1 ? 'boing' : 'wobble')
      ctx.express('surprised')
      ctx.later(350, () => ctx.express('happy'))
      return 900
    },
    overwhelmed: (ctx) => {
      // Hides its moon behind itself and drifts away, sulking.
      ctx.activity('hide')
      ctx.express('grumpy')
      const away = -(ctx.cursorSide() || 1)
      ctx.look({ x: away * 0.7, y: 0.1 })
      if (ctx.roaming) ctx.walkTo(away * ctx.random(0.6, 1), { gait: 'drift', pace: 0.6 })
      return 2800
    },
    pet: (ctx) => {
      ctx.activity('twirl')
      ctx.express('happy')
      return 1600
    },
    dash: (ctx) => {
      const direction = ctx.input.direction ?? 1
      ctx.look({ x: direction, y: 0 })
      if (ctx.roaming) ctx.walkTo(ctx.face.x + direction * 0.5, { gait: 'drift', pace: 1.2 })
      return spinTop(ctx) as number
    },
    greet: (ctx) => {
      ctx.move('float')
      ctx.express('happy')
      ctx.look({ x: 0, y: 0.2 })
      ctx.later(450, () => ctx.wink('right', 320))
      return 1300
    },
    celebrate: swingMoon,
    wake: (ctx) => {
      ctx.blink(true)
      ctx.move('float')
      return 1000
    },
    startle: (ctx) => {
      ctx.move('jump')
      ctx.express('surprised')
      ctx.later(500, () => ctx.activity('spin'))
      return 2400
    }
  },
  working: { stepMs: [480, 960], blinkChance: 0.14, doneExpression: 'proud', doneMotion: 'pop' }
}
