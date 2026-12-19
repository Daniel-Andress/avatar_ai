import type { Personality } from '../../core/personality'

/**
 * Nube: a sleepy, dreamy cloud. Drifts with the breeze, daydreams, yawns (which only makes it
 * sleepier) and dozes off at the first chance. A deep sleeper: you have to come really close
 * to wake it. Poke it too much and it rains a little; pet it and a rainbow comes out.
 * A fast swipe of the cursor blows it away like wind.
 */
export const nubePersonality: Personality = {
  defaultExpression: 'normal',
  gaze: { followRadius: 520, attentionRadius: 200, memoryMs: 2400 },
  blink: { intervalMs: [2800, 7800], doubleChance: 0.22 },
  idle: { intervalMs: [2000, 5600], restWeight: 12 },
  sleep: { drowsyAfterMs: 12_000, sleepAfterMs: 22_000, wakeRadius: 110, asleepActivity: 'sleep' },
  temper: { pokeAnnoyance: 0.3, halfLifeMs: 5000 },
  touch: { petDistance: 240, dashSpeed: 1.8 },
  locomotion: { gait: 'drift', pace: 0.3 },
  basics: { glance: 10, wander: 10, stare: 8, 'double-blink': 6, wink: 3 },
  signature: 'daydream',
  habits: {
    drift: {
      label: 'Drifts along the breeze',
      weight: 16,
      cooldownMs: 5000,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'drift' })
        ctx.look({ x: ctx.face.facing * 0.5, y: 0 }, false)
        return ms + 400
      }
    },
    daydream: {
      label: 'Daydreams',
      weight: 12,
      cooldownMs: [8000, 16_000],
      run: (ctx) => {
        ctx.activity('dream')
        ctx.express('happy')
        ctx.look({ x: 0.35, y: -0.7 })
        return 3400
      }
    },
    puff: {
      label: 'Puffs up',
      weight: 7,
      cooldownMs: 7000,
      run: (ctx) => {
        ctx.activity('puff')
        return 1600
      }
    },
    yawn: {
      label: 'Yawns (and gets sleepier)',
      weight: 10,
      when: ['awake', 'drowsy'],
      cooldownMs: 6000,
      run: (ctx) => {
        ctx.activity('yawn')
        ctx.express('sleepy')
        ctx.tire(5000)
        return 1800
      }
    },
    'drift-off': {
      label: 'Drifts off',
      weight: 10,
      when: ['drowsy'],
      cooldownMs: 5000,
      run: (ctx) => {
        const ms = ctx.walkTo(ctx.face.x * 0.4, { gait: 'drift', pace: 0.15 })
        return ms + 600
      }
    },
    snore: {
      label: 'Snores',
      weight: 12,
      when: ['asleep'],
      minStateMs: 3000,
      cooldownMs: 6000,
      run: (ctx) => {
        ctx.activity('snore')
        return 3200
      }
    },
    'sleep-drift': {
      label: 'Floats in its sleep',
      weight: 6,
      when: ['asleep'],
      cooldownMs: 8000,
      run: (ctx) => {
        ctx.activity('sleep')
        return ctx.wander({ gait: 'drift', pace: 0.12 }) + 400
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
      ctx.express('happy')
      ctx.blink()
      return 800
    },
    wake: (ctx) => {
      ctx.activity('waking')
      ctx.express('sleepy')
      ctx.later(900, () => {
        ctx.express('normal')
        ctx.blink(true)
      })
      return 1500
    },
    startle: (ctx) => {
      ctx.move('pop')
      ctx.activity('startle')
      ctx.express('surprised')
      ctx.later(700, () => ctx.express('grumpy'))
      ctx.later(1300, () => ctx.express('normal'))
      return 1700
    },
    poke: (ctx) => {
      if ((ctx.input.combo ?? 1) >= 2) {
        ctx.move('shake')
        ctx.express('grumpy')
        return 900
      }
      ctx.move('pop')
      ctx.express('surprised')
      ctx.later(300, () => ctx.express('happy'))
      return 800
    },
    overwhelmed: (ctx) => {
      ctx.activity('rain')
      ctx.express('grumpy')
      ctx.look({ x: 0, y: 0.7 })
      return 4400
    },
    pet: (ctx) => {
      ctx.activity('rainbow')
      ctx.express('happy')
      ctx.move('float')
      return 2600
    },
    dash: (ctx) => {
      const direction = ctx.input.direction ?? 1
      ctx.activity('windy')
      ctx.express('surprised')
      ctx.look({ x: -direction * 0.6, y: 0 })
      ctx.walkTo(ctx.face.x + direction * 0.9, { gait: 'drift', pace: 1.4 })
      ctx.later(600, () => ctx.express('happy'))
      return 1500
    }
  },
  working: {
    expression: 'focused',
    activity: 'think',
    gazes: [
      { x: -0.45, y: -0.6 },
      { x: 0.45, y: -0.6 },
      { x: 0, y: -0.75 }
    ],
    stepMs: [600, 1100],
    blinkChance: 0.22,
    doneExpression: 'happy',
    doneMotion: 'float'
  }
}
