import type { Action, ActionContext, Personality } from '../../core/personality'

/** Flickers out, and back in somewhere else when it has room to roam (or in the same spot). */
function teleport(ctx: ActionContext, target: number, onArrive?: () => void): number {
  ctx.activity('warp')
  ctx.later(640, () => {
    if (ctx.roaming && !ctx.reducedMotion) ctx.walkTo(target, { pace: 40, minMs: 40 })
    ctx.activity('arrive')
  })
  ctx.later(1320, () => {
    ctx.activity(null)
    onArrive?.()
  })
  return 1700
}

/** Its crystal is on the far side of the staff hand. */
const lookAtCrystal = (ctx: ActionContext) => ctx.look({ x: -0.7 * ctx.face.facing, y: -0.9 })

const spell: Action = (ctx) => {
  ctx.activity('spell')
  ctx.express('focused')
  lookAtCrystal(ctx)
  ctx.later(420, () => {
    ctx.move('pop')
    ctx.express('proud')
  })
  ctx.later(1750, () => ctx.activity(null))
  return 2200
}

const ponder: Action = (ctx) => {
  ctx.activity('ponder')
  ctx.express('focused')
  ctx.look({ x: -0.6, y: -0.8 })
  ctx.later(1100, () => ctx.look({ x: 0.6, y: -0.7 }))
  ctx.later(2200, () => ctx.look({ x: 0, y: 0 }))
  return 2700
}

const levelUp: Action = (ctx) => {
  ctx.activity('levelup')
  ctx.move('jump')
  ctx.express('proud')
  return 2000
}

/**
 * Rune: a wise, theatrical and slightly vain 16-bit mage. It casts spells from the AI crystal on
 * its staff, reads its grimoire, levitates in meditation and levels up. Poke it and it raises a
 * shield; overdo it and the spell backfires, and then it teleports away. Sleepy, it lights a
 * candle; asleep, it sits in its robe next to it.
 */
export const runePersonality: Personality = {
  gaze: { followRadius: 720, attentionRadius: 230, memoryMs: 2800 },
  blink: { intervalMs: [2800, 7000], doubleChance: 0.08 },
  idle: { intervalMs: [1800, 5200], restWeight: 9 },
  sleep: {
    drowsyAfterMs: 38_000,
    sleepAfterMs: 66_000,
    wakeRadius: 240,
    drowsyActivity: 'candle',
    asleepActivity: 'slumber'
  },
  temper: { pokeAnnoyance: 0.22, halfLifeMs: 3200 },
  touch: { petDistance: 260, dashSpeed: 2.4 },
  locomotion: { gait: 'walk', pace: 0.42 },
  basics: { glance: 14, wander: 10, stare: 12, 'double-blink': 3, wink: 2, doze: 3, distracted: 4 },
  signature: 'spell',
  habits: {
    spell: {
      label: 'Casts a spell',
      weight: 11,
      cooldownMs: [14_000, 36_000],
      initialDelayMs: [5000, 15_000],
      run: spell
    },
    grimoire: {
      label: 'Reads its grimoire',
      weight: 9,
      cooldownMs: [16_000, 40_000],
      quietOnly: true,
      run: (ctx) => {
        ctx.activity('grimoire')
        ctx.express('focused')
        ctx.look({ x: 0, y: 1 })
        const ms = ctx.random(3400, 5400)
        // Sometimes it finds what it was looking for.
        if (ctx.chance(0.45)) {
          ctx.later(ms - 900, () => {
            ctx.activity('alert')
            ctx.express('surprised')
            ctx.look({ x: 0, y: -0.3 })
          })
        }
        return ms
      }
    },
    levitate: {
      label: 'Levitates in meditation',
      weight: 7,
      cooldownMs: [18_000, 44_000],
      run: (ctx) => {
        ctx.activity('levitate')
        ctx.express('normal')
        return 3100
      }
    },
    ponder: {
      label: 'Ponders',
      weight: 6,
      cooldownMs: [14_000, 34_000],
      run: ponder
    },
    stroll: {
      label: 'Strolls with its staff',
      weight: 8,
      cooldownMs: 6000,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'walk', pace: 0.42 })
        ctx.look({ x: ctx.face.facing * 0.7, y: 0.1 }, false)
        return ms + 300
      }
    },
    blink: {
      label: 'Teleports',
      weight: 3,
      cooldownMs: [24_000, 60_000],
      run: (ctx) => {
        const side = ctx.face.x > 0 ? -1 : 1
        return teleport(ctx, side * ctx.random(0.5, 1), () => ctx.express('proud')) + 400
      }
    },
    'level-up': {
      label: 'Levels up',
      weight: 2,
      cooldownMs: [60_000, 120_000],
      initialDelayMs: 30_000,
      run: levelUp
    },
    dream: {
      label: 'Dreams of magic',
      weight: 6,
      when: ['asleep'],
      minStateMs: 8000,
      cooldownMs: [16_000, 30_000],
      run: (ctx) => {
        ctx.activity('sparkle')
        return 2200
      }
    }
  },
  reactions: {
    hover: (ctx) => {
      ctx.move('nod')
      ctx.express('happy')
      return 900
    },
    approach: (ctx) => {
      ctx.express('surprised')
      ctx.later(450, () => ctx.express('happy'))
      return 900
    },
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo >= 3) {
        // The shield spell backfires.
        ctx.activity('smoke')
        ctx.express('nervous')
        ctx.move('shake')
        return 1500
      }
      ctx.activity('shield')
      ctx.express(combo === 2 ? 'grumpy' : 'focused')
      return 1000
    },
    overwhelmed: (ctx) => {
      ctx.express('grumpy')
      const away = ctx.cursorSide() === 1 ? -1 : 1
      return teleport(ctx, away * ctx.random(0.6, 1), () => ctx.express('grumpy')) + 900
    },
    pet: (ctx) => {
      ctx.activity('sparkle')
      ctx.express('happy')
      return 1900
    },
    dash: (ctx) => {
      const direction = ctx.input.direction ?? 1
      ctx.patch({ facing: direction })
      ctx.activity('gust')
      ctx.express('focused')
      ctx.look({ x: -direction, y: 0 })
      return 1500
    },
    greet: (ctx) => {
      ctx.activity('bow')
      ctx.move('nod')
      ctx.later(500, () => ctx.wink('right', 300))
      return 1300
    },
    alert: (ctx) => {
      ctx.activity('alert')
      ctx.move('jump')
      ctx.express('surprised')
      return 1500
    },
    think: ponder,
    celebrate: levelUp,
    wake: (ctx) => {
      ctx.blink(true)
      ctx.express('normal')
      ctx.look({ x: 0, y: 0.2 })
      return 900
    },
    startle: (ctx) => {
      ctx.activity('shield')
      ctx.move('jump')
      ctx.express('surprised')
      return 1200
    }
  },
  working: {
    expression: 'focused',
    gazes: [
      { x: -0.7, y: -0.9 },
      { x: 0, y: -0.4 },
      { x: 0.6, y: -0.6 },
      { x: 0, y: 0.3 }
    ],
    stepMs: [700, 1400],
    blinkChance: 0.08,
    doneExpression: 'proud',
    doneMotion: 'pop'
  }
}
