import type { Action, ActionContext, Personality } from '../../core/personality'

const starBurst: Action = (ctx) => {
  ctx.move('pop')
  ctx.activity('burst')
  ctx.express('proud')
  ctx.look({ x: 0, y: -0.15 })
  ctx.later(420, () => ctx.wink('left', 240))
  return 1500
}

const clap: Action = (ctx) => {
  ctx.activity('clap')
  ctx.look({ x: 0, y: 0.1 })
  ctx.later(1500, () => {
    ctx.activity(null)
    ctx.express('proud')
  })
  return 1900
}

/** Waves at whoever is around (the hand on the cursor's side). */
function wave(ctx: ActionContext, ms: number): number {
  const side = ctx.cursorSide()
  if (side !== 0) ctx.patch({ facing: side })
  ctx.activity('wave')
  ctx.look(ctx.cursorGaze() ?? { x: 0, y: 0.2 })
  ctx.later(ms, () => {
    ctx.activity(null)
    ctx.express('happy')
  })
  return ms + 300
}

/**
 * Sunny: a radiant optimist. Its rays turn all the time and spin when it's happy; it claps,
 * bounces around and bursts into stars. Each poke in a row adds a star to its combo. Ignore it and
 * it tries to get your attention, then sulks… and the sun sets behind the horizon. It wakes with
 * a sunrise.
 */
export const sunnyPersonality: Personality = {
  gaze: { followRadius: 760, attentionRadius: 300, memoryMs: 2800 },
  blink: { intervalMs: [1600, 4800], doubleChance: 0.2 },
  idle: { intervalMs: [1200, 4000], restWeight: 3 },
  sleep: { drowsyAfterMs: 30_000, sleepAfterMs: 62_000, wakeRadius: 320 },
  temper: { pokeAnnoyance: 0.14, halfLifeMs: 2500 },
  touch: { petDistance: 260, dashSpeed: 2 },
  locomotion: { gait: 'hop', pace: 0.9 },
  basics: { glance: 20, wander: 0, stare: 6, 'double-blink': 10, wink: 14, doze: 1, distracted: 5 },
  signature: 'burst',
  habits: {
    burst: {
      label: 'Golden star burst',
      weight: 10,
      cooldownMs: [15_000, 50_000],
      initialDelayMs: [7000, 22_000],
      run: starBurst
    },
    shine: {
      label: 'Spins its rays',
      weight: 10,
      cooldownMs: [8000, 22_000],
      run: (ctx) => {
        ctx.activity('shine')
        ctx.express('happy')
        return 1800
      }
    },
    clap: {
      label: 'Claps',
      weight: 7,
      cooldownMs: [12_000, 30_000],
      run: clap
    },
    bounce: {
      label: 'Bounces around',
      weight: 10,
      cooldownMs: 4500,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'hop', pace: 0.9 })
        ctx.express('happy')
        ctx.look({ x: ctx.face.facing * 0.6, y: -0.2 }, false)
        return ms + 250
      }
    },
    wave: {
      label: 'Waves',
      weight: 4,
      cooldownMs: [14_000, 36_000],
      run: (ctx) => wave(ctx, 1800)
    },
    'seek-attention': {
      label: 'Seeks attention',
      weight: 14,
      when: ['drowsy'],
      cooldownMs: [6000, 12_000],
      run: (ctx) => {
        const side = ctx.cursorSide()
        if (ctx.roaming && side !== 0) ctx.walkTo(side * 0.7, { gait: 'hop', pace: 1.2 })
        ctx.move('jump')
        ctx.express('happy')
        wave(ctx, 1600)
        ctx.later(2000, () => {
          ctx.activity('sulk')
          ctx.express('sleepy')
          ctx.look({ x: 0, y: 0.8 })
        })
        return 3600
      }
    },
    sulk: {
      label: 'Sulks',
      weight: 6,
      when: ['drowsy'],
      cooldownMs: [8000, 16_000],
      run: (ctx) => {
        ctx.activity('sulk')
        ctx.look({ x: ctx.pick([-0.6, 0.6]), y: 0.8 })
        return 2400
      }
    },
    twinkle: {
      label: 'Evening star',
      weight: 8,
      when: ['asleep'],
      minStateMs: 5000,
      cooldownMs: [10_000, 24_000],
      run: (ctx) => {
        ctx.activity('twinkle')
        return 3600
      }
    }
  },
  reactions: {
    hover: (ctx) => {
      ctx.activity('shine')
      ctx.express('happy')
      return 1500
    },
    approach: (ctx) => {
      ctx.move('jump')
      ctx.express('happy')
      return wave(ctx, 1200)
    },
    poke: (ctx) => {
      const combo = Math.min(5, ctx.input.combo ?? 1)
      ctx.activity(`combo-${combo}`)
      ctx.move('boing')
      ctx.express(combo >= 3 ? 'proud' : 'happy')
      if (combo === 5) {
        ctx.later(500, () => ctx.activity('burst'))
        return 1900
      }
      return 1300
    },
    overwhelmed: (ctx) => {
      ctx.activity('overheat')
      ctx.express('nervous')
      ctx.later(1600, () => {
        // Always looks on the bright side.
        ctx.activity(null)
        ctx.express('happy')
        ctx.move('nod')
      })
      return 2300
    },
    pet: (ctx) => {
      ctx.activity('glow')
      ctx.express('happy')
      return 1700
    },
    dash: (ctx) => {
      ctx.activity('shine')
      ctx.express('surprised')
      ctx.look({ x: ctx.input.direction ?? 1, y: 0 })
      ctx.later(700, () => ctx.express('happy'))
      return 1600
    },
    greet: (ctx) => {
      ctx.move('jump')
      ctx.express('proud')
      ctx.look({ x: 0, y: 0.2 })
      return wave(ctx, 1200)
    },
    alert: (ctx) => {
      ctx.activity('shine')
      ctx.move('jump')
      ctx.express('surprised')
      ctx.later(800, () => ctx.express('focused'))
      return 1600
    },
    think: (ctx) => {
      ctx.express('focused')
      ctx.look({ x: -0.6, y: -0.7 })
      ctx.later(900, () => ctx.look({ x: 0.6, y: -0.7 }))
      ctx.later(1600, () => ctx.express('happy'))
      return 2000
    },
    celebrate: (ctx) => {
      clap(ctx)
      ctx.later(1500, () => ctx.play('burst'))
      return 3200
    },
    wake: (ctx) => {
      ctx.activity('sunrise')
      ctx.express('sleepy')
      ctx.later(1100, () => ctx.express('happy'))
      ctx.later(1600, () => {
        ctx.activity('shine')
        ctx.move('jump')
      })
      return 3000
    },
    startle: (ctx) => {
      ctx.activity('shine')
      ctx.move('jump')
      ctx.express('surprised')
      ctx.later(800, () => ctx.express('happy'))
      return 1500
    }
  },
  working: {
    gazes: [
      { x: -0.65, y: -0.65 },
      { x: 0.65, y: -0.65 },
      { x: 0, y: -0.85 },
      { x: 0.45, y: 0.15 }
    ],
    stepMs: [380, 780],
    blinkChance: 0.2,
    doneExpression: 'proud',
    doneMotion: 'jump'
  }
}
