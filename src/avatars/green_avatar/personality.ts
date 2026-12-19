import type { ActionContext, Personality } from '../../core/personality'
import { createMosquitoFlight } from './interactions/mosquito'

function chaseMosquito(ctx: ActionContext): void {
  const flight = createMosquitoFlight()
  ctx.express('focused')
  ctx.look({ x: 0, y: 0 })
  ctx.frame((dt) => {
    const step = flight.step(dt)
    if ('done' in step) {
      ctx.patch({ mosquito: null, gaze: { x: 0, y: 0 } })
      if (step.caught) {
        ctx.move('boing')
        ctx.express('proud')
      } else {
        ctx.move('shake')
        ctx.express('normal')
        ctx.later(160, () => ctx.blink(true))
      }
      ctx.later(ctx.random(900, 1400), () => ctx.finish())
      return false
    }
    ctx.patch({ mosquito: step.bug, gaze: step.gaze })
  })
}

/**
 * Lima: a curious, hyperactive citrus orb (think puppy). It bounces everywhere, leans towards
 * whatever moves, loves attention, gets dizzy if you overdo it, fights boredom by bouncing
 * slower and slower, and naps until a mosquito wakes it up.
 */
export const limaPersonality: Personality = {
  defaultExpression: 'normal',
  gaze: { followRadius: 720, attentionRadius: 260, memoryMs: 2000 },
  blink: { intervalMs: [1600, 5200], doubleChance: 0.2 },
  idle: { intervalMs: [900, 3000], restWeight: 6 },
  sleep: { drowsyAfterMs: 28_000, sleepAfterMs: 48_000, wakeRadius: 260 },
  temper: { pokeAnnoyance: 0.2, halfLifeMs: 3200 },
  touch: { petDistance: 220, dashSpeed: 2.2 },
  locomotion: { gait: 'hop', pace: 1.1 },
  basics: { glance: 16, wander: 10, stare: 4, 'double-blink': 6, wink: 4, distracted: 5 },
  signature: 'chase',
  habits: {
    chase: {
      label: 'Chases a mosquito',
      weight: 9,
      cooldownMs: [20_000, 60_000],
      initialDelayMs: [10_000, 30_000],
      run: chaseMosquito
    },
    bounce: {
      label: 'Bounces with joy',
      weight: 14,
      cooldownMs: 3500,
      run: (ctx) => {
        ctx.activity('bounce')
        ctx.express('happy')
        return 1320
      }
    },
    hop: {
      label: 'Hops around',
      weight: 12,
      cooldownMs: 2500,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'hop' })
        ctx.look({ x: ctx.face.facing * 0.8, y: 0.15 }, false)
        return ms + 250
      }
    },
    wiggle: {
      label: 'Wiggles happily',
      weight: 6,
      cooldownMs: 4000,
      run: (ctx) => {
        ctx.move('wobble')
        ctx.express('happy')
        return 950
      }
    },
    sigh: {
      label: 'Sighs, bored',
      weight: 10,
      when: ['drowsy'],
      cooldownMs: 3000,
      run: (ctx) => {
        ctx.activity('sigh')
        ctx.look({ x: ctx.random(-0.3, 0.3), y: 0.6 })
        return 2400
      }
    },
    'wake-call': {
      label: 'A mosquito wakes it up',
      weight: 10,
      when: ['asleep'],
      minStateMs: 12_000,
      cooldownMs: [8000, 20_000],
      run: (ctx) => {
        ctx.wake()
        ctx.move('jump')
        ctx.express('surprised')
        ctx.later(750, () => ctx.play('chase'))
        return 1000
      }
    }
  },
  reactions: {
    hover: (ctx) => {
      ctx.move('boing')
      ctx.express('happy')
      ctx.look({ x: 0, y: 0.35 }, false)
      return 900
    },
    approach: (ctx) => {
      ctx.move('jump')
      ctx.express('surprised')
      ctx.later(320, () => ctx.express('happy'))
      return 950
    },
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      ctx.express(combo >= 3 ? 'surprised' : 'happy')
      ctx.move(combo === 1 ? 'boing' : combo === 2 ? 'jump' : 'pop')
      if (combo >= 3) ctx.activity('bounce')
      return 700 + combo * 120
    },
    overwhelmed: (ctx) => {
      ctx.activity('dizzy')
      ctx.move('wobble')
      ctx.express('normal')
      ctx.later(2300, () => ctx.blink(true))
      return 2700
    },
    pet: (ctx) => {
      ctx.activity('blush')
      ctx.express('happy')
      ctx.move('wobble')
      return 1500
    },
    dash: (ctx) => {
      const direction = ctx.input.direction ?? 1
      ctx.express('surprised')
      ctx.look({ x: direction, y: 0 })
      ctx.later(250, () => {
        ctx.express('happy')
        ctx.walkTo(ctx.face.x + direction * 0.7, { gait: 'hop', pace: 1.8 })
      })
      return 1150
    },
    wake: (ctx) => {
      ctx.blink(true)
      ctx.move('boing')
      return 800
    },
    startle: (ctx) => {
      ctx.move('jump')
      ctx.express('surprised')
      ctx.later(700, () => ctx.express('happy'))
      return 1200
    }
  },
  working: { expression: 'focused', doneExpression: 'happy', doneMotion: 'boing' }
}
