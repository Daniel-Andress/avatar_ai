import type { Action, ActionContext, Personality } from '../../core/personality'

/** Plays sprite frames one after another: [activity, ms]. Returns the total time. */
function frames(ctx: ActionContext, steps: readonly (readonly [string | null, number])[]): number {
  let at = 0
  for (const [activity, ms] of steps) {
    ctx.later(at, () => ctx.activity(activity))
    at += ms
  }
  return at
}

const split: Action = (ctx) => {
  ctx.activity('split')
  ctx.move('boing')
  ctx.look({ x: 0, y: 0.4 })
  ctx.later(2300, () => {
    ctx.activity(null)
    ctx.express('proud')
  })
  return 2700
}

const bounce: Action = (ctx) => {
  ctx.move('jump')
  ctx.express('happy')
  return frames(ctx, [
    ['squish', 120],
    ['stretch', 300],
    ['squish', 160],
    [null, 300]
  ])
}

/** Sinks into the floor and pops up somewhere else (or in the same spot without room to roam). */
const dig: Action = (ctx) => {
  ctx.activity('dig')
  ctx.express('focused')
  ctx.later(900, () => {
    if (ctx.roaming && !ctx.reducedMotion) {
      const side = ctx.face.x > 0 ? -1 : 1
      ctx.walkTo(side * ctx.random(0.4, 1), { pace: 40, minMs: 40 })
    }
    ctx.activity('rise')
    ctx.express('happy')
  })
  ctx.later(1800, () => ctx.activity('squish'))
  ctx.later(1950, () => ctx.activity(null))
  return 2200
}

/**
 * Byte: a mischievous, curious and greedy little blob of pixels. It splits into copies, munches
 * stray pixels, bounces, digs into the floor and pops up somewhere else. Poke it and it squishes
 * and giggles; keep going and its picture tears like a bad signal; overdo it and it falls apart,
 * then snaps back together. It melts when sleepy and sleeps as a puddle with a blinking cursor.
 */
export const bytePersonality: Personality = {
  gaze: { followRadius: 820, attentionRadius: 260, memoryMs: 2200 },
  blink: { intervalMs: [1800, 5200], doubleChance: 0.18 },
  idle: { intervalMs: [1000, 3400], restWeight: 6 },
  sleep: {
    drowsyAfterMs: 30_000,
    sleepAfterMs: 54_000,
    wakeRadius: 260,
    drowsyActivity: 'melt',
    asleepActivity: 'puddle'
  },
  temper: { pokeAnnoyance: 0.18, halfLifeMs: 2600 },
  touch: { petDistance: 220, dashSpeed: 2.2 },
  locomotion: { gait: 'hop', pace: 0.75 },
  basics: { glance: 16, wander: 12, stare: 4, 'double-blink': 6, wink: 5, doze: 2, distracted: 3 },
  signature: 'split',
  habits: {
    split: {
      label: 'Splits into copies',
      weight: 8,
      cooldownMs: [16_000, 40_000],
      initialDelayMs: [5000, 14_000],
      run: split
    },
    munch: {
      label: 'Munches stray pixels',
      weight: 8,
      cooldownMs: [14_000, 34_000],
      run: (ctx) => {
        ctx.activity('munch')
        ctx.look({ x: -1, y: -1 })
        ctx.later(700, () => ctx.look({ x: 1, y: -1 }))
        ctx.later(1400, () => ctx.look({ x: -1, y: 0.3 }))
        ctx.later(2300, () => {
          ctx.activity('squish')
          ctx.express('happy')
        })
        ctx.later(2550, () => ctx.activity(null))
        return 2800
      }
    },
    hop: {
      label: 'Hops around',
      weight: 11,
      cooldownMs: 4000,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'hop', pace: 0.75 })
        ctx.express('happy')
        ctx.look({ x: ctx.face.facing * 0.8, y: 0 }, false)
        return ms + 200
      }
    },
    bounce: {
      label: 'Bounces',
      weight: 7,
      cooldownMs: [8000, 20_000],
      run: bounce
    },
    dig: {
      label: 'Digs into the floor',
      weight: 5,
      cooldownMs: [20_000, 50_000],
      run: dig
    },
    curious: {
      label: 'Gets curious',
      weight: 6,
      cooldownMs: [10_000, 26_000],
      quietOnly: true,
      run: (ctx) => {
        ctx.activity('curious')
        ctx.look({ x: ctx.random(-1, 1), y: ctx.random(-0.6, 0.6) })
        ctx.later(900, () => ctx.look({ x: ctx.random(-1, 1), y: ctx.random(-0.6, 0.6) }))
        return 1900
      }
    },
    tear: {
      label: 'Glitches',
      weight: 3,
      cooldownMs: [24_000, 60_000],
      run: (ctx) => {
        ctx.activity('tear')
        return 1600
      }
    },
    twitch: {
      label: 'Twitches in its sleep',
      weight: 5,
      when: ['asleep'],
      minStateMs: 6000,
      cooldownMs: [12_000, 26_000],
      run: (ctx) => {
        ctx.move('shake')
        return 900
      }
    }
  },
  reactions: {
    hover: (ctx) => {
      ctx.activity('curious')
      ctx.later(700, () => {
        ctx.activity(null)
        ctx.express('happy')
      })
      return 1200
    },
    approach: (ctx) => {
      ctx.activity('stretch')
      ctx.express('surprised')
      return 900
    },
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo >= 3) {
        ctx.activity('tear')
        ctx.express('grumpy')
        return 1500
      }
      if (combo === 2) {
        ctx.activity('giggle')
        ctx.move('shake')
        return 1000
      }
      ctx.express('surprised')
      return frames(ctx, [
        ['squish', 220],
        ['stretch', 160],
        ['giggle', 500]
      ])
    },
    overwhelmed: (ctx) => {
      ctx.activity('scatter')
      ctx.express('grumpy')
      ctx.later(1800, () => ctx.activity(null))
      return 2400
    },
    pet: (ctx) => {
      ctx.activity('purr')
      ctx.move('wobble')
      return 1700
    },
    dash: (ctx) => {
      ctx.patch({ facing: ctx.input.direction ?? 1 })
      ctx.activity('blown')
      return 1100
    },
    greet: (ctx) => {
      ctx.move('jump')
      ctx.express('happy')
      return frames(ctx, [
        ['stretch', 400],
        [null, 600]
      ])
    },
    alert: (ctx) => {
      ctx.activity('alert')
      ctx.move('jump')
      ctx.express('surprised')
      return 1300
    },
    think: (ctx) => {
      ctx.activity('think')
      ctx.express('focused')
      ctx.look({ x: 0.6, y: -0.8 })
      return 2000
    },
    celebrate: split,
    wake: (ctx) =>
      frames(ctx, [
        ['puddle', 300],
        ['squish', 250],
        ['stretch', 250],
        [null, 200]
      ]),
    startle: (ctx) => {
      ctx.activity('stretch')
      ctx.move('jump')
      ctx.express('surprised')
      return 1000
    }
  },
  working: {
    expression: 'normal',
    stepMs: [600, 1200],
    blinkChance: 0.05,
    doneExpression: 'happy',
    doneMotion: 'jump'
  }
}
