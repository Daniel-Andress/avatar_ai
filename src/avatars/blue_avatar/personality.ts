import type { Action, ActionContext, Personality } from '../../core/personality'

/** Error, screen off, boot bar, back online. */
function reboot(ctx: ActionContext, after: () => void): number {
  ctx.activity('error')
  ctx.express('nervous')
  ctx.later(1000, () => ctx.activity('off'))
  ctx.later(1500, () => ctx.activity('boot'))
  ctx.later(2800, () => {
    ctx.activity(null)
    ctx.blink(true)
    after()
  })
  return 3600
}

const scan: Action = (ctx) => {
  ctx.move('nod')
  ctx.activity('scan')
  ctx.express('focused')
  ctx.look({ x: 0, y: 0 })
  ctx.later(1050, () => ctx.express('proud'))
  return 1500
}

const puzzle: Action = (ctx) => {
  ctx.activity('confused')
  ctx.look({ x: -0.6, y: -0.5 })
  ctx.later(900, () => ctx.look({ x: 0.6, y: -0.4 }))
  ctx.later(1700, () => {
    ctx.activity('alert')
    ctx.move('pop')
    ctx.look({ x: 0, y: 0 })
  })
  ctx.later(2400, () => {
    ctx.activity(null)
    ctx.express('proud')
  })
  return 2900
}

/**
 * Bit: an analytical, precise little cyber-cube. It scans things, sends signals with its antenna,
 * thinks in glyphs (? ! %), patrols, glitches when poked, reboots when overwhelmed, shows a low
 * battery warning when sleepy and runs a screensaver while asleep.
 */
export const bitPersonality: Personality = {
  gaze: { followRadius: 780, attentionRadius: 240, memoryMs: 3000 },
  blink: { intervalMs: [2400, 6800], doubleChance: 0.08 },
  idle: { intervalMs: [1500, 4800], restWeight: 8 },
  sleep: {
    drowsyAfterMs: 34_000,
    sleepAfterMs: 60_000,
    wakeRadius: 220,
    drowsyActivity: 'low-battery',
    asleepActivity: 'screensaver'
  },
  temper: { pokeAnnoyance: 0.2, halfLifeMs: 3000 },
  touch: { petDistance: 260, dashSpeed: 2.4 },
  locomotion: { gait: 'walk', pace: 0.6 },
  basics: { glance: 18, wander: 0, stare: 16, 'double-blink': 4, wink: 6, doze: 3, distracted: 5 },
  signature: 'scan',
  habits: {
    scan: {
      label: 'Holographic scan',
      weight: 12,
      cooldownMs: [14_000, 40_000],
      initialDelayMs: [6000, 18_000],
      run: scan
    },
    signal: {
      label: 'Sends a signal',
      weight: 8,
      cooldownMs: [10_000, 26_000],
      run: (ctx) => {
        ctx.activity('signal')
        ctx.express('focused')
        ctx.look({ x: 0.5, y: -0.8 })
        return 2400
      }
    },
    compute: {
      label: 'Crunches numbers',
      weight: 7,
      cooldownMs: [12_000, 30_000],
      run: (ctx) => {
        ctx.activity('compute')
        ctx.move('nod')
        ctx.later(1600, () => {
          ctx.activity(null)
          ctx.express('proud')
        })
        return 2200
      }
    },
    puzzle: {
      label: 'Puzzles something out',
      weight: 6,
      cooldownMs: [14_000, 34_000],
      run: puzzle
    },
    patrol: {
      label: 'Patrols',
      weight: 8,
      cooldownMs: 5000,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'walk', pace: 0.6 })
        ctx.express('focused')
        ctx.look({ x: ctx.face.facing * 0.8, y: 0 }, false)
        return ms + 300
      }
    },
    glitch: {
      label: 'Glitches',
      weight: 3,
      cooldownMs: [20_000, 50_000],
      run: (ctx) => {
        ctx.activity('glitch')
        ctx.later(1200, () => ctx.activity(null))
        return 1500
      }
    }
  },
  reactions: {
    hover: (ctx) => {
      ctx.express('happy')
      ctx.activity('signal')
      return 1200
    },
    approach: (ctx) => {
      ctx.activity('alert')
      ctx.later(600, () => {
        ctx.activity(null)
        ctx.express('happy')
      })
      return 1100
    },
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo === 1) {
        ctx.activity('glitch')
        ctx.later(1100, () => ctx.activity(null))
        return 1300
      }
      if (combo === 2) {
        ctx.activity('confused')
        return 1200
      }
      ctx.activity('alert')
      ctx.move('shake')
      return 1100
    },
    overwhelmed: (ctx) => reboot(ctx, () => ctx.express('grumpy')),
    pet: (ctx) => {
      ctx.activity('love')
      ctx.move('boing')
      return 1800
    },
    dash: (ctx) => {
      ctx.activity('glitch')
      ctx.look({ x: ctx.input.direction ?? 1, y: 0 })
      ctx.later(1200, () => ctx.activity('confused'))
      return 2000
    },
    greet: (ctx) => {
      ctx.move('nod')
      ctx.express('happy')
      ctx.look({ x: 0, y: 0.15 })
      ctx.later(250, () => ctx.wink('right', 260))
      return 1000
    },
    alert: (ctx) => {
      ctx.activity('alert')
      ctx.move('jump')
      ctx.later(1100, () => {
        ctx.activity(null)
        ctx.express('focused')
      })
      return 1600
    },
    think: puzzle,
    celebrate: (ctx) => {
      ctx.activity('love')
      ctx.move('pop')
      return 1600
    },
    wake: (ctx) => {
      ctx.activity('boot')
      ctx.later(1300, () => {
        ctx.activity(null)
        ctx.blink(true)
      })
      return 1700
    },
    startle: (ctx) => {
      ctx.activity('alert')
      ctx.move('jump')
      ctx.later(900, () => ctx.activity(null))
      return 1300
    }
  },
  working: {
    gazes: [
      { x: -0.8, y: 0 },
      { x: 0.8, y: 0 },
      { x: -0.4, y: -0.35 },
      { x: 0.5, y: 0.25 }
    ],
    stepMs: [360, 760],
    blinkChance: 0.1,
    doneExpression: 'proud',
    doneMotion: 'nod'
  }
}
