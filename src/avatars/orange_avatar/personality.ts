import type { Action, Personality } from '../../core/personality'

const panicToEureka: Action = (ctx) => {
  ctx.move('wobble')
  ctx.activity('panic')
  ctx.express('nervous')
  ctx.look({ x: -0.5, y: 0.2 })
  ctx.later(680, () => {
    ctx.activity('eureka')
    ctx.express('focused')
    ctx.look({ x: 0, y: -0.5 })
  })
  ctx.later(1280, () => {
    ctx.move('pop')
    ctx.express('proud')
    ctx.look({ x: 0, y: 0 })
  })
  return 1950
}

const faint: Action = (ctx) => {
  ctx.activity('faint')
  ctx.later(2300, () => {
    ctx.activity(null)
    ctx.express('nervous')
    ctx.blink(true)
  })
  return 2900
}

/**
 * Spark: dramatic, anxious and high-energy. It paces nervously, sweats, almost has an idea
 * (the bulb flickers and dies), panics and then finds its eureka, crackles with static when
 * petted, faints theatrically when it is all too much, and can barely fall asleep.
 */
export const sparkPersonality: Personality = {
  gaze: { followRadius: 680, attentionRadius: 260, memoryMs: 1800 },
  blink: { intervalMs: [1200, 3900], doubleChance: 0.28 },
  idle: { intervalMs: [1000, 3400], restWeight: 4 },
  sleep: { drowsyAfterMs: 34_000, sleepAfterMs: 64_000, wakeRadius: 300 },
  temper: { pokeAnnoyance: 0.24, halfLifeMs: 3000 },
  touch: { petDistance: 220, dashSpeed: 2 },
  locomotion: { gait: 'walk', pace: 1.3 },
  basics: { glance: 24, wander: 0, stare: 4, 'double-blink': 12, wink: 4, doze: 2, distracted: 12 },
  signature: 'eureka',
  habits: {
    eureka: {
      label: 'Panic to eureka',
      weight: 9,
      cooldownMs: [14_000, 40_000],
      initialDelayMs: [6000, 18_000],
      run: panicToEureka
    },
    pace: {
      label: 'Paces nervously',
      weight: 10,
      cooldownMs: 6000,
      run: (ctx) => {
        ctx.activity('pace')
        ctx.express('nervous')
        if (!ctx.roaming || ctx.reducedMotion) {
          ctx.look({ x: -0.8, y: 0.3 })
          ctx.later(600, () => ctx.look({ x: 0.8, y: 0.3 }))
          ctx.later(1200, () => ctx.look({ x: -0.6, y: 0.3 }))
          return 1900
        }
        // Back and forth, three times, then stops.
        const a = ctx.face.x > 0 ? -0.6 : 0.6
        const legs = [a, -a * 0.5, a * 0.7]
        const walk = (i: number) => {
          if (i === legs.length) {
            ctx.later(300, () => ctx.finish())
            return
          }
          ctx.walkTo(legs[i], { pace: 1.4 }, () => ctx.later(150, () => walk(i + 1)))
          ctx.look({ x: ctx.face.facing * 0.7, y: 0.4 }, false)
        }
        walk(0)
      }
    },
    flicker: {
      label: 'Almost has an idea',
      weight: 8,
      cooldownMs: [10_000, 26_000],
      run: (ctx) => {
        ctx.activity('flicker')
        ctx.express('focused')
        ctx.look({ x: 0.4, y: -0.7 })
        ctx.later(1800, () => {
          ctx.activity(null)
          ctx.express('grumpy')
          ctx.look({ x: 0, y: 0.4 })
        })
        return 2600
      }
    },
    worry: {
      label: 'Worries',
      weight: 8,
      cooldownMs: 5000,
      run: (ctx) => {
        ctx.activity('worry')
        ctx.express('nervous')
        ctx.look({ x: -0.9, y: 0 })
        ctx.later(350, () => ctx.look({ x: 0.9, y: 0 }))
        ctx.later(700, () => ctx.look({ x: -0.7, y: 0.2 }))
        ctx.later(1050, () => ctx.look({ x: 0.7, y: 0.2 }))
        return 1700
      }
    },
    jolt: {
      label: 'Jolts awake',
      weight: 12,
      when: ['drowsy'],
      cooldownMs: 5000,
      run: (ctx) => {
        ctx.activity('jolt')
        ctx.express('surprised')
        ctx.look({ x: ctx.pick([-0.8, 0.8]), y: 0 })
        ctx.later(900, () => ctx.express('sleepy'))
        return 1600
      }
    },
    twitch: {
      label: 'Twitches in its sleep',
      weight: 8,
      when: ['asleep'],
      minStateMs: 6000,
      cooldownMs: [8000, 18_000],
      run: (ctx) => {
        ctx.move('shake')
        return 900
      }
    }
  },
  reactions: {
    hover: (ctx) => {
      ctx.move('wobble')
      ctx.express('surprised')
      ctx.later(400, () => ctx.express('happy'))
      return 1050
    },
    approach: (ctx) => {
      ctx.move('jump')
      ctx.activity('panic')
      ctx.express('surprised')
      ctx.later(600, () => {
        ctx.activity(null)
        ctx.express('happy')
      })
      return 1200
    },
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo === 1) {
        ctx.move('jump')
        ctx.express('surprised')
        return 900
      }
      if (combo === 2) {
        ctx.activity('panic')
        ctx.move('shake')
        ctx.express('nervous')
        return 1100
      }
      ctx.activity('static')
      ctx.express('grumpy')
      return 1500
    },
    overwhelmed: faint,
    pet: (ctx) => {
      ctx.activity('static')
      ctx.express('happy')
      ctx.move('wobble')
      return 1600
    },
    dash: (ctx) => {
      const direction = ctx.input.direction ?? 1
      ctx.activity('panic')
      ctx.express('surprised')
      ctx.look({ x: direction, y: 0 })
      if (ctx.roaming) ctx.later(200, () => ctx.walkTo(ctx.face.x - direction * 0.6, { pace: 2.4 }))
      return 1300
    },
    greet: (ctx) => {
      ctx.move('wobble')
      ctx.express('surprised')
      ctx.look({ x: 0, y: 0.25 })
      ctx.later(420, () => ctx.express('happy'))
      return 1050
    },
    alert: (ctx) => {
      ctx.move('shake')
      ctx.activity('panic')
      ctx.express('nervous')
      ctx.look({ x: 0.2, y: 0.3 })
      ctx.later(750, () => {
        ctx.move('jump')
        ctx.express('surprised')
        ctx.look({ x: 0, y: 0 })
      })
      return 1450
    },
    think: (ctx) => {
      ctx.activity('flicker')
      ctx.express('focused')
      ctx.look({ x: -0.65, y: -0.45 })
      ctx.later(900, () => ctx.look({ x: 0.65, y: -0.35 }))
      return 1900
    },
    celebrate: panicToEureka,
    wake: (ctx) => {
      ctx.activity('jolt')
      ctx.express('surprised')
      ctx.look({ x: -0.8, y: 0 })
      ctx.later(400, () => ctx.look({ x: 0.8, y: 0 }))
      return 1100
    },
    startle: (ctx) => {
      ctx.move('jump')
      ctx.activity('panic')
      ctx.express('surprised')
      ctx.later(900, () => ctx.express('nervous'))
      return 1500
    }
  },
  working: {
    gazes: [
      { x: -0.9, y: -0.3 },
      { x: 0.9, y: -0.3 },
      { x: -0.5, y: 0.45 },
      { x: 0.6, y: -0.65 },
      { x: 0, y: -0.8 }
    ],
    stepMs: [280, 620],
    blinkChance: 0.26,
    doneExpression: 'proud',
    doneMotion: 'pop'
  }
}
