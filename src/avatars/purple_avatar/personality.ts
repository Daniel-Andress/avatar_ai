import type { ActionContext, Personality } from '../../core/personality'

function sweepFloor(ctx: ActionContext): void {
  let passes = ctx.chance(0.5) ? 3 : 2
  let side: -1 | 1 = ctx.face.x > 0 ? -1 : 1
  ctx.activity('sweep')
  ctx.express('focused')
  const pass = () => {
    ctx.look({ x: side * 0.7, y: 0.6 })
    ctx.walkTo(side * ctx.random(0.6, 1), { gait: 'glide', pace: 0.7 }, () => {
      passes -= 1
      side = side === 1 ? -1 : 1
      if (passes > 0) {
        pass()
        return
      }
      ctx.activity('clean')
      ctx.express('proud')
      ctx.look({ x: 0, y: 0.2 })
      ctx.later(300, () => ctx.wink('left', 300))
      ctx.later(1400, () => ctx.finish())
    })
  }
  pass()
}

/**
 * Sweep: a chill lo-fi sweeper bot with headphones. Glides around brushing the floor, vibes to
 * its music, yawns a lot and is almost impossible to upset: poke it enough and it just glides
 * away. Falls asleep with the music still playing.
 */
export const sweepPersonality: Personality = {
  defaultExpression: 'normal',
  gaze: { followRadius: 600, attentionRadius: 220, memoryMs: 2600 },
  blink: { intervalMs: [2600, 7200], doubleChance: 0.08 },
  idle: { intervalMs: [2200, 5600], restWeight: 12 },
  sleep: { drowsyAfterMs: 24_000, sleepAfterMs: 44_000, wakeRadius: 190, asleepActivity: 'snooze' },
  temper: { pokeAnnoyance: 0.12, halfLifeMs: 4200 },
  touch: { petDistance: 260, dashSpeed: 2.6 },
  locomotion: { gait: 'glide', pace: 0.55 },
  basics: { glance: 10, wander: 8, stare: 6, wink: 6, 'double-blink': 3 },
  signature: 'sweep',
  habits: {
    sweep: {
      label: 'Sweeps the floor',
      weight: 16,
      cooldownMs: [9000, 20_000],
      initialDelayMs: [3000, 9000],
      run: sweepFloor
    },
    vibe: {
      label: 'Vibes to lo-fi',
      weight: 14,
      cooldownMs: 6000,
      run: (ctx) => {
        ctx.activity('vibe')
        ctx.express('happy')
        return ctx.random(3600, 5200)
      }
    },
    stroll: {
      label: 'Glides across',
      weight: 10,
      cooldownMs: 4000,
      run: (ctx) => {
        const ms = ctx.wander()
        ctx.look({ x: ctx.face.facing * 0.6, y: 0.2 }, false)
        return ms + 300
      }
    },
    yawn: {
      label: 'Yawns',
      weight: 5,
      when: ['awake', 'drowsy'],
      cooldownMs: 12_000,
      run: (ctx) => {
        ctx.activity('yawn')
        ctx.express('sleepy')
        ctx.tire(4000)
        return 1700
      }
    },
    'nod-off': {
      label: 'Nods off to the beat',
      weight: 10,
      when: ['drowsy'],
      cooldownMs: 4000,
      run: (ctx) => {
        ctx.activity('vibe')
        return 3200
      }
    }
  },
  reactions: {
    hover: (ctx) => {
      ctx.wink('left', 320)
      ctx.express('happy')
      ctx.move('nod')
      return 1000
    },
    approach: (ctx) => {
      const gaze = ctx.cursorGaze()
      if (gaze) ctx.look(gaze, false)
      ctx.blink()
      return 900
    },
    poke: (ctx) => {
      const gaze = ctx.cursorGaze()
      if (gaze) ctx.look(gaze)
      ctx.blink()
      ctx.move('nod')
      if ((ctx.input.combo ?? 1) >= 4) ctx.express('grumpy')
      return 900
    },
    overwhelmed: (ctx) => {
      const side = ctx.cursorSide()
      const away: -1 | 1 = side === 1 ? -1 : side === -1 ? 1 : ctx.face.x > 0 ? -1 : 1
      ctx.express('normal')
      ctx.look({ x: away * 0.8, y: 0 })
      const ms = ctx.walkTo(away, { gait: 'glide', pace: 0.9 }, () => {
        ctx.express('happy')
        ctx.wink('right', 360)
      })
      return ms + 900
    },
    pet: (ctx) => {
      ctx.activity('vibe')
      ctx.express('happy')
      return 2200
    },
    dash: (ctx) => {
      const direction = ctx.input.direction ?? 1
      ctx.activity('breeze')
      ctx.later(260, () => ctx.look({ x: direction * 0.8, y: 0 }))
      return 1200
    },
    wake: (ctx) => {
      ctx.activity('yawn')
      ctx.express('sleepy')
      ctx.later(1500, () => ctx.express('normal'))
      return 1900
    },
    startle: (ctx) => {
      ctx.move('jump')
      ctx.express('surprised')
      ctx.later(700, () => {
        ctx.express('normal')
        ctx.blink(true)
      })
      return 1300
    }
  },
  working: {
    expression: 'focused',
    activity: 'sweep',
    gazes: [
      { x: -0.7, y: 0.2 },
      { x: 0.7, y: 0.2 },
      { x: -0.35, y: -0.35 },
      { x: 0.35, y: -0.35 }
    ],
    stepMs: [500, 950],
    blinkChance: 0.14,
    doneExpression: 'happy',
    doneMotion: 'glide'
  }
}
