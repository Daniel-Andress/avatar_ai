import type { Action, ActionContext, Personality } from '../../core/personality'

const blossomShower: Action = (ctx) => {
  ctx.move('pop')
  ctx.activity('blossom')
  ctx.express('proud')
  ctx.look({ x: 0, y: -0.15 })
  ctx.later(520, () => ctx.wink('left', 260))
  return 1750
}

/** Turns away from the cursor, blushing, and peeks back with a little smile. */
function shy(ctx: ActionContext, ms: number): number {
  const side = ctx.cursorSide() || 1
  ctx.patch({ facing: side > 0 ? -1 : 1 })
  ctx.activity('shy')
  ctx.look({ x: -side * 0.8, y: 0.6 })
  ctx.later(ms * 0.6, () => ctx.look({ x: side * 0.6, y: 0.2 }))
  ctx.later(ms, () => {
    ctx.activity(null)
    ctx.express('happy')
  })
  return ms + 500
}

const giggle: Action = (ctx) => {
  ctx.activity('giggle')
  ctx.later(1100, () => {
    ctx.activity(null)
    ctx.express('happy')
  })
  return 1500
}

/**
 * Blossom: sweet, shy and romantic. It hums little tunes, makes the flower on its bun bloom,
 * daydreams, and skips around. It gets shy when the cursor comes close, giggles when poked
 * (it's ticklish), pours out hearts when petted and pouts if you overdo it. Asleep, its flower closes.
 */
export const blossomPersonality: Personality = {
  gaze: { followRadius: 680, attentionRadius: 200, memoryMs: 2600 },
  blink: { intervalMs: [1900, 5600], doubleChance: 0.22 },
  idle: { intervalMs: [1400, 4600], restWeight: 4 },
  sleep: { drowsyAfterMs: 42_000, sleepAfterMs: 75_000, wakeRadius: 240 },
  temper: { pokeAnnoyance: 0.18, halfLifeMs: 3500 },
  touch: { petDistance: 280, dashSpeed: 2.2 },
  locomotion: { gait: 'hop', pace: 0.7 },
  basics: { glance: 18, wander: 0, stare: 8, 'double-blink': 10, wink: 14, doze: 5, distracted: 5 },
  signature: 'blossom',
  habits: {
    blossom: {
      label: 'Cherry blossom shower',
      weight: 10,
      cooldownMs: [18_000, 60_000],
      initialDelayMs: [9000, 30_000],
      run: blossomShower
    },
    hum: {
      label: 'Hums a tune',
      weight: 9,
      cooldownMs: [12_000, 30_000],
      run: (ctx) => {
        ctx.activity('hum')
        ctx.look({ x: 0, y: -0.3 })
        return 2600
      }
    },
    bloom: {
      label: 'Makes its flower bloom',
      weight: 8,
      cooldownMs: [14_000, 36_000],
      run: (ctx) => {
        ctx.activity('bloom')
        ctx.look({ x: 0.8, y: -0.9 })
        ctx.later(1600, () => {
          ctx.activity(null)
          ctx.express('proud')
          ctx.wink('right', 280)
        })
        return 2300
      }
    },
    daydream: {
      label: 'Daydreams',
      weight: 7,
      cooldownMs: [16_000, 40_000],
      run: (ctx) => {
        ctx.activity('daydream')
        ctx.look({ x: 0.5, y: -0.8 })
        ctx.later(2600, () => {
          ctx.activity(null)
          ctx.express('happy')
        })
        return 3200
      }
    },
    skip: {
      label: 'Skips around',
      weight: 9,
      cooldownMs: 5000,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'hop', pace: 0.7 })
        ctx.express('happy')
        ctx.look({ x: ctx.face.facing * 0.7, y: -0.1 }, false)
        return ms + 300
      }
    },
    giggle: {
      label: 'Giggles to itself',
      weight: 3,
      cooldownMs: [20_000, 50_000],
      run: giggle
    },
    'sweet-dream': {
      label: 'Sweet dreams',
      weight: 8,
      when: ['asleep'],
      minStateMs: 6000,
      cooldownMs: [10_000, 24_000],
      run: (ctx) => {
        ctx.activity('daydream')
        return 2800
      }
    }
  },
  reactions: {
    hover: (ctx) => shy(ctx, 1200),
    approach: (ctx) => shy(ctx, 1600),
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo <= 2) return giggle(ctx)
      ctx.activity('pout')
      ctx.express('grumpy')
      return 1500
    },
    overwhelmed: (ctx) => {
      const side = ctx.cursorSide() || 1
      ctx.patch({ facing: side > 0 ? -1 : 1 })
      ctx.activity('pout')
      ctx.express('grumpy')
      ctx.look({ x: -side, y: 0 })
      if (ctx.roaming) ctx.later(700, () => ctx.walkTo(ctx.face.x - side * 0.6, { gait: 'hop', pace: 1 }))
      return 2400
    },
    pet: (ctx) => {
      ctx.activity('hearts')
      ctx.later(1500, () => {
        ctx.activity(null)
        ctx.express('happy')
      })
      return 2000
    },
    dash: (ctx) => {
      ctx.activity('blossom')
      ctx.express('surprised')
      ctx.look({ x: ctx.input.direction ?? 1, y: 0 })
      ctx.later(800, () => ctx.express('happy'))
      return 1750
    },
    greet: (ctx) => {
      ctx.activity('shy')
      ctx.look({ x: 0.4, y: 0.5 })
      ctx.later(600, () => {
        ctx.activity(null)
        ctx.move('boing')
        ctx.express('happy')
        ctx.look({ x: 0, y: 0.2 })
      })
      ctx.later(950, () => ctx.wink('right', 280))
      return 1600
    },
    think: (ctx) => {
      ctx.activity('daydream')
      ctx.look({ x: -0.5, y: -0.7 })
      return 1900
    },
    celebrate: (ctx) => {
      ctx.activity('dance')
      ctx.later(1600, () => ctx.play('blossom'))
      return 3400
    },
    wake: (ctx) => {
      ctx.activity('bloom')
      ctx.express('sleepy')
      ctx.later(900, () => ctx.express('happy'))
      return 1600
    },
    startle: (ctx) => {
      ctx.move('jump')
      ctx.express('surprised')
      ctx.later(700, () => shy(ctx, 900))
      return 2100
    }
  },
  working: {
    gazes: [
      { x: -0.55, y: -0.7 },
      { x: 0.55, y: -0.7 },
      { x: 0, y: -0.8 },
      { x: -0.4, y: -0.45 }
    ],
    stepMs: [450, 900],
    blinkChance: 0.22,
    doneExpression: 'proud',
    doneMotion: 'pop'
  }
}
