import type { Action, ActionContext, Personality } from '../../core/personality'

const auditFiles: Action = (ctx) => {
  ctx.move('shake')
  ctx.activity('files')
  ctx.express('surprised')
  ctx.look({ x: -0.7, y: 0 })
  ctx.later(480, () => {
    ctx.express('focused')
    ctx.look({ x: 0.7, y: 0 })
  })
  ctx.later(1020, () => {
    ctx.express('grumpy')
    ctx.look({ x: 0, y: 0 })
  })
  return 1650
}

function glare(ctx: ActionContext, ms: number): number {
  ctx.activity('glare')
  ctx.look(ctx.cursorGaze() ?? { x: 0, y: 0.1 })
  ctx.later(ms, () => ctx.activity(null))
  return ms + 300
}

const steam: Action = (ctx) => {
  ctx.activity('steam')
  ctx.express('grumpy')
  ctx.look(ctx.cursorGaze() ?? { x: 0, y: 0.1 })
  ctx.later(1500, () => ctx.activity(null))
  return 1900
}

const sigh: Action = (ctx) => {
  ctx.activity('sigh')
  ctx.look({ x: 0, y: 0.4 })
  ctx.later(1500, () => ctx.express('grumpy'))
  return 1800
}

/** Wakes with a start at its desk: papers fly, it straightens up and pretends nothing happened. */
const jolt: Action = (ctx) => {
  ctx.activity('jolt')
  ctx.express('surprised')
  ctx.look({ x: -0.8, y: 0 })
  ctx.later(350, () => ctx.look({ x: 0.8, y: 0 }))
  ctx.later(700, () => {
    ctx.activity('files')
    ctx.express('focused')
    ctx.look({ x: 0, y: 0 })
  })
  ctx.later(1900, () => ctx.express('grumpy'))
  return 2300
}

/**
 * Buro: overworked and grumpy, but responsible. It checks its watch and sighs, drinks coffee to
 * stay awake, stamps paperwork and fixes its crooked tie. Bother it and it glares (its screen goes
 * red), keep at it and it fumes. Pet it and it's secretly flattered. It falls asleep at its desk
 * and wakes with a jolt.
 */
export const buroPersonality: Personality = {
  defaultExpression: 'grumpy',
  gaze: { followRadius: 420, attentionRadius: 160, memoryMs: 1600 },
  blink: { intervalMs: [2800, 7600], doubleChance: 0.06 },
  idle: { intervalMs: [2000, 6000], restWeight: 8 },
  sleep: { drowsyAfterMs: 26_000, sleepAfterMs: 52_000, wakeRadius: 180 },
  temper: { pokeAnnoyance: 0.3, halfLifeMs: 6000 },
  touch: { petDistance: 220, dashSpeed: 2.6 },
  locomotion: { gait: 'walk', pace: 0.35 },
  basics: { glance: 10, wander: 0, stare: 22, 'double-blink': 3, wink: 1, doze: 8, distracted: 6 },
  signature: 'files',
  habits: {
    files: {
      label: 'Audits files',
      weight: 10,
      cooldownMs: [22_000, 70_000],
      initialDelayMs: [12_000, 34_000],
      run: auditFiles
    },
    watch: {
      label: 'Checks the time',
      weight: 9,
      cooldownMs: [12_000, 30_000],
      run: (ctx) => {
        ctx.activity('watch')
        ctx.express('focused')
        ctx.look({ x: -1, y: 0.5 })
        ctx.later(2400, () => {
          ctx.activity('sigh')
          ctx.look({ x: 0, y: 0.4 })
        })
        ctx.later(3900, () => ctx.express('grumpy'))
        return 4200
      }
    },
    sigh: {
      label: 'Sighs',
      weight: 8,
      cooldownMs: [8000, 24_000],
      run: sigh
    },
    coffee: {
      label: 'Coffee break',
      weight: 7,
      when: ['awake', 'drowsy'],
      cooldownMs: [16_000, 40_000],
      run: (ctx) => {
        ctx.activity('coffee')
        ctx.look({ x: 0.8, y: 0.4 })
        ctx.later(900, () => ctx.express('happy'))
        ctx.later(2000, () => {
          ctx.express('grumpy')
          // Coffee usually works… not always.
          if (ctx.mood.vigilance === 'drowsy' && ctx.chance(0.6)) ctx.wake()
        })
        return 2800
      }
    },
    stamp: {
      label: 'Stamps paperwork',
      weight: 7,
      cooldownMs: [14_000, 36_000],
      run: (ctx) => {
        ctx.activity('stamp')
        ctx.express('focused')
        ctx.look({ x: 0.9, y: 0.7 })
        ctx.later(2000, () => {
          ctx.express('proud')
          ctx.look({ x: 0, y: 0 })
        })
        return 2700
      }
    },
    tie: {
      label: 'Fixes its tie',
      weight: 5,
      cooldownMs: [16_000, 40_000],
      run: (ctx) => {
        ctx.activity('tie')
        ctx.look({ x: 0, y: 1 })
        ctx.later(1400, () => ctx.express('grumpy'))
        return 1700
      }
    },
    trudge: {
      label: 'Trudges somewhere',
      weight: 4,
      cooldownMs: 9000,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'walk', pace: 0.35 })
        ctx.look({ x: ctx.face.facing * 0.6, y: 0.3 }, false)
        return ms + 400
      }
    },
    snore: {
      label: 'Snores at its desk',
      weight: 8,
      when: ['asleep'],
      minStateMs: 5000,
      cooldownMs: [8000, 18_000],
      run: (ctx) => {
        ctx.activity('snore')
        return 4400
      }
    }
  },
  reactions: {
    hover: (ctx) => (ctx.mood.annoyance > 0.5 ? steam(ctx) : glare(ctx, 1100)),
    approach: (ctx) => glare(ctx, 900),
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo === 1) return glare(ctx, 1000)
      if (combo === 2) {
        ctx.move('shake')
        return glare(ctx, 1200)
      }
      return steam(ctx)
    },
    overwhelmed: (ctx) => {
      steam(ctx)
      ctx.later(1800, () => ctx.play('files'))
      return 3700
    },
    pet: (ctx) => {
      ctx.activity('flattered')
      ctx.express('happy')
      ctx.look({ x: 0.4, y: 0.5 })
      ctx.later(1300, () => {
        ctx.activity(null)
        ctx.express('grumpy')
        ctx.look({ x: 0, y: 0 })
      })
      return 1800
    },
    dash: (ctx) => {
      ctx.activity('files')
      ctx.express('surprised')
      ctx.look({ x: ctx.input.direction ?? 1, y: 0 })
      ctx.later(1000, () => glare(ctx, 800))
      return 2100
    },
    greet: (ctx) => {
      ctx.move('nod')
      ctx.express('normal')
      ctx.look({ x: 0, y: 0.2 })
      ctx.later(450, () => ctx.express('happy'))
      return 1100
    },
    alert: auditFiles,
    think: (ctx) => {
      ctx.activity('watch')
      ctx.express('focused')
      ctx.look({ x: -1, y: 0.5 })
      return 2400
    },
    celebrate: (ctx) => {
      ctx.activity('stamp')
      ctx.express('proud')
      ctx.look({ x: 0.9, y: 0.7 })
      ctx.later(2000, () => ctx.move('nod'))
      return 2600
    },
    wake: jolt,
    startle: jolt
  },
  working: {
    gazes: [
      { x: -0.75, y: 0.1 },
      { x: 0.75, y: 0.1 },
      { x: 0, y: 0.35 }
    ],
    stepMs: [550, 1050],
    blinkChance: 0.09,
    doneExpression: 'proud',
    doneMotion: 'nod'
  }
}
