import type { Action, Personality } from '../../core/personality'

const flick: Action = (ctx) => {
  ctx.patch({ facing: ctx.pick([-1, 1] as const) })
  ctx.activity('flick')
  ctx.express('happy')
  ctx.look({ x: ctx.face.facing * 0.5, y: -0.8 })
  // Watches the droplet land.
  ctx.later(700, () => ctx.look({ x: ctx.face.facing * 0.9, y: 0.6 }))
  return 2500
}

const splash: Action = (ctx) => {
  ctx.activity('splash')
  ctx.express('surprised')
  ctx.later(1500, () => ctx.express('normal'))
  ctx.later(2200, () => ctx.blink(true))
  return 2600
}

/**
 * Drop: a zen, slightly shy dewdrop. It breathes slowly, flicks droplets that ripple on the floor,
 * slides around like water, blushes and looks away when you come close, sloshes in a gust, and
 * splashes into a puddle (then pulls itself back together) when bothered. Asleep, it drips.
 */
export const dropPersonality: Personality = {
  gaze: { followRadius: 620, attentionRadius: 220, memoryMs: 2500 },
  blink: { intervalMs: [2100, 6400], doubleChance: 0.16 },
  idle: { intervalMs: [2000, 5400], restWeight: 9 },
  sleep: { drowsyAfterMs: 30_000, sleepAfterMs: 54_000, wakeRadius: 180 },
  temper: { pokeAnnoyance: 0.22, halfLifeMs: 4200 },
  touch: { petDistance: 240, dashSpeed: 1.9 },
  locomotion: { gait: 'glide', pace: 0.45 },
  basics: { glance: 18, wander: 0, stare: 12, 'double-blink': 8, wink: 6, doze: 8, distracted: 6 },
  signature: 'flick',
  habits: {
    flick: {
      label: 'Flicks a droplet',
      weight: 10,
      cooldownMs: [12_000, 32_000],
      initialDelayMs: [5000, 16_000],
      run: flick
    },
    breathe: {
      label: 'Breathes deeply',
      weight: 8,
      cooldownMs: [10_000, 24_000],
      run: (ctx) => {
        ctx.activity('breathe')
        ctx.look({ x: 0, y: 0 })
        return 4200
      }
    },
    slide: {
      label: 'Slides along',
      weight: 9,
      cooldownMs: 4500,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'glide', pace: 0.45 })
        ctx.look({ x: ctx.face.facing * 0.7, y: 0.1 }, false)
        return ms + 300
      }
    },
    ripple: {
      label: 'Calm ripples',
      weight: 6,
      cooldownMs: [14_000, 40_000],
      run: (ctx) => {
        ctx.move('float')
        ctx.activity('ripple')
        ctx.express('happy')
        return 1650
      }
    },
    leak: {
      label: 'Drips in its sleep',
      weight: 10,
      when: ['asleep'],
      minStateMs: 5000,
      cooldownMs: [6000, 14_000],
      run: (ctx) => {
        ctx.activity('leak')
        return 2400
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
      // Shy: blushes and looks away for a moment.
      const side = ctx.cursorSide() || 1
      ctx.patch({ facing: side })
      ctx.activity('shy')
      ctx.express('happy')
      ctx.look({ x: -side * 0.8, y: 0.4 })
      ctx.later(1300, () => ctx.releaseGaze())
      return 1900
    },
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo >= 3) return splash(ctx) as number
      if (combo === 2) {
        ctx.activity('slosh')
        ctx.express('surprised')
        return 1400
      }
      ctx.move('wobble')
      ctx.express('surprised')
      ctx.later(350, () => ctx.express('normal'))
      return 950
    },
    overwhelmed: (ctx) => {
      splash(ctx)
      ctx.later(2400, () => {
        ctx.express('grumpy')
        const away = -(ctx.cursorSide() || 1)
        if (ctx.roaming) ctx.walkTo(away * ctx.random(0.6, 1), { gait: 'glide', pace: 0.9 })
      })
      return 3600
    },
    pet: (ctx) => {
      ctx.activity('glow')
      ctx.express('happy')
      return 1600
    },
    dash: (ctx) => {
      const direction = ctx.input.direction ?? 1
      ctx.patch({ facing: direction })
      ctx.activity('slosh')
      ctx.express('surprised')
      ctx.look({ x: direction * 0.8, y: 0 })
      if (ctx.roaming) ctx.walkTo(ctx.face.x + direction * 0.35, { gait: 'glide', pace: 1.2 })
      return 1400
    },
    greet: (ctx) => {
      ctx.move('float')
      ctx.activity('ripple')
      ctx.express('happy')
      return 1600
    },
    celebrate: flick,
    wake: (ctx) => {
      ctx.blink(true)
      ctx.activity('ripple')
      return 1200
    },
    startle: (ctx) => {
      ctx.activity('slosh')
      ctx.move('jump')
      ctx.express('surprised')
      return 1400
    }
  },
  working: { stepMs: [520, 1020], blinkChance: 0.16, doneExpression: 'happy', doneMotion: 'float' }
}
