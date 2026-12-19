import type { Action, ActionContext, Personality } from '../../core/personality'

const chime: Action = (ctx) => {
  ctx.activity('chime')
  ctx.express('happy')
  ctx.move('float')
  ctx.look({ x: 0, y: -0.3 })
  return 1900
}

const hum: Action = (ctx) => {
  ctx.activity('hum')
  ctx.look({ x: 0, y: -0.2 })
  return 3300
}

const tune: Action = (ctx) => {
  ctx.activity('tune')
  ctx.express('focused')
  ctx.look({ x: 0, y: 0.5 })
  ctx.later(2400, () => {
    ctx.activity(null)
    ctx.express('happy')
  })
  return 2800
}

/** Leans towards a side (the cursor's, if known) and listens. */
function listen(ctx: ActionContext, ms: number): number {
  const side = ctx.cursorSide() || ctx.pick([-1, 1] as const)
  ctx.patch({ facing: side })
  ctx.activity('listen')
  ctx.look({ x: side * 0.9, y: 0 })
  return ms
}

/**
 * Eco: a calm, attentive and musical pearl that speaks in waveforms. Its voice is a line that
 * breathes at rest, grows when it listens, dances while it talks, scrolls fast while it thinks and
 * goes flat when it sleeps. It chimes, hums, tunes itself and sends echoes. Poke it and it blips;
 * keep going and it turns into static, then feedback; overdo it and it mutes itself.
 */
export const ecoPersonality: Personality = {
  gaze: { followRadius: 700, attentionRadius: 240, memoryMs: 3200 },
  blink: { intervalMs: [2600, 6800], doubleChance: 0.1 },
  idle: { intervalMs: [2200, 5600], restWeight: 10 },
  sleep: {
    drowsyAfterMs: 36_000,
    sleepAfterMs: 62_000,
    wakeRadius: 220,
    drowsyActivity: 'lull',
    asleepActivity: 'flatline'
  },
  temper: { pokeAnnoyance: 0.24, halfLifeMs: 3600 },
  touch: { petDistance: 240, dashSpeed: 2.1 },
  locomotion: { gait: 'drift', pace: 0.34 },
  basics: { glance: 14, wander: 10, stare: 12, 'double-blink': 4, wink: 3, doze: 4, distracted: 4 },
  signature: 'chime',
  habits: {
    chime: {
      label: 'Rings a chime',
      weight: 10,
      cooldownMs: [12_000, 32_000],
      initialDelayMs: [5000, 14_000],
      run: chime
    },
    hum: {
      label: 'Hums a tune',
      weight: 9,
      cooldownMs: [14_000, 36_000],
      run: hum
    },
    listen: {
      label: 'Listens closely',
      weight: 8,
      cooldownMs: [10_000, 26_000],
      quietOnly: true,
      run: (ctx) => listen(ctx, ctx.random(2000, 3200))
    },
    tune: {
      label: 'Tunes its voice',
      weight: 6,
      cooldownMs: [16_000, 40_000],
      run: tune
    },
    echo: {
      label: 'Sends an echo',
      weight: 5,
      cooldownMs: [16_000, 40_000],
      run: (ctx) => {
        ctx.activity('echo')
        ctx.look({ x: ctx.random(-0.8, 0.8), y: -0.2 })
        ctx.later(1200, () => ctx.blink())
        return 2400
      }
    },
    drift: {
      label: 'Drifts along',
      weight: 8,
      cooldownMs: 6000,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'drift', pace: 0.34 })
        ctx.look({ x: ctx.face.facing * 0.6, y: 0.1 }, false)
        return ms + 300
      }
    },
    murmur: {
      label: 'Hums in its sleep',
      weight: 5,
      when: ['asleep'],
      minStateMs: 8000,
      cooldownMs: [16_000, 32_000],
      run: (ctx) => {
        ctx.activity('murmur')
        return 2000
      }
    }
  },
  reactions: {
    hover: (ctx) => listen(ctx, 1600),
    approach: (ctx) => {
      ctx.express('surprised')
      ctx.later(400, () => ctx.express('normal'))
      return listen(ctx, 1100)
    },
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo >= 3) {
        ctx.activity('feedback')
        ctx.express('grumpy')
        ctx.move('shake')
        return 1500
      }
      if (combo === 2) {
        ctx.activity('static')
        ctx.express('nervous')
        ctx.move('shake')
        return 1100
      }
      ctx.activity('blip')
      ctx.move('boing')
      ctx.express('surprised')
      ctx.later(350, () => ctx.express('happy'))
      return 900
    },
    overwhelmed: (ctx) => {
      ctx.activity('mute')
      ctx.express('grumpy')
      ctx.look({ x: ctx.cursorSide() === 1 ? -0.8 : 0.8, y: 0.2 })
      ctx.later(2600, () => ctx.activity('boot'))
      ctx.later(3600, () => ctx.activity(null))
      return 3900
    },
    pet: (ctx) => {
      ctx.activity('purr')
      ctx.express('happy')
      return 2000
    },
    dash: (ctx) => {
      ctx.patch({ facing: ctx.input.direction ?? 1 })
      ctx.activity('doppler')
      ctx.express('focused')
      return 1300
    },
    greet: (ctx) => {
      ctx.activity('chime')
      ctx.move('nod')
      ctx.express('happy')
      return 1500
    },
    alert: (ctx) => {
      ctx.activity('blip')
      ctx.move('jump')
      ctx.express('surprised')
      return 1300
    },
    think: tune,
    celebrate: (ctx) => {
      ctx.move('pop')
      return hum(ctx)
    },
    wake: (ctx) => {
      ctx.activity('boot')
      ctx.blink(true)
      return 1300
    },
    startle: (ctx) => {
      ctx.activity('static')
      ctx.move('jump')
      ctx.express('surprised')
      return 1100
    }
  },
  working: {
    expression: 'focused',
    gazes: [
      { x: -0.5, y: -0.3 },
      { x: 0.5, y: -0.3 },
      { x: 0, y: 0.2 }
    ],
    stepMs: [600, 1300],
    blinkChance: 0.12,
    doneExpression: 'happy',
    doneMotion: 'float'
  }
}
